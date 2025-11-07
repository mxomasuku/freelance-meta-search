package com.example.app.auth.dto;
import jakarta.validation.constraints.*;

public record RegisterRequest(
  @Email @NotBlank String email,
  @NotBlank String password,
  String displayName
) {}