# Project Documentation: Gas Station Management System

## 1. Project Overview
The Gas Station Management System is a full-stack web application tailored for gas station owners. It acts as a custom Enterprise Resource Planning (ERP) platform ensuring owners can flawlessly track inbound supplier deliveries (Purchases) and outbound consumer transactions (Sales). By enforcing a strictly computed data engine on the backend, the software promises exact live tracking of kilograms of gas stored, average purchase rates, daily profit and loss, and detailed monthly CSV exportable reports.

## 2. Tech Stack

### Backend Stack
- **Language**: Java 17
- **Framework**: Spring Boot 3.2.3
- **ORM/Data Mapping**: Hibernate / JPA
- **Database**: PostgreSQL 15+
- **Build Tool**: Maven

### Frontend Stack
- **Language**: JavaScript (ES6+), React 18
- **Build Tool**: Vite
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios
- **Styling**: Vanilla CSS (Custom UI Engine using Glassmorphism, animations, and gradients)

## 3. Core Features & Business Logic Rules

The application is built on top of a highly automated, self-regulating backend. 

### 1. Dynamic Stock Accounting
- The system enforces a single tracking entry for all stock in a separate table (`inventory_stock`).
- **Rule of Safety:** When a transaction is submitted via the UI, the frontend makes an API call, but the calculation of stock addition/subtraction happens natively on the database server to prevent frontend hacking or race conditions.
- **Guard Rails:** If an owner tries to input a Sale of `500 kg` when only `300 kg` are left, the API responds with a `400 Bad Request` and natively blocks the action, rolling back the database.

### 2. Weighted-Average Valuations
- Instead of static pricing, the backend actively generates an `avgPurchaseRate`. If old stock of 100 kg is priced at $5, and new stock of 100 kg is purchased at $10, the resulting stock logic calculates the base cost of goods sold dynamically.

### 3. Absolute Recalculation
- **Modification Robustness:** When a user clicks **"Edit"** or **"Delete"** on an old transaction in the History tab, the backend wipes out the cache and recalculates the single source of truth linearly by iterating through the lifespan of all SQL transactions. This prevents mathematical drifting bugs.

### 4. Zero-Click Reports
- The `Monthly Summary` tab operates instantly, looping over an entire month's data, partitioning dates, summarizing purchase costs against sale costs, checking for "Pending" statuses, and bundling it into a frontend-downloadable `.CSV` without requiring background workers.

## 4. Application Architecture

```
User (Browser) 
  ↓ (HTTP / REST API via Axios)
React Frontend (Vite, App.jsx, Router)
  ↓ (JSON over HTTP via Port 8080)
Spring Boot Controllers (TransactionController, ReportController)
  ↓
Services (TransactionService, StockService, ReportService)
  ↓ (JPA Repository & Native Queries)
PostgreSQL Database (gas_station_db)
```

## 5. Deployment & Execution Instructions

### A. Pre-requisites
1. Postgres Server installed with credentials `postgres` / `root`.
2. Java 17 and Maven added to `PATH`.
3. Node.JS installed.

### B. Booting the Application
**Terminal 1 (Backend Initialization):**
```bash
cd "Gas Station Management System/gas-station-backend"
mvn spring-boot:run
```

**Terminal 2 (Frontend Interface):**
```bash
cd "Gas Station Management System/gas-station-frontend"
npm run dev
```

The system will now actively listen at:
- **UI Website**: `http://localhost:5173`
- **API Engine**: `http://localhost:8080/api`

## 6. Directory Structure

```
Gas Station Management System/
  ├─ docs/                        # Documentation 
  │   ├─ API_DOCUMENTATION.md
  │   └─ PROJECT_DOCUMENTATION.md
  ├─ gas-station-backend/         # Spring Boot Java
  │   ├─ src/
  │   │   └─ main/
  │   │      └─ java/com/gasstation/
  │   │         ├─ controller/    # REST Endpoints
  │   │         ├─ service/       # Business Logic Computation
  │   │         ├─ model/         # DB Entities
  │   │         ├─ dto/           # Data Transfer Objects
  │   │         ├─ exception/     # Guards & Errors
  │   │         └─ repository/    # JPA SQL Interfaces
  │   ├─ pom.xml                  # Maven Dependencies
  │   └─ schema.sql               # PostgreSQL Definitions
  └─ gas-station-frontend/        # React User Interface
      ├─ src/
      │   ├─ api/                 # Axios Integrations
      │   ├─ components/          # Reusable JSX components
      │   ├─ pages/               # Main Application Routes
      │   └─ styles/              # Glassmorphism Design System
      └─ package.json             # NPM Dependencies
```
