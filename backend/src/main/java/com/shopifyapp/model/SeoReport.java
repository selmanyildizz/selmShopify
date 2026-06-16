package com.shopifyapp.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "seo_reports")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeoReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_date")
    private LocalDateTime reportDate;

    // Core Web Vitals
    @Column(name = "lcp_score")
    private Double lcpScore;  // Largest Contentful Paint (seconds)

    @Column(name = "cls_score")
    private Double clsScore;  // Cumulative Layout Shift

    @Column(name = "inp_score")
    private Double inpScore;  // Interaction to Next Paint (ms)

    // Page scores
    @Column(name = "performance_score")
    private Integer performanceScore;  // 0-100

    @Column(name = "seo_score")
    private Integer seoScore;  // 0-100

    @Column(name = "accessibility_score")
    private Integer accessibilityScore;  // 0-100

    @Column(name = "best_practices_score")
    private Integer bestPracticesScore;  // 0-100

    // SEO Details
    @Column(name = "indexed_pages")
    private Integer indexedPages;

    @Column(name = "crawl_errors")
    private Integer crawlErrors;

    @Column(name = "missing_meta_descriptions")
    private Integer missingMetaDescriptions;

    @Column(name = "missing_alt_texts")
    private Integer missingAltTexts;

    @Column(name = "broken_links")
    private Integer brokenLinks;

    @Column(name = "organic_traffic")
    private Integer organicTraffic;

    @Column(name = "keyword_rankings", columnDefinition = "TEXT")
    private String keywordRankings;  // JSON string

    @Column(name = "recommendations", columnDefinition = "TEXT")
    private String recommendations;  // JSON array

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ReportStatus status = ReportStatus.COMPLETED;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum ReportStatus {
        PENDING, RUNNING, COMPLETED, FAILED
    }
}
