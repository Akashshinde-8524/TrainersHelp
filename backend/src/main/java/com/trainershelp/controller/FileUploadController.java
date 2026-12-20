package com.trainershelp.controller;

import com.trainershelp.dto.response.ApiResponse;
import com.trainershelp.security.CustomUserDetails;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Deque;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api")
public class FileUploadController {

    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024; // 5MB
    private static final int MAX_IMAGE_DIMENSION = 4096;
    private static final long MAX_IMAGE_PIXELS = 4096L * 4096L;
    private static final long UPLOAD_WINDOW_MS = 3_600_000L; // 1 hour
    private static final int MAX_UPLOADS_PER_HOUR = 20;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".webp", ".gif");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of("image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif");
    private static final Pattern SAFE_FILENAME_PATTERN = Pattern.compile("^[a-zA-Z0-9_-]+\\.(jpg|jpeg|png|webp|gif)$");

    private final Path uploadDir;
    private final Map<Long, Deque<Long>> userUploadTimestamps = new ConcurrentHashMap<>();

    public FileUploadController(@Value("${app.upload.dir:./uploads}") String uploadPath) {
        this.uploadDir = Paths.get(uploadPath).toAbsolutePath().normalize();
        try {
            if (!Files.exists(this.uploadDir)) {
                Files.createDirectories(this.uploadDir);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize upload folder: " + this.uploadDir, e);
        }
    }

    @PostMapping("/upload/image")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadImage(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam("file") MultipartFile file) {
        if (userDetails != null && !allowUpload(userDetails.getId())) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(ApiResponse.error("Upload limit reached. Please try again later."));
        }
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File is empty"));
        }

        if (file.getSize() > MAX_IMAGE_BYTES) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                    .body(ApiResponse.error("Image file exceeds the 5MB maximum size limit"));
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Invalid content type. Only JPG, PNG, WebP, and GIF images are supported"));
        }

        String originalFilename = file.getOriginalFilename();
        String extension = ".jpg";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
        }

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Only image files (.jpg, .jpeg, .png, .webp, .gif) are supported"));
        }

        try {
            byte[] bytes = file.getBytes();
            if (!isValidImageContent(bytes, extension)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("File content is not a valid image"));
            }

            String newFilename = "img_" + UUID.randomUUID().toString().replace("-", "") + extension;
            Path targetLocation = uploadDir.resolve(newFilename).normalize();
            if (!targetLocation.startsWith(uploadDir)) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Invalid target upload path"));
            }

            Files.write(targetLocation, bytes);

            String fileUrl = "/api/uploads/" + newFilename;
            return ResponseEntity.ok(ApiResponse.success("Image uploaded successfully", Map.of("url", fileUrl, "filename", newFilename)));
        } catch (IOException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to store uploaded image"));
        }
    }

    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        if (filename == null || !SAFE_FILENAME_PATTERN.matcher(filename).matches()) {
            return ResponseEntity.badRequest().build();
        }

        try {
            Path filePath = uploadDir.resolve(filename).normalize();
            if (!filePath.startsWith(uploadDir)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }

            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            String contentType = mediaTypeForFilename(filename);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header("X-Content-Type-Options", "nosniff")
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filePath.getFileName().toString() + "\"")
                    .body(resource);
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    private boolean allowUpload(Long userId) {
        long now = System.currentTimeMillis();
        long cutoff = now - UPLOAD_WINDOW_MS;
        Deque<Long> timestamps = userUploadTimestamps.computeIfAbsent(userId, k -> new ConcurrentLinkedDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst() < cutoff) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= MAX_UPLOADS_PER_HOUR) {
                return false;
            }
            timestamps.addLast(now);
        }
        if (userUploadTimestamps.size() > 10_000) {
            userUploadTimestamps.entrySet().removeIf(entry -> {
                Long latest = entry.getValue().peekLast();
                return latest == null || latest < cutoff;
            });
        }
        return true;
    }

    private boolean isValidImageContent(byte[] bytes, String extension) throws IOException {
        if (bytes.length < 12) {
            return false;
        }
        // WebP signature: RIFF....WEBP followed by valid chunk identifier (VP8 , VP8L, VP8X)
        if (".webp".equals(extension)) {
            if (bytes.length < 16) {
                return false;
            }
            boolean isRiffWebp = bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                    && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
            String chunk = new String(bytes, 12, 4, java.nio.charset.StandardCharsets.US_ASCII);
            return isRiffWebp && ("VP8 ".equals(chunk) || "VP8L".equals(chunk) || "VP8X".equals(chunk));
        }
        // Inspect dimensions before full decode to defend against image decompression bombs
        try (ImageInputStream iis = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            if (iis == null) {
                return false;
            }
            Iterator<ImageReader> readers = ImageIO.getImageReaders(iis);
            if (!readers.hasNext()) {
                return false;
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(iis, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width <= 0 || height <= 0 || width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
                    return false;
                }
                if ((long) width * height > MAX_IMAGE_PIXELS) {
                    return false;
                }
                BufferedImage image = reader.read(0);
                return image != null && image.getWidth() > 0 && image.getHeight() > 0;
            } finally {
                reader.dispose();
            }
        }
    }

    private String mediaTypeForFilename(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".png")) return MediaType.IMAGE_PNG_VALUE;
        if (lower.endsWith(".gif")) return MediaType.IMAGE_GIF_VALUE;
        if (lower.endsWith(".webp")) return "image/webp";
        return MediaType.IMAGE_JPEG_VALUE;
    }
}
