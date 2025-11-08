package com.example.app.security;

import java.util.List;

public record JwtPayload(String subject, List<String> roles) {}