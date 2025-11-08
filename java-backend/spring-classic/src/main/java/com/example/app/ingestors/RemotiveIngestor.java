package com.example.app.ingestors;

import com.example.app.jobs.dto.ListingDto;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.*;

@Service
public class RemotiveIngestor {

  private final RestTemplate http = new RestTemplate();

  public String sourceKey() { return "remotive"; }
  public String sourceName() { return "Remotive Jobs"; }
  public String baseUrl() { return "https://remotive.com"; }

  @SuppressWarnings("unchecked")
  public List<ListingDto> fetch(String query, int limit) {
    String encoded = URLEncoder.encode(query == null ? "" : query, StandardCharsets.UTF_8);
    String url = "https://remotive.com/api/remote-jobs?search=" + encoded + "&limit=" + limit;

    ResponseEntity<Map> resp = http.getForEntity(url, Map.class);
    Map<String, Object> body = resp.getBody();
    if (body == null) return List.of();

    Object jobsRaw = body.get("jobs");
    if (!(jobsRaw instanceof List<?> list)) return List.of();

    List<ListingDto> out = new ArrayList<>();
    for (Object o : list) {
      if (!(o instanceof Map<?, ?> m)) continue;

      String title   = str(m.get("title"), "Untitled");
      String company = str(m.get("company_name"), null);
      String jobUrl  = str(m.get("url"), "");
      String loc     = str(m.get("candidate_required_location"), null);

      // tags/skills
      List<String> skills = new ArrayList<>();
      Object tagsRaw = m.get("tags");
      if (tagsRaw instanceof List<?> tl) {
        for (Object t : tl) skills.add(String.valueOf(t));
      }

      // job_type as tag
      List<String> tags = new ArrayList<>();
      String jobType = str(m.get("job_type"), "remote");
      if (jobType != null) tags.add(jobType);

      // postedAt
      Instant postedAt = null;
      String pub = str(m.get("publication_date"), null);
      if (pub != null && !pub.isBlank()) {
        try { postedAt = OffsetDateTime.parse(pub).toInstant(); } catch (Exception ignore) {}
      }

      // raw map (as-is)
      Map<String, Object> raw = castMap(m);

      out.add(new ListingDto(
          title,
          company,
          jobUrl,
          loc,
          "unknown",   // rateType (no rates in remotive)
          null,        // rateMin
          null,        // rateMax
          List.copyOf(skills),
          List.copyOf(tags),
          postedAt,
          raw
      ));
    }
    return out;
  }

  private static String str(Object o, String def) {
    if (o == null) return def;
    String s = String.valueOf(o);
    return s.isBlank() ? def : s;
  }

  @SuppressWarnings("unchecked")
  private static Map<String, Object> castMap(Map<?, ?> in) {
    Map<String, Object> out = new LinkedHashMap<>();
    in.forEach((k, v) -> out.put(String.valueOf(k), v));
    return out;
  }
}