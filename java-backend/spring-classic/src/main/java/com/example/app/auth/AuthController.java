package com.example.app.auth;

import com.example.app.auth.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {
  private final AuthService svc;
  public AuthController(AuthService svc) { this.svc = svc; }

  @PostMapping("/register")
  public ResponseEntity<JwtResponse> register(@Valid @RequestBody RegisterRequest req) {
    var token = svc.register(req);
    return ResponseEntity.ok(JwtResponse.bearer(token, 120 * 60));
  }

  @PostMapping("/login")
  public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest req) {
    var token = svc.login(req);
    return ResponseEntity.ok(JwtResponse.bearer(token, 120 * 60));
  }
}