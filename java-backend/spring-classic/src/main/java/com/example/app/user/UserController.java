package com.example.app.user;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class UserController {
  private final UserService users;

  public UserController(UserService users) {
    this.users = users;
  }

  @GetMapping("/me")
  public ResponseEntity<UserDto> me(@RequestAttribute("userEmail") String email) {
    User u = users.getByEmailOrThrow(email);
    return ResponseEntity.ok(UserDto.from(u));
  }

  @PatchMapping("/me")
  public ResponseEntity<UserDto> updateMe(
      @RequestAttribute("userEmail") String email,
      @RequestBody UpdateUserRequest req
  ) {
    User u = users.updateProfile(email, req.displayName());
    return ResponseEntity.ok(UserDto.from(u));
  }

  public record UpdateUserRequest(String displayName) {}
  public record UserDto(String email, String displayName) {
    public static UserDto from(User u) {
      return new UserDto(u.getEmail(), u.getDisplayName());
    }
  }
}