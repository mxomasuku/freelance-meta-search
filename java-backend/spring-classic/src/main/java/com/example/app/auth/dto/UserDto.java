package com.example.app.auth.dto;

import java.util.List;

public record UserDto(String email, String displayName, List<String> roles) {}