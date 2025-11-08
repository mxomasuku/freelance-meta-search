package com.example.app.auth;

import com.example.app.auth.dto.LoginRequest;
import com.example.app.auth.dto.RegisterRequest;
import com.example.app.auth.dto.UserDto;
import com.example.app.security.JwtService;
import com.example.app.user.Role;
import com.example.app.user.User;
import com.example.app.user.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {
  private final UserService users;
  private final JwtService jwt;

  public AuthController(UserService users, JwtService jwt) {
    this.users = users;
    this.jwt = jwt;
  }

  @PostMapping("/register")
  public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
    try {
      // PASS the requested role through to the service (client|talent)
      User u = users.register(req.email(), req.password(), req.displayName(), req.role());

      // Compact role names for JWT/front: ROLE_CLIENT -> CLIENT, ROLE_TALENT -> TALENT
      List<String> compactRoles = u.getRoles().stream()
          .map(Role::getName)
          .map(n -> n.startsWith("ROLE_") ? n.substring(5) : n)
          .toList();

      String token = jwt.issue(u.getEmail(), compactRoles);

      return ResponseEntity.ok(Map.of(
          "token", token,
          "user", new UserDto(u.getEmail(), u.getDisplayName(), compactRoles)
      ));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginRequest req) {
    try {
      User u = users.verifyLogin(req.email(), req.password());

      List<String> compactRoles = u.getRoles().stream()
          .map(Role::getName)
          .map(n -> n.startsWith("ROLE_") ? n.substring(5) : n)
          .toList();

      String token = jwt.issue(u.getEmail(), compactRoles);

      return ResponseEntity.ok(Map.of(
          "token", token,
          "user", new UserDto(u.getEmail(), u.getDisplayName(), compactRoles)
      ));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }
  }
}