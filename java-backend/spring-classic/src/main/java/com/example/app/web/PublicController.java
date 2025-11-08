package com.example.app.web;

import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/public")
public class PublicController {

  @GetMapping("/hello")
  public Map<String, Object> hello() {
    return Map.of("ok", true, "msg", "hello");
  }

  @PostMapping("/echo")
  public Map<String, Object> echo(@RequestBody Map<String, Object> body) {
    return Map.of("ok", true, "youSent", body);
  }
}