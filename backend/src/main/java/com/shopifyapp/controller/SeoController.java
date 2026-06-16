package com.shopifyapp.controller;

import com.shopifyapp.model.SeoReport;
import com.shopifyapp.service.SeoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seo")
@RequiredArgsConstructor
public class SeoController {

    private final SeoService seoService;

    @GetMapping("/latest")
    public ResponseEntity<SeoReport> getLatest() {
        return seoService.getLatestReport()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/history")
    public ResponseEntity<List<SeoReport>> getHistory() {
        return ResponseEntity.ok(seoService.getReportHistory());
    }

    @PostMapping("/run-audit")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SeoReport> runAudit() {
        return ResponseEntity.ok(seoService.runAudit());
    }
}
