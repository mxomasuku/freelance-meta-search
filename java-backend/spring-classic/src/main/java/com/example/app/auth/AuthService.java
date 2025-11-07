package com.example.app.auth;

import com.example.app.auth.dto.*;
import com.example.app.security.JwtService;
import com.example.app.users.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuthService {
  private final UserRepo users;
  private final RoleRepo roles;
  private final PasswordEncoder encoder;
  private final JwtService jwt;

  public AuthService(UserRepo users, RoleRepo roles, PasswordEncoder encoder, JwtService jwt) {
    this.users = users;
    this.roles = roles;
    this.encoder = encoder;
    this.jwt = jwt;
  }

  public String register(RegisterRequest req) {
    users.findByEmail(req.email().toLowerCase())
        .ifPresent(u -> { throw new RuntimeException("Email already in use"); });

    var user = new UserEntity();
    user.setEmail(req.email().toLowerCase());
    user.setPasswordHash(encoder.encode(req.password()));
    user.setDisplayName(req.displayName() == null ? "" : req.displayName());

    var roleUser = roles.findByName("ROLE_USER").orElseGet(() -> roles.save(new RoleEntity("ROLE_USER")));
    user.getRoles().add(roleUser);

    users.save(user);
    return jwt.issue(user.getEmail(), List.of("USER"));
  }

  public String login(LoginRequest req) {
    var user = users.findByEmail(req.email().toLowerCase())
        .orElseThrow(() -> new RuntimeException("Invalid credentials"));
    if (!user.isEnabled() || !encoder.matches(req.password(), user.getPasswordHash()))
      throw new RuntimeException("Invalid credentials");

    var roleNames = user.getRoles().stream()
        .map(RoleEntity::getName)
        .map(r -> r.replace("ROLE_", ""))
        .toList();

    return jwt.issue(user.getEmail(), roleNames);
  }
}