package com.shopifyapp.dto;

import com.shopifyapp.model.Product;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import java.math.BigDecimal;

// ===== AUTH DTOs =====
public class AuthDto {

    @Data
    public static class LoginRequest {
        @NotBlank private String email;
        @NotBlank private String password;
    }

    @Data
    public static class RegisterRequest {
        @NotBlank private String email;
        @NotBlank private String password;
        @NotBlank private String fullName;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private String refreshToken;
        private String email;
        private String fullName;
        private long expiresIn;
    }
}
