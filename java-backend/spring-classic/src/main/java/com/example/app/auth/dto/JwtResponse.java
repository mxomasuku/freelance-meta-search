package com.example.app.auth.dto;

public record JwtResponse(String token, String tokenType, long expiresInSec) {
  public static JwtResponse bearer(String token, long expSec) {
    return new JwtResponse(token, "Bearer", expSec);
  }
}