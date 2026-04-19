package com.gasstation.repository;

import com.gasstation.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // All transactions for a given month and year
    @Query("SELECT t FROM Transaction t WHERE MONTH(t.date) = :month AND YEAR(t.date) = :year ORDER BY t.date DESC, t.time DESC")
    List<Transaction> findByMonthAndYear(@Param("month") int month, @Param("year") int year);

    // All transactions for today
    List<Transaction> findByDateOrderByTimeDesc(LocalDate date);

    // Sum of quantity for a type on a specific date
    @Query("SELECT COALESCE(SUM(t.quantityKg), 0) FROM Transaction t WHERE t.transactionType = :type AND t.date = :date")
    BigDecimal sumQuantityByTypeAndDate(@Param("type") Transaction.TransactionType type, @Param("date") LocalDate date);

    // Sum of amount for a type on a specific date
    @Query("SELECT COALESCE(SUM(t.totalAmount), 0) FROM Transaction t WHERE t.transactionType = :type AND t.date = :date")
    BigDecimal sumAmountByTypeAndDate(@Param("type") Transaction.TransactionType type, @Param("date") LocalDate date);

    // Monthly total quantity for type
    @Query("SELECT COALESCE(SUM(t.quantityKg), 0) FROM Transaction t WHERE t.transactionType = :type AND MONTH(t.date) = :month AND YEAR(t.date) = :year")
    BigDecimal sumQuantityByTypeAndMonth(@Param("type") Transaction.TransactionType type, @Param("month") int month, @Param("year") int year);

    // Monthly total amount for type
    @Query("SELECT COALESCE(SUM(t.totalAmount), 0) FROM Transaction t WHERE t.transactionType = :type AND MONTH(t.date) = :month AND YEAR(t.date) = :year")
    BigDecimal sumAmountByTypeAndMonth(@Param("type") Transaction.TransactionType type, @Param("month") int month, @Param("year") int year);

    // Count by type and month
    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.transactionType = :type AND MONTH(t.date) = :month AND YEAR(t.date) = :year")
    int countByTypeAndMonth(@Param("type") Transaction.TransactionType type, @Param("month") int month, @Param("year") int year);

    // Total pending payments (Pending + Partial)
    @Query("SELECT COALESCE(SUM(t.totalAmount), 0) FROM Transaction t WHERE t.paymentStatus IN ('Pending','Partial')")
    BigDecimal sumPendingPayments();

    // All transactions totals for stock recalculation
    @Query("SELECT COALESCE(SUM(t.quantityKg), 0) FROM Transaction t WHERE t.transactionType = :type")
    BigDecimal sumAllQuantityByType(@Param("type") Transaction.TransactionType type);

    // All transactions ordered by date desc
    List<Transaction> findAllByOrderByDateDescTimeDesc();
}
