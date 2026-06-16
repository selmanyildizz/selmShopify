package com.shopifyapp.repository;

import com.shopifyapp.model.SeoReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SeoReportRepository extends JpaRepository<SeoReport, Long> {
    Optional<SeoReport> findTopByOrderByCreatedAtDesc();
    List<SeoReport> findTop12ByOrderByCreatedAtDesc();
    List<SeoReport> findByStatus(SeoReport.ReportStatus status);
}
