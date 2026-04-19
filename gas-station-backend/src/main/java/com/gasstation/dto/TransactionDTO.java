package com.gasstation.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class TransactionDTO {

    @NotBlank(message = "Transaction type is required")
    private String transactionType;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private LocalTime time;

    private String partyName;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.001", message = "Quantity must be greater than 0")
    private BigDecimal quantityKg;

    @NotNull(message = "Rate per kg is required")
    @DecimalMin(value = "0.01", message = "Rate must be greater than 0")
    private BigDecimal ratePerKg;

    // Calculated server-side — not validated
    private BigDecimal totalAmount;

    @NotBlank(message = "Payment status is required")
    private String paymentStatus;

    private String invoiceNumber;

    private String notes;
}
