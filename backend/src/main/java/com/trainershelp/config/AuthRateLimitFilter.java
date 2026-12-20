package com.trainershelp.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.trainershelp.dto.response.ApiResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;

/**
 * Lightweight in-memory sliding-window rate limiter for authentication endpoints
 * to mitigate brute-force, credential-stuffing, and invite-enumeration attacks.
 */
@Component
public class AuthRateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000L;

    private final int maxRequestsPerMinute;
    private final boolean trustProxy;
    private final Map<String, Deque<Long>> requestTimestamps = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AuthRateLimitFilter(int maxRequestsPerMinute) {
        this(maxRequestsPerMinute, false);
    }

    @Autowired
    public AuthRateLimitFilter(
            @Value("${app.security.auth-rate-limit-per-minute:30}") int maxRequestsPerMinute,
            @Value("${app.security.trust-proxy:false}") boolean trustProxy) {
        this.maxRequestsPerMinute = maxRequestsPerMinute;
        this.trustProxy = trustProxy;
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        if (!isRateLimitedRequest(request.getMethod(), request.getRequestURI())) {
            filterChain.doFilter(request, response);
            return;
        }

        if (maxRequestsPerMinute <= 0) {
            filterChain.doFilter(request, response);
            return;
        }

        String clientKey = extractClientKey(request);
        long now = System.currentTimeMillis();
        long cutoff = now - WINDOW_MS;

        Deque<Long> timestamps = requestTimestamps.computeIfAbsent(clientKey, k -> new ConcurrentLinkedDeque<>());

        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst() < cutoff) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= maxRequestsPerMinute) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.getWriter().write(objectMapper.writeValueAsString(
                        ApiResponse.error("Too many authentication attempts. Please wait a minute and try again.")
                ));
                return;
            }
            timestamps.addLast(now);
        }

        // Prevent unbounded map growth
        if (requestTimestamps.size() > 10_000) {
            requestTimestamps.entrySet().removeIf(entry -> {
                Deque<Long> q = entry.getValue();
                Long latest = q.peekLast();
                return latest == null || latest < cutoff;
            });
        }

        filterChain.doFilter(request, response);
    }

    private boolean isRateLimitedRequest(String method, String rawUri) {
        if (rawUri == null) {
            return false;
        }
        String uri = normalizeUri(rawUri);
        if ("POST".equalsIgnoreCase(method)) {
            return "/api/auth/login".equals(uri) || "/api/auth/register".equals(uri);
        }
        if ("GET".equalsIgnoreCase(method)) {
            return uri.startsWith("/api/auth/validate-invite");
        }
        return false;
    }

    private String normalizeUri(String rawUri) {
        String uri = rawUri;
        int matrixIdx = uri.indexOf(';');
        if (matrixIdx >= 0) {
            uri = uri.substring(0, matrixIdx);
        }
        uri = uri.replaceAll("/+", "/");
        if (uri.length() > 1 && uri.endsWith("/")) {
            uri = uri.substring(0, uri.length() - 1);
        }
        return uri;
    }

    private String extractClientKey(HttpServletRequest request) {
        if (trustProxy) {
            String realIp = request.getHeader("X-Real-IP");
            if (realIp != null && !realIp.isBlank()) {
                return realIp.trim();
            }
            String forwardedFor = request.getHeader("X-Forwarded-For");
            if (forwardedFor != null && !forwardedFor.isBlank()) {
                String[] parts = forwardedFor.split(",");
                // Use the right-most hop appended by the trusted proxy rather than client-controlled prefix
                return parts[parts.length - 1].trim();
            }
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
