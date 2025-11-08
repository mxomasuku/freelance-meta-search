package com.example.app.auth;

import com.example.app.auth.dto.*;
import com.example.app.security.JwtService;
import com.example.app.user.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService {
  private final UserRepository users;
  private final RoleRepository roles;
  private final PasswordEncoder encoder;
  private final JwtService jwt;

  public AuthService(UserRepository users, RoleRepository roles, PasswordEncoder encoder, JwtService jwt) {
    this.users = users;
    this.roles = roles;
    this.encoder = encoder;
    this.jwt = jwt;
  }

  public String register(RegisterRequest req) {
    users.findByEmail(req.email().toLowerCase())
        .ifPresent(u -> { throw new RuntimeException("Email already in use"); });

    // Normalize and validate requested role
    String requestedRole = normalizeRoleOrThrow(req.role());

    // Build new user
    var user = new User();
    user.setEmail(req.email().toLowerCase());
    user.setPasswordHash(encoder.encode(req.password()));
    user.setDisplayName(req.displayName() == null ? "" : req.displayName());
    user.setEnabled(true);

    // Assign one valid role (no base role)
    var roleEntity = roles.findByName(requestedRole)
        .orElseGet(() -> roles.save(new Role(requestedRole)));
    user.getRoles().add(roleEntity);

    users.save(user);

    // JWT expects roles without the "ROLE_" prefix
    var compactRoles = user.getRoles().stream()
        .map(Role::getName)
        .map(n -> n.startsWith("ROLE_") ? n.substring(5) : n)
        .toList();

    return jwt.issue(user.getEmail(), compactRoles);
  }

  public String login(LoginRequest req) {
    var user = users.findByEmail(req.email().toLowerCase())
        .orElseThrow(() -> new RuntimeException("Invalid credentials"));

    if (!user.isEnabled() || !encoder.matches(req.password(), user.getPasswordHash()))
      throw new RuntimeException("Invalid credentials");

    var compactRoles = user.getRoles().stream()
        .map(Role::getName)
        .map(n -> n.startsWith("ROLE_") ? n.substring(5) : n)
        .toList();

    return jwt.issue(user.getEmail(), compactRoles);
  }

  // --- Helpers ---
  private String normalizeRoleOrThrow(String role) {
    if (role == null || role.isBlank())
      throw new IllegalArgumentException("Role is required: 'client' or 'talent'");

    return switch (role.trim().toLowerCase()) {
      case "client" -> "ROLE_CLIENT";
      case "talent" -> "ROLE_TALENT";
      default -> throw new IllegalArgumentException("Invalid role: " + role + " (use 'client' or 'talent')");
    };
  }
}