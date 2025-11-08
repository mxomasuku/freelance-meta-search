package com.example.app.web;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class ApiController {
  @GetMapping("/api/ping")
  public Map<String, Object> ping(Authentication auth) {
    return Map.of("ok", true, "youAre", auth.getName());
  }
}