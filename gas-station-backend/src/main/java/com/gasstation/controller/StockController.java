package com.gasstation.controller;

import com.gasstation.model.InventoryStock;
import com.gasstation.service.StockService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/stock")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;

    @GetMapping
    public ResponseEntity<InventoryStock> getStock() {
        return ResponseEntity.ok(stockService.getStock());
    }
}
