package com.example.app.web;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
public class PingController {
  @GetMapping("/api/ping")
  public Map<String, Object> ping(Authentication auth) {
    return Map.of("ok", true, "youAre", auth.getName());
  }
}