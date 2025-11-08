package com.example.app.jobs.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record ListingDto(
    String title,
    String company,
    String url,
    String location,
    String rateType,
    Double rateMin,
    Double rateMax,
    List<String> skills,
    List<String> tags,
    Instant postedAt,
    Map<String, Object> raw
) {}