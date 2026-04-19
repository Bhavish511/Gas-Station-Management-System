package com.gasstation.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class MonthlyReportDTO {

    private String monthYear;

    private BigDecimal openingStockKg;
    private BigDecimal closingStockKg;

    private BigDecimal totalPurchasedKg;
    private BigDecimal totalPurchaseAmount;
    private BigDecimal avgPurchaseRate;

    private BigDecimal totalSoldKg;
    private BigDecimal totalSaleAmount;
    private BigDecimal avgSaleRate;

    private BigDecimal grossProfitLoss;
    private BigDecimal totalPendingPayments;

    private int noOfPurchases;
    private int noOfSales;

    private List<DailyBreakdown> dailyBreakdown;

    @Data
    @Builder
    public static class DailyBreakdown {
        private LocalDate date;
        private BigDecimal purchaseKg;
        private BigDecimal saleKg;
        private BigDecimal dailyProfitLoss;
    }
}
