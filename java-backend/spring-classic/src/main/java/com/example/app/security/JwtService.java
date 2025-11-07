package com.example.app.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.*;

@Service
public class JwtService {
  private final SecretKey key;
  private final String issuer;
  private final long expiryMinutes;

  public JwtService(@Value("${app.jwt.secret}") String secret,
                    @Value("${app.jwt.issuer}") String issuer,
                    @Value("${app.jwt.expiryMinutes}") long expiryMinutes) {
    this.key = Keys.hmacShaKeyFor(secret.getBytes());
    this.issuer = issuer;
    this.expiryMinutes = expiryMinutes;
  }

  public String issue(String subjectEmail, List<String> roles) {
    Instant now = Instant.now();
    Instant exp = now.plusSeconds(expiryMinutes * 60);
    return Jwts.builder()
      .setIssuer(issuer)
      .setSubject(subjectEmail)
      .setIssuedAt(Date.from(now))
      .setExpiration(Date.from(exp))
      .addClaims(Map.of("roles", roles))
      .signWith(key, SignatureAlgorithm.HS256)
      .compact();
  }

  public JwsPayload parse(String token) {
    var jwt = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
    var body = jwt.getBody();
    return new JwsPayload(body.getSubject(), (List<String>) body.get("roles"));
  }

  public record JwsPayload(String subject, List<String> roles) {}
}