# Gas Station Management System - API Documentation

This document explains all the RESTful endpoints available in the backend Spring Boot server. All endpoints are prefixed with `/api` and expect JSON formatted bodies unless otherwise stated.

Base URL: `http://localhost:8080/api`

---

## 1. Inventory & Stock

Stock ensures transactions align with reality. It maintains one strict row in the system.

### `GET /stock`
Fetches the live inventory status, calculating from all lifetime transactions inside the database.
- **Method:** `GET`
- **Response:**
  ```json
  {
      "stockId": 1,
      "currentStockKg": 500.000,
      "avgPurchaseRate": 250.50,
      "lowStockAlertKg": 50.000,
      "lastUpdated": "2025-05-12T10:15:30"
  }
  ```

---

## 2. Transactions (Purchases & Sales)

Controls inbound and outbound gas actions while calculating stock offsets automatically.

### `POST /transactions/purchase`
Records a purchase and increments inventory.
- **Method:** `POST`
- **Request Body:**
  ```json
  {
      "partyName": "Supplier Name",
      "date": "2025-05-12",
      "quantityKg": 600.000,
      "ratePerKg": 255.00,
      "paymentStatus": "Paid",
      "invoiceNumber": "INV-102",
      "notes": "Delivered on time"
  }
  ```
- **Response:** `200 OK` (Transaction Object including mapped `transactionId`)

### `POST /transactions/sale`
Records a sale and decrements inventory. **Will fail (400) if attempting to sell more than current stock.**
- **Method:** `POST`
- **Request Body:**
  ```json
  {
      "partyName": "John Doe",
      "date": "2025-05-12",
      "quantityKg": 100.000,
      "ratePerKg": 280.00,
      "paymentStatus": "Paid",
      "notes": ""
  }
  ```
- **Response:** `200 OK`

### `GET /transactions`
Fetches a list of all transactions, globally.
- **Method:** `GET`
- **Query Params (Optional):** `?date=YYYY-MM-DD` (Allows filtering strictly by date)
- **Response:**
  ```json
  [
      {
          "transactionId": 1,
          "transactionType": "Purchase",
          "partyName": "Supplier Name",
          "date": "2025-05-12",
          "quantityKg": 600.000,
          "ratePerKg": 255.00,
          "totalAmount": 153000.00,
          "paymentStatus": "Paid"
      }
  ]
  ```

### `PUT /transactions/{id}`
Modifies an existing transaction. Triggers a complete recalculation of the inventory stock to ensure data integrity.
- **Method:** `PUT`
- **Path Variable:** `id` = Transaction ID
- **Request Body:** Full Transaction Object (`date`, `quantityKg`, `ratePerKg`, etc.)
- **Response:** `200 OK`

### `DELETE /transactions/{id}`
Hard deletes a transaction and recalculates the total stock pool automatically.
- **Method:** `DELETE`
- **Response:** `204 No Content`

---

## 3. Reporting & Dashboard

Real-time calculation hooks for extracting daily bounds and periodic summaries.

### `GET /reports/dashboard`
Live summation hook for the dashboard cards.
- **Method:** `GET`
- **Response:**
  ```json
  {
      "currentStockKg": 500.00,
      "avgPurchaseRate": 253.00,
      "todayPurchaseKg": 100.0,
      "todayPurchaseAmount": 25300.00,
      "todaySaleKg": 50.0,
      "todaySaleAmount": 14000.00,
      "todayProfitLoss": 1350.00,
      "totalPendingPayments": 0.00,
      "lowStockAlert": false
  }
  ```

### `GET /reports/monthly`
Generates an extensive data sheet containing all bounds for a requested month.
- **Method:** `GET`
- **Query Params:** `?month=5&year=2025`
- **Response:**
  ```json
  {
      "monthYear": "05-2025",
      "openingStockKg": 0.0,
      "closingStockKg": 450.0,
      "totalPurchasedKg": 600.0,
      "totalPurchaseAmount": 153000.0,
      "totalSoldKg": 150.0,
      "totalSaleAmount": 42000.0,
      "grossProfitLoss": 3750.0,
      "dailyBreakdown": [
          {
              "date": "2025-05-12",
              "purchaseKg": 600.0,
              "saleKg": 150.0,
              "dailyProfitLoss": 3750.0
          }
      ]
  }
  ```

---

## 4. Settings

### `GET /settings`
Retrieve local configurations.
- **Response:** Map of Key/Value config limits.

### `PUT /settings/{key}`
Updates an app-wide setting via `{key}` (e.g. `low_stock_limit`).
