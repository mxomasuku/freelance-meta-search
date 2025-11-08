package com.example.app.security;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Date;
import java.util.List;

@Service
public class JwtService {
  private final Algorithm alg;
  private final String issuer;
  private final long expiryMinutes;

  public JwtService(
      @Value("${app.jwt.secret}") String secret,
      @Value("${app.jwt.issuer}") String issuer,
      @Value("${app.jwt.expiryMinutes}") long expiryMinutes
  ) {
    this.alg = Algorithm.HMAC256(secret);
    this.issuer = issuer;
    this.expiryMinutes = expiryMinutes;
  }

  public String issue(String subject, List<String> roles) {
    Instant now = Instant.now();
    return JWT.create()
        .withIssuer(issuer)
        .withSubject(subject)
        .withIssuedAt(Date.from(now))
        .withExpiresAt(Date.from(now.plusSeconds(expiryMinutes * 60)))
        .withClaim("roles", roles)
        .sign(alg);
  }

  public JwtPayload parse(String token) {
    DecodedJWT jwt = JWT.require(alg).withIssuer(issuer).build().verify(token);
    var roles = jwt.getClaim("roles").asList(String.class);
    return new JwtPayload(jwt.getSubject(), roles);
  }
}