package com.trainershelp.config;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthRateLimitFilterTest {

    @Test
    void blocksAfterExceedingPerMinuteThreshold() throws Exception {
        AuthRateLimitFilter filter = new AuthRateLimitFilter(3);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 3; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/auth/login");
            req.setRemoteAddr("10.0.0.5");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, chain);
            assertEquals(200, res.getStatus());
        }

        MockHttpServletRequest blockedReq = new MockHttpServletRequest("POST", "/api/auth/login");
        blockedReq.setRemoteAddr("10.0.0.5");
        MockHttpServletResponse blockedRes = new MockHttpServletResponse();
        filter.doFilter(blockedReq, blockedRes, chain);

        assertEquals(429, blockedRes.getStatus());
        assertTrue(blockedRes.getContentAsString().contains("Too many authentication attempts"));
        verify(chain, times(3)).doFilter(any(), any());
    }

    @Test
    void ignoresSpoofedForwardedForWhenTrustProxyDisabled() throws Exception {
        AuthRateLimitFilter filter = new AuthRateLimitFilter(2, false);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 2; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/auth/login");
            req.setRemoteAddr("10.0.0.9");
            req.addHeader("X-Forwarded-For", "1.1.1." + i);
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, chain);
            assertEquals(200, res.getStatus());
        }

        MockHttpServletRequest spoofedReq = new MockHttpServletRequest("POST", "/api/auth/login/");
        spoofedReq.setRemoteAddr("10.0.0.9");
        spoofedReq.addHeader("X-Forwarded-For", "9.9.9.9");
        MockHttpServletResponse spoofedRes = new MockHttpServletResponse();
        filter.doFilter(spoofedReq, spoofedRes, chain);

        assertEquals(429, spoofedRes.getStatus());
        verify(chain, times(2)).doFilter(any(), any());
    }

    @Test
    void usesRightMostHopWhenTrustProxyEnabled() throws Exception {
        AuthRateLimitFilter filter = new AuthRateLimitFilter(2, true);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 2; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/auth/login");
            req.setRemoteAddr("172.18.0.5");
            req.addHeader("X-Forwarded-For", "8.8.8." + i + ", 203.0.113.10");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, chain);
            assertEquals(200, res.getStatus());
        }

        MockHttpServletRequest spoofedReq = new MockHttpServletRequest("POST", "/api/auth/login");
        spoofedReq.setRemoteAddr("172.18.0.5");
        spoofedReq.addHeader("X-Forwarded-For", "198.51.100.42, 203.0.113.10");
        MockHttpServletResponse spoofedRes = new MockHttpServletResponse();
        filter.doFilter(spoofedReq, spoofedRes, chain);

        assertEquals(429, spoofedRes.getStatus());
    }

    @Test
    void rateLimitsValidateInviteGetRequests() throws Exception {
        AuthRateLimitFilter filter = new AuthRateLimitFilter(2, false);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 2; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/auth/validate-invite/INV-TEST-" + i);
            req.setRemoteAddr("10.0.0.12");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, chain);
            assertEquals(200, res.getStatus());
        }

        MockHttpServletRequest blocked = new MockHttpServletRequest("GET", "/api/auth/validate-invite/INV-TEST-9");
        blocked.setRemoteAddr("10.0.0.12");
        MockHttpServletResponse blockedRes = new MockHttpServletResponse();
        filter.doFilter(blocked, blockedRes, chain);

        assertEquals(429, blockedRes.getStatus());
    }

    @Test
    void doesNotRateLimitNonAuthGetRequests() throws Exception {
        AuthRateLimitFilter filter = new AuthRateLimitFilter(1);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 3; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/health");
            req.setRemoteAddr("10.0.0.6");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, chain);
            assertEquals(200, res.getStatus());
        }

        verify(chain, times(3)).doFilter(any(), any());
    }
}
