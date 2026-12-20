package com.trainershelp.util;

import com.trainershelp.exception.BadRequestException;

import java.util.regex.Pattern;

/**
 * Validates user-supplied image and avatar URLs to block unsafe schemes such as javascript:.
 */
public final class UrlValidationUtils {

    private static final int MAX_URL_LENGTH = 1000;
    private static final int MAX_DATA_IMAGE_URI_LENGTH = 900;

    private static final Pattern SAFE_DATA_IMAGE_PATTERN =
            Pattern.compile("^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\\s]+$", Pattern.CASE_INSENSITIVE);

    private UrlValidationUtils() {
    }

    public static String sanitizeImageUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            return null;
        }
        String trimmed = rawUrl.trim();
        String lower = trimmed.toLowerCase();
        if (lower.startsWith("data:")) {
            if (!SAFE_DATA_IMAGE_PATTERN.matcher(trimmed).matches()) {
                throw new BadRequestException("Image URL must use http(s), /api/uploads/, or a valid image data URI");
            }
            if (trimmed.length() > MAX_DATA_IMAGE_URI_LENGTH) {
                throw new BadRequestException("Inline base64 image data URI is too large (max 900 characters). Upload images via /api/upload/image instead.");
            }
            return trimmed;
        }
        if (lower.startsWith("https://")
                || lower.startsWith("http://")
                || trimmed.startsWith("/api/uploads/")) {
            if (trimmed.length() > MAX_URL_LENGTH) {
                throw new BadRequestException("Image URL exceeds maximum allowed length (1000 characters)");
            }
            return trimmed;
        }
        throw new BadRequestException("Image URL must use http(s), /api/uploads/, or a valid image data URI");
    }
}
