package com.gasstation.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class DashboardDTO {

    // Stock info
    private BigDecimal currentStockKg;
    private BigDecimal avgPurchaseRate;
    private BigDecimal lowStockAlertKg;
    private boolean lowStockAlert;

    // Today's stats
    private BigDecimal todayPurchaseKg;
    private BigDecimal todayPurchaseAmount;
    private BigDecimal todaySaleKg;
    private BigDecimal todaySaleAmount;
    private BigDecimal todayProfitLoss;

    // This month's stats
    private BigDecimal monthPurchaseKg;
    private BigDecimal monthPurchaseAmount;
    private BigDecimal monthSaleKg;
    private BigDecimal monthSaleAmount;
    private BigDecimal monthProfitLoss;

    // Overall pending
    private BigDecimal totalPendingPayments;
}
