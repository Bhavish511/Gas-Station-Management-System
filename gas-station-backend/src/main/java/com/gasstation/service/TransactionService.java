package com.gasstation.service;

import com.gasstation.dto.TransactionDTO;
import com.gasstation.exception.ResourceNotFoundException;
import com.gasstation.model.Transaction;
import com.gasstation.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final StockService stockService;

    @Transactional
    public Transaction createPurchase(TransactionDTO dto) {
        Transaction transaction = Transaction.builder()
                .transactionType(Transaction.TransactionType.Purchase)
                .date(dto.getDate() != null ? dto.getDate() : LocalDate.now())
                .time(dto.getTime() != null ? dto.getTime() : LocalTime.now())
                .partyName(dto.getPartyName())
                .quantityKg(dto.getQuantityKg())
                .ratePerKg(dto.getRatePerKg())
                .totalAmount(dto.getQuantityKg().multiply(dto.getRatePerKg()))
                .paymentStatus(Transaction.PaymentStatus.valueOf(dto.getPaymentStatus()))
                .invoiceNumber(dto.getInvoiceNumber())
                .notes(dto.getNotes())
                .build();

        Transaction saved = transactionRepository.save(transaction);
        stockService.increaseStock(dto.getQuantityKg(), dto.getRatePerKg());
        return saved;
    }

    @Transactional
    public Transaction createSale(TransactionDTO dto) {
        // This will throw InsufficientStockException if not enough stock
        stockService.decreaseStock(dto.getQuantityKg());

        Transaction transaction = Transaction.builder()
                .transactionType(Transaction.TransactionType.Sale)
                .date(dto.getDate() != null ? dto.getDate() : LocalDate.now())
                .time(dto.getTime() != null ? dto.getTime() : LocalTime.now())
                .partyName(dto.getPartyName())
                .quantityKg(dto.getQuantityKg())
                .ratePerKg(dto.getRatePerKg())
                .totalAmount(dto.getQuantityKg().multiply(dto.getRatePerKg()))
                .paymentStatus(Transaction.PaymentStatus.valueOf(dto.getPaymentStatus()))
                .invoiceNumber(dto.getInvoiceNumber())
                .notes(dto.getNotes())
                .build();

        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction updateTransaction(Long id, TransactionDTO dto) {
        Transaction existing = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));

        existing.setDate(dto.getDate() != null ? dto.getDate() : existing.getDate());
        existing.setTime(dto.getTime() != null ? dto.getTime() : existing.getTime());
        existing.setPartyName(dto.getPartyName());
        existing.setQuantityKg(dto.getQuantityKg());
        existing.setRatePerKg(dto.getRatePerKg());
        existing.setTotalAmount(dto.getQuantityKg().multiply(dto.getRatePerKg()));
        existing.setPaymentStatus(Transaction.PaymentStatus.valueOf(dto.getPaymentStatus()));
        existing.setInvoiceNumber(dto.getInvoiceNumber());
        existing.setNotes(dto.getNotes());

        Transaction saved = transactionRepository.save(existing);
        // Recalculate entire stock from scratch after edit
        stockService.recalculateStock();
        return saved;
    }

    @Transactional
    public void deleteTransaction(Long id) {
        if (!transactionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Transaction not found with id: " + id);
        }
        transactionRepository.deleteById(id);
        // Recalculate entire stock from scratch after delete
        stockService.recalculateStock();
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAllByOrderByDateDescTimeDesc();
    }

    public List<Transaction> getTransactionsByDate(LocalDate date) {
        return transactionRepository.findByDateOrderByTimeDesc(date);
    }

    public Transaction getTransactionById(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));
    }

    public BigDecimal getCurrentStock() {
        return stockService.getStock().getCurrentStockKg();
    }
}
