package com.example.app.jobs;

import com.example.app.ingestors.RemotiveIngestor;
import com.example.app.jobs.dto.ListingDto;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/jobs")
public class ExternalJobSearchController {

  private final RemotiveIngestor remotive;

  public ExternalJobSearchController(RemotiveIngestor remotive) {
    this.remotive = remotive;
  }

  /**
   * GET /jobs/search?query=react&limit=50
   * Returns a normalized list of jobs, no persistence.
   *
   * Decide if you want this public or protected:
   * - Public: permit in SecurityConfig
   * - Protected: require Bearer token
   */
  @GetMapping("/search")
  public ResponseEntity<List<ListingDto>> search(
      @RequestParam(value = "query", required = false, defaultValue = "") String query,
      @RequestParam(value = "limit", required = false, defaultValue = "50") int limit,
      Authentication authn
  ) {
    // If you want to enforce auth, uncomment:
    // if (authn == null) return ResponseEntity.status(401).build();

    if (limit <= 0) limit = 50;
    if (limit > 200) limit = 200;

    var out = remotive.fetch(query, limit);
    return ResponseEntity.ok(out);
  }
}