package com.gasstation.controller;

import com.gasstation.dto.DashboardDTO;
import com.gasstation.dto.MonthlyReportDTO;
import com.gasstation.model.MonthlySummary;
import com.gasstation.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardDTO> getDashboard() {
        return ResponseEntity.ok(reportService.getDashboardData());
    }

    @GetMapping("/monthly")
    public ResponseEntity<MonthlyReportDTO> getMonthlyReport(
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(reportService.generateMonthlyReport(month, year));
    }

    @GetMapping("/monthly/all")
    public ResponseEntity<List<MonthlySummary>> getAllMonthlySummaries() {
        return ResponseEntity.ok(reportService.getAllMonthlySummaries());
    }
}
