package com.gasstation.service;

import com.gasstation.exception.InsufficientStockException;
import com.gasstation.model.InventoryStock;
import com.gasstation.model.Transaction;
import com.gasstation.repository.InventoryStockRepository;
import com.gasstation.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class StockService {

    private final InventoryStockRepository inventoryStockRepository;
    private final TransactionRepository transactionRepository;

    public InventoryStock getStock() {
        return inventoryStockRepository.findById(1)
                .orElseThrow(() -> new RuntimeException("Inventory stock record not found. Please run schema.sql first."));
    }

    @Transactional
    public void increaseStock(BigDecimal qty, BigDecimal rate) {
        InventoryStock stock = getStock();
        BigDecimal oldStock = stock.getCurrentStockKg();
        BigDecimal oldAvg = stock.getAvgPurchaseRate();

        BigDecimal newStock = oldStock.add(qty);

        // Weighted average formula
        BigDecimal newAvg;
        if (newStock.compareTo(BigDecimal.ZERO) == 0) {
            newAvg = BigDecimal.ZERO;
        } else {
            newAvg = (oldStock.multiply(oldAvg).add(qty.multiply(rate)))
                    .divide(newStock, 2, RoundingMode.HALF_UP);
        }

        stock.setCurrentStockKg(newStock);
        stock.setAvgPurchaseRate(newAvg);
        stock.setLastUpdated(LocalDateTime.now());
        inventoryStockRepository.save(stock);
    }

    @Transactional
    public void decreaseStock(BigDecimal qty) {
        InventoryStock stock = getStock();
        BigDecimal currentStock = stock.getCurrentStockKg();

        if (currentStock.compareTo(qty) < 0) {
            throw new InsufficientStockException(
                    "Insufficient stock. Available: " + currentStock.setScale(3, RoundingMode.HALF_UP) + " kg"
            );
        }

        stock.setCurrentStockKg(currentStock.subtract(qty));
        stock.setLastUpdated(LocalDateTime.now());
        inventoryStockRepository.save(stock);
    }

    @Transactional
    public void recalculateStock() {
        InventoryStock stock = getStock();

        BigDecimal totalPurchased = transactionRepository
                .sumAllQuantityByType(Transaction.TransactionType.Purchase);
        BigDecimal totalSold = transactionRepository
                .sumAllQuantityByType(Transaction.TransactionType.Sale);

        BigDecimal newStock = totalPurchased.subtract(totalSold);
        if (newStock.compareTo(BigDecimal.ZERO) < 0) {
            newStock = BigDecimal.ZERO;
        }

        // Recalculate weighted avg from all purchase transactions
        // Use a simple approach: fetch all purchase transactions and compute weighted avg
        BigDecimal newAvg = recalculateWeightedAvg();

        stock.setCurrentStockKg(newStock);
        stock.setAvgPurchaseRate(newAvg);
        stock.setLastUpdated(LocalDateTime.now());
        inventoryStockRepository.save(stock);
    }

    private BigDecimal recalculateWeightedAvg() {
        // Get all purchase transactions to recalculate weighted avg purchase rate
        var purchases = transactionRepository.findAllByOrderByDateDescTimeDesc()
                .stream()
                .filter(t -> t.getTransactionType() == Transaction.TransactionType.Purchase)
                .toList();

        if (purchases.isEmpty()) return BigDecimal.ZERO;

        BigDecimal totalQty = BigDecimal.ZERO;
        BigDecimal totalCost = BigDecimal.ZERO;

        for (var p : purchases) {
            totalQty = totalQty.add(p.getQuantityKg());
            totalCost = totalCost.add(p.getTotalAmount());
        }

        if (totalQty.compareTo(BigDecimal.ZERO) == 0) return BigDecimal.ZERO;

        return totalCost.divide(totalQty, 2, RoundingMode.HALF_UP);
    }
}
