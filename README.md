# Evalusys — Student Comprehensive Evaluation & Conduct Credit Management System

A multi-role university evaluation web application built with **Laravel**, **Inertia.js**, **React**, **Tailwind CSS**, and **PostgreSQL**. Students submit bonus-point applications with supporting proof, Class Representatives and Advisors conduct two-tier reviews, scores and rankings calculate automatically, and Administrators manage organization data and scoring rules.

---

## Core Features

- **Role-Based Access Control (4 Roles):** Strict server-side authorization and class-level data isolation for **Student**, **Class Representative**, **Advisor / Instructor**, and **Administrator**.
- **Two-Tier Review Workflow:** `pending_first_tier` → Class Rep (`approve` / `return` / `reject`) → `pending_second_tier` → Advisor (`approve` / `return` / `reject`).
- **Return & Resubmit Loop:** Students can edit returned applications, upload updated proof files, and resubmit them for review.
- **Automated Score Calculation & Rankings:** Automatically computes `Final Score = Base Score + Approved Bonus − Deductions`, plus `class_rank` and `major_rank` inside `eval_summaries`.
- **Base Scores & Disciplinary Deductions:** Dedicated `/scores` console for Advisors and Admins with instant ranking recalculation.
- **Excel Report Export:** Export class ranking sheets and individual student evaluation reports as `.xlsx` files via **PhpSpreadsheet**.
- **Admin Management Console (`/admin`):** Create, edit, and safely delete majors, classes, evaluation categories (`eval_categories`), scoring rules, user accounts, and advisor-to-class assignments.

---

## Environment Requirements

- **PHP** >= 8.2 with extensions: `fileinfo`, `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `curl`, `zip`, `gd`
- **Composer** >= 2.x
- **Node.js** >= 18.x & **npm**
- **PostgreSQL** >= 14.x

---

## Setup Instructions

### 1. Clone the Repository & Install Dependencies
```bash
git clone https://github.com/jenirasekar/evalusys
cd evalusys
composer install
npm install
```

### 2. Configure Environment & Database
```bash
copy .env.example .env
php artisan key:generate
```

Create an empty PostgreSQL database (for example, `evalusys_db`), then update `.env`:
```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=evalusys_db
DB_USERNAME=postgres
DB_PASSWORD=your_password
```

### 3. Initialize the Database
Choose **either** option:

- **Option A — Using Laravel Migrations & Seeder (Recommended):**
  ```bash
  php artisan migrate:fresh --seed
  ```
- **Option B — Using the SQL Initialization Script:**
  ```bash
  psql -U postgres -d evalusys_db -f database/init.sql
  ```

### 4. Link Public Storage for Proof Attachments
```bash
php artisan storage:link
```

### 5. Run the Application
Open two terminals:
```bash
# Terminal 1 (Backend)
php artisan serve

# Terminal 2 (Frontend / Vite)
npm run dev
```
Open **`http://localhost:8000`** in your browser.

---

## Demo Test Accounts

All seeded accounts use the password **`password`** (Academic Term: `2026-2027-1`).

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@evalusys.test` | `password` | Global dashboard, `/admin` console, `/scores`, `/rankings` & exports |
| **Advisor / Instructor** | `advisor@evalusys.test` | `password` | Second-tier review, `/scores`, `/rankings` & exports for assigned classes |
| **Class Representative** | `rep@evalusys.test` | `password` | Own submissions + first-tier review queue for own class |
| **Student** | `student@evalusys.test` | `password` | Own submissions, return & resubmit, personal score breakdown & class rankings |

---

## Main Routes

| Route | Purpose | Allowed Roles |
| :--- | :--- | :--- |
| `/` | Evalusys landing page | Public |
| `/dashboard` | Score cards, bonus submission, and role-based review queues | All authenticated |
| `/admin` | Organization, users, advisor assignments, categories & scoring rules | `admin` |
| `/scores` | Enter/update base scores and record disciplinary deductions | `advisor`, `admin` |
| `/rankings` | Class/major rankings table and `.xlsx` export downloads | All (`export` & `recalculate`: `advisor`, `admin`) |

---

## Generating `database/init.sql` (Export)

To refresh the reproducible SQL snapshot after changing migrations or seed data:
```bash
pg_dump -U postgres -d evalusys_db --clean --if-exists > database/init.sql
```
