package com.example.app.user;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
  private final UserRepository repo;
  private final RoleRepository roleRepo;
  private final PasswordEncoder encoder;

  public UserService(UserRepository repo, RoleRepository roleRepo, PasswordEncoder encoder) {
    this.repo = repo;
    this.roleRepo = roleRepo;
    this.encoder = encoder;
  }

  public User register(String email, String password, String displayName, String requestedRole) {
    if (repo.existsByEmail(email))
      throw new IllegalArgumentException("Email already in use");

    String normalized = normalizeRoleOrThrow(requestedRole);

    User u = new User();
    u.setEmail(email);
    u.setDisplayName(displayName);
    u.setPasswordHash(encoder.encode(password));

    Role roleEntity = roleRepo.findByName(normalized)
        .orElseGet(() -> roleRepo.save(new Role(normalized)));

    u.getRoles().add(roleEntity);

    return repo.save(u);
  }

  public User verifyLogin(String email, String password) {
    User u = repo.findByEmail(email.toLowerCase())
        .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
    if (!encoder.matches(password, u.getPasswordHash()))
      throw new IllegalArgumentException("Invalid credentials");
    return u;
  }

  public User getByEmailOrThrow(String email) {
    return repo.findByEmail(email.toLowerCase())
        .orElseThrow(() -> new IllegalArgumentException("User not found"));
  }

  public User updateProfile(String email, String displayName) {
    User u = getByEmailOrThrow(email);
    u.setDisplayName(displayName);
    return repo.save(u);
  }

  /** Convert Set<Role> -> List<String> of role names for JWT / frontend */
  public List<String> roleNames(User u) {
    return u.getRoles().stream().map(Role::getName).toList();
  }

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