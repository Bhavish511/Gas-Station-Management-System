package com.gasstation.repository;

import com.gasstation.model.MonthlySummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MonthlySummaryRepository extends JpaRepository<MonthlySummary, Long> {
    Optional<MonthlySummary> findByMonthYear(String monthYear);
    List<MonthlySummary> findAllByOrderByGeneratedAtDesc();
}
