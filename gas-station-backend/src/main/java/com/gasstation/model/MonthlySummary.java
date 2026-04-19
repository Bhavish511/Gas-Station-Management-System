package com.gasstation.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "monthly_summary")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlySummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long summaryId;

    @Column(nullable = false, unique = true, length = 20)
    private String monthYear;

    @Column(precision = 10, scale = 3)
    private BigDecimal openingStockKg;

    @Column(precision = 10, scale = 3)
    private BigDecimal closingStockKg;

    @Column(precision = 10, scale = 3)
    private BigDecimal totalPurchasedKg;

    @Column(precision = 15, scale = 2)
    private BigDecimal totalPurchaseAmount;

    @Column(precision = 10, scale = 3)
    private BigDecimal totalSoldKg;

    @Column(precision = 15, scale = 2)
    private BigDecimal totalSaleAmount;

    @Column(precision = 15, scale = 2)
    private BigDecimal grossProfitLoss;

    @Column(precision = 15, scale = 2)
    private BigDecimal totalPendingPayments;

    private Integer noOfPurchases;
    private Integer noOfSales;

    private LocalDateTime generatedAt;
}
