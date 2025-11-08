package com.example.app.auth.dto;

public record RegisterRequest(
    String email,
    String password,
    String displayName,
    String role 
) {}