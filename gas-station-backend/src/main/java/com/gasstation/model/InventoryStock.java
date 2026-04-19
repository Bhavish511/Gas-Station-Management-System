package com.gasstation.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventory_stock")
@Data
@NoArgsConstructor
public class InventoryStock {

    @Id
    private Integer stockId = 1;

    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal currentStockKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal avgPurchaseRate;

    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal lowStockAlertKg;

    private LocalDateTime lastUpdated;
}
