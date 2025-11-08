package com.example.app.auth.dto;

import com.example.app.user.User;
import java.util.List;

public record AuthResponse(UserPayload user, String token) {
  public static AuthResponse of(User u, String token) {
    return new AuthResponse(userOf(u), token);
  }

  public static UserPayload userOf(User u) {
    return new UserPayload(u.getEmail(), u.getDisplayName(), u.getRoles().stream().map(Object::toString).toList());
  }

  public record UserPayload(String email, String displayName, List<String> roles) {}
}