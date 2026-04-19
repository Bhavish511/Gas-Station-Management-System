# Gas Station Management System

A full-stack web application for a gas station owner to record gas purchases, gas sales, track inventory stock in real-time, and generate monthly profit/loss reports.

---

## Prerequisites

| Tool | Version |
|---|---|
| Java | 17+ |
| Maven | 3.8+ |
| PostgreSQL | 15+ |
| Node.js | 18+ |

---

## Setup Instructions

### Step 1 — Create PostgreSQL Database

Open pgAdmin or psql and run:
```sql
CREATE DATABASE gas_station_db;
```

### Step 2 — Run the Database Schema

In pgAdmin: open `gas-station-backend/schema.sql` and execute it against `gas_station_db`.

Or via psql:
```bash
psql -U postgres -d gas_station_db -f gas-station-backend/schema.sql
```

### Step 3 — Start the Backend

```bash
cd gas-station-backend
mvn spring-boot:run
```

Backend runs on: **http://localhost:8080**

### Step 4 — Start the Frontend

```bash
cd gas-station-frontend
npm install
npm run dev
```

Frontend runs on: **http://localhost:5173**

### Step 5 — Open in Browser

Navigate to: **http://localhost:5173**

---

## Database Configuration

Edit `gas-station-backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/gas_station_db
spring.datasource.username=postgres
spring.datasource.password=postgres
```

---

## API Endpoints Summary

### Transactions
| Method | URL | Description |
|---|---|---|
| POST | /api/transactions/purchase | Record a purchase |
| POST | /api/transactions/sale | Record a sale |
| GET | /api/transactions | Get all transactions |
| GET | /api/transactions?date=2025-03-15 | Get by date |
| GET | /api/transactions/{id} | Get by ID |
| PUT | /api/transactions/{id} | Update transaction |
| DELETE | /api/transactions/{id} | Delete transaction |

### Stock
| Method | URL | Description |
|---|---|---|
| GET | /api/stock | Get current inventory stock |

### Reports
| Method | URL | Description |
|---|---|---|
| GET | /api/reports/dashboard | Get dashboard stats |
| GET | /api/reports/monthly?month=3&year=2025 | Generate monthly report |
| GET | /api/reports/monthly/all | Get all monthly summaries |

### Settings
| Method | URL | Description |
|---|---|---|
| GET | /api/settings | Get all settings |
| PUT | /api/settings/{key} | Update a setting |

---

## Features

- **Real-time Stock Management** — Auto-updated on every purchase/sale/delete
- **Purchase Recording** — Suppler details, quantity, rate, payment status
- **Sale Recording** — Customer details, stock validation before saving
- **Transaction History** — Filter by type, date range, party name
- **Monthly Reports** — Stock summary, P/L, day-wise breakdown, CSV export
- **Dashboard** — Live stats with 30-second auto-refresh
- **Low Stock Alerts** — Warning when stock falls below threshold

---

## Currency & Units

- Currency: Pakistani Rupees (Rs.)
- Gas Unit: Kilograms (kg)
