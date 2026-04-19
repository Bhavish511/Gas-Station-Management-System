package com.gasstation.service;

import com.gasstation.dto.DashboardDTO;
import com.gasstation.dto.MonthlyReportDTO;
import com.gasstation.model.InventoryStock;
import com.gasstation.model.MonthlySummary;
import com.gasstation.model.Transaction;
import com.gasstation.repository.MonthlySummaryRepository;
import com.gasstation.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final TransactionRepository transactionRepository;
    private final MonthlySummaryRepository monthlySummaryRepository;
    private final StockService stockService;

    public DashboardDTO getDashboardData() {
        InventoryStock stock = stockService.getStock();
        LocalDate today = LocalDate.now();
        int month = today.getMonthValue();
        int year = today.getYear();

        BigDecimal todayPurchaseKg = transactionRepository
                .sumQuantityByTypeAndDate(Transaction.TransactionType.Purchase, today);
        BigDecimal todayPurchaseAmt = transactionRepository
                .sumAmountByTypeAndDate(Transaction.TransactionType.Purchase, today);
        BigDecimal todaySaleKg = transactionRepository
                .sumQuantityByTypeAndDate(Transaction.TransactionType.Sale, today);
        BigDecimal todaySaleAmt = transactionRepository
                .sumAmountByTypeAndDate(Transaction.TransactionType.Sale, today);

        BigDecimal monthPurchaseKg = transactionRepository
                .sumQuantityByTypeAndMonth(Transaction.TransactionType.Purchase, month, year);
        BigDecimal monthPurchaseAmt = transactionRepository
                .sumAmountByTypeAndMonth(Transaction.TransactionType.Purchase, month, year);
        BigDecimal monthSaleKg = transactionRepository
                .sumQuantityByTypeAndMonth(Transaction.TransactionType.Sale, month, year);
        BigDecimal monthSaleAmt = transactionRepository
                .sumAmountByTypeAndMonth(Transaction.TransactionType.Sale, month, year);

        BigDecimal pendingPayments = transactionRepository.sumPendingPayments();

        BigDecimal todayProfitLoss = todaySaleAmt.subtract(todayPurchaseAmt);
        BigDecimal monthProfitLoss = monthSaleAmt.subtract(monthPurchaseAmt);

        boolean lowStockAlert = stock.getCurrentStockKg()
                .compareTo(stock.getLowStockAlertKg()) < 0;

        return DashboardDTO.builder()
                .currentStockKg(stock.getCurrentStockKg())
                .avgPurchaseRate(stock.getAvgPurchaseRate())
                .lowStockAlertKg(stock.getLowStockAlertKg())
                .lowStockAlert(lowStockAlert)
                .todayPurchaseKg(todayPurchaseKg)
                .todayPurchaseAmount(todayPurchaseAmt)
                .todaySaleKg(todaySaleKg)
                .todaySaleAmount(todaySaleAmt)
                .todayProfitLoss(todayProfitLoss)
                .monthPurchaseKg(monthPurchaseKg)
                .monthPurchaseAmount(monthPurchaseAmt)
                .monthSaleKg(monthSaleKg)
                .monthSaleAmount(monthSaleAmt)
                .monthProfitLoss(monthProfitLoss)
                .totalPendingPayments(pendingPayments)
                .build();
    }

    @Transactional
    public MonthlyReportDTO generateMonthlyReport(int month, int year) {
        List<Transaction> transactions = transactionRepository.findByMonthAndYear(month, year);

        // Calculate totals
        BigDecimal totalPurchasedKg = BigDecimal.ZERO;
        BigDecimal totalPurchaseAmount = BigDecimal.ZERO;
        BigDecimal totalSoldKg = BigDecimal.ZERO;
        BigDecimal totalSaleAmount = BigDecimal.ZERO;
        int noOfPurchases = 0;
        int noOfSales = 0;

        for (Transaction t : transactions) {
            if (t.getTransactionType() == Transaction.TransactionType.Purchase) {
                totalPurchasedKg = totalPurchasedKg.add(t.getQuantityKg());
                totalPurchaseAmount = totalPurchaseAmount.add(t.getTotalAmount());
                noOfPurchases++;
            } else {
                totalSoldKg = totalSoldKg.add(t.getQuantityKg());
                totalSaleAmount = totalSaleAmount.add(t.getTotalAmount());
                noOfSales++;
            }
        }

        // Avg rates
        BigDecimal avgPurchaseRate = totalPurchasedKg.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : totalPurchaseAmount.divide(totalPurchasedKg, 2, RoundingMode.HALF_UP);

        BigDecimal avgSaleRate = totalSoldKg.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : totalSaleAmount.divide(totalSoldKg, 2, RoundingMode.HALF_UP);

        // Opening stock = closing stock of previous month
        BigDecimal openingStockKg = calculateOpeningStock(month, year);

        // Closing stock = opening + purchased - sold
        BigDecimal closingStockKg = openingStockKg.add(totalPurchasedKg).subtract(totalSoldKg);
        if (closingStockKg.compareTo(BigDecimal.ZERO) < 0) closingStockKg = BigDecimal.ZERO;

        // Gross P/L = Sale Amount - (Qty Sold * Avg Purchase Rate)
        BigDecimal costOfGasSold = totalSoldKg.multiply(stockService.getStock().getAvgPurchaseRate());
        BigDecimal grossProfitLoss = totalSaleAmount.subtract(costOfGasSold);

        // Pending payments for this month
        BigDecimal pendingPayments = transactions.stream()
                .filter(t -> t.getPaymentStatus() == Transaction.PaymentStatus.Pending
                        || t.getPaymentStatus() == Transaction.PaymentStatus.Partial)
                .map(Transaction::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Daily breakdown
        List<MonthlyReportDTO.DailyBreakdown> dailyBreakdown = buildDailyBreakdown(
                transactions, stockService.getStock().getAvgPurchaseRate());

        // Month label: "March-2025"
        String monthYear = Month.of(month).getDisplayName(TextStyle.FULL, Locale.ENGLISH) + "-" + year;

        // Save snapshot
        saveMonthlySummary(monthYear, openingStockKg, closingStockKg,
                totalPurchasedKg, totalPurchaseAmount, totalSoldKg, totalSaleAmount,
                grossProfitLoss, pendingPayments, noOfPurchases, noOfSales);

        return MonthlyReportDTO.builder()
                .monthYear(monthYear)
                .openingStockKg(openingStockKg)
                .closingStockKg(closingStockKg)
                .totalPurchasedKg(totalPurchasedKg)
                .totalPurchaseAmount(totalPurchaseAmount)
                .avgPurchaseRate(avgPurchaseRate)
                .totalSoldKg(totalSoldKg)
                .totalSaleAmount(totalSaleAmount)
                .avgSaleRate(avgSaleRate)
                .grossProfitLoss(grossProfitLoss)
                .totalPendingPayments(pendingPayments)
                .noOfPurchases(noOfPurchases)
                .noOfSales(noOfSales)
                .dailyBreakdown(dailyBreakdown)
                .build();
    }

    public List<MonthlySummary> getAllMonthlySummaries() {
        return monthlySummaryRepository.findAllByOrderByGeneratedAtDesc();
    }

    // ---------- Helpers ----------

    private BigDecimal calculateOpeningStock(int month, int year) {
        // Previous month
        LocalDate firstOfMonth = LocalDate.of(year, month, 1);
        LocalDate prevMonth = firstOfMonth.minusMonths(1);
        int pm = prevMonth.getMonthValue();
        int py = prevMonth.getYear();

        // Check if we have a saved summary for prev month
        String prevLabel = Month.of(pm).getDisplayName(TextStyle.FULL, Locale.ENGLISH) + "-" + py;
        Optional<MonthlySummary> prevSummary = monthlySummaryRepository.findByMonthYear(prevLabel);
        if (prevSummary.isPresent()) {
            return prevSummary.get().getClosingStockKg();
        }

        // Otherwise calculate from all transactions before this month
        BigDecimal totalPurchasedBefore = transactionRepository.findAllByOrderByDateDescTimeDesc()
                .stream()
                .filter(t -> t.getDate().isBefore(firstOfMonth)
                        && t.getTransactionType() == Transaction.TransactionType.Purchase)
                .map(Transaction::getQuantityKg)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalSoldBefore = transactionRepository.findAllByOrderByDateDescTimeDesc()
                .stream()
                .filter(t -> t.getDate().isBefore(firstOfMonth)
                        && t.getTransactionType() == Transaction.TransactionType.Sale)
                .map(Transaction::getQuantityKg)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal opening = totalPurchasedBefore.subtract(totalSoldBefore);
        return opening.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : opening;
    }

    private List<MonthlyReportDTO.DailyBreakdown> buildDailyBreakdown(
            List<Transaction> transactions, BigDecimal avgRate) {

        // Group transactions by date
        Map<LocalDate, List<Transaction>> byDate = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getDate));

        return byDate.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> {
                    LocalDate date = entry.getKey();
                    List<Transaction> dayTxns = entry.getValue();

                    BigDecimal purchaseKg = dayTxns.stream()
                            .filter(t -> t.getTransactionType() == Transaction.TransactionType.Purchase)
                            .map(Transaction::getQuantityKg)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

                    BigDecimal saleKg = dayTxns.stream()
                            .filter(t -> t.getTransactionType() == Transaction.TransactionType.Sale)
                            .map(Transaction::getQuantityKg)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

                    BigDecimal saleAmt = dayTxns.stream()
                            .filter(t -> t.getTransactionType() == Transaction.TransactionType.Sale)
                            .map(Transaction::getTotalAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

                    // Daily P/L = sale revenue - cost (qty sold * avg purchase rate)
                    BigDecimal dailyPL = saleAmt.subtract(saleKg.multiply(avgRate));

                    return MonthlyReportDTO.DailyBreakdown.builder()
                            .date(date)
                            .purchaseKg(purchaseKg)
                            .saleKg(saleKg)
                            .dailyProfitLoss(dailyPL)
                            .build();
                })
                .collect(Collectors.toList());
    }

    private void saveMonthlySummary(String monthYear, BigDecimal openingStockKg,
                                     BigDecimal closingStockKg, BigDecimal totalPurchasedKg,
                                     BigDecimal totalPurchaseAmount, BigDecimal totalSoldKg,
                                     BigDecimal totalSaleAmount, BigDecimal grossProfitLoss,
                                     BigDecimal pendingPayments, int noOfPurchases, int noOfSales) {

        MonthlySummary summary = monthlySummaryRepository.findByMonthYear(monthYear)
                .orElse(MonthlySummary.builder().monthYear(monthYear).build());

        summary.setOpeningStockKg(openingStockKg);
        summary.setClosingStockKg(closingStockKg);
        summary.setTotalPurchasedKg(totalPurchasedKg);
        summary.setTotalPurchaseAmount(totalPurchaseAmount);
        summary.setTotalSoldKg(totalSoldKg);
        summary.setTotalSaleAmount(totalSaleAmount);
        summary.setGrossProfitLoss(grossProfitLoss);
        summary.setTotalPendingPayments(pendingPayments);
        summary.setNoOfPurchases(noOfPurchases);
        summary.setNoOfSales(noOfSales);
        summary.setGeneratedAt(LocalDateTime.now());

        monthlySummaryRepository.save(summary);
    }
}
