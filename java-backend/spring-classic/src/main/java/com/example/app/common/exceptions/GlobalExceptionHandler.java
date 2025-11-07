package com.example.app.common.exceptions;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@ControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(RuntimeException.class)
  public ResponseEntity<Map<String, Object>> handleRuntime(RuntimeException e) {
    return ResponseEntity
      .status(HttpStatus.BAD_REQUEST)
      .body(Map.of("error", e.getMessage()));
  }
}