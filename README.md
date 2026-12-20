# TrainersHelp - Personal Trainer & Client Progress Management Platform

A commercial-grade full-stack web application designed for personal trainers and their clients, built with a dark modern fitness aesthetic inspired by the Gym Mobile App UI Kit (deep charcoal backgrounds, neon lime `#CCFF00` highlights, rounded cards, and responsive sidebar/bottom navigation).

---

## 🚀 Key Features

### 🏋️‍♂️ Trainer Portal
- **Trainer Command Center**: Overview statistics (*Active Clients*, *Clients Needing Attention <60%*, *Average Consistency*).
- **Individual 7-Day Mini Sparkline Graphs**: Every client card features an individual mini activity line graph showing their adherence over the past 7 days.
- **Client Management & Search**: Real-time athlete directory with status indicators and search filters.
- **Client Invitation System**: Generates unique, expiring invitation links (`/register?invite=INV-...`) with 1-click clipboard copy.
- **Client Details Page**: Detailed adherence trends, task completion logs, and full client profile.
- **Task & Habit Allocation Engine**: Assign tasks with categories (*Workout*, *Water*, *Steps*, *Sleep*, *Nutrition*, *Habit*), frequencies (*Daily* vs *Specific Days*), and day-of-week adherence.
- **Professional Profile & Session Fees**: Manage coaching credentials, specializations, and flexible session pricing (e.g. ₹500/session, ₹5,000/month).

### 🏃‍♂️ Client Portal
- **Athlete Home Dashboard**:
  - Welcome greeting with avatar.
  - **Weekly Progress Ring**: Animated radial gauge displaying weekly consistency and completed task ratio (e.g. `75% - 6/8`).
  - **Quick Stat Chips**: Calories consumed/target (`1,850 / 2,400 kcal`) and Active Time (`4h 30m`).
  - **Featured Today's Focus Card**: Workout focus pill, duration, and exercise count.
  - **Today's Action Checklist**: Dynamic tasks due today, counter (e.g. `2 / 5 Completed`), and 1-click completion checkmarks.
- **Dedicated Progress Page**:
  - Toggle between *Past 7 Days* and *Past 30 Days*.
  - Interactive Recharts area chart with custom dark tooltips.
  - Detailed daily adherence history log (completed vs missed tasks per date).
- **Diet & Nutrition Hub**:
  - Calorie energy budget gauge and 3 macronutrient cards:
    - **Protein**: Consumed vs Target (`120g / 180g` - Green/Lime).
    - **Carbohydrates**: Consumed vs Target (`180g / 270g` - Orange).
    - **Healthy Fats**: Consumed vs Target (`60g / 75g` - Purple).
  - Modal to fine-tune daily nutritional targets.
  - **Recipe Discovery Library**: High-protein performance recipes with prep time, calorie tags, interactive ingredients checklist, and step-by-step instructions.
- **Athlete Profile**:
  - Edit personal details and view assigned coach profile.

---

## 📐 Mathematical Consistency Formula

Adherence percentages are calculated strictly from actual task completion logs against assigned schedules:

$$\text{Consistency \%} = \left(\frac{\text{Completed assigned tasks due in period}}{\text{Total tasks due in period}}\right) \times 100$$

- Days with no assigned tasks (e.g. scheduled rest days) do not penalize the athlete.
- Future tasks are excluded from the denominator.
- Database enforces `UNIQUE(task_id, completion_date)` to prevent duplicate completion logs.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS (custom dark obsidian `#0B0E14` & neon lime `#CCFF00` theme)
- **Icons**: Lucide React
- **Charts**: Recharts
- **HTTP Client**: Axios with JWT Bearer request/response interceptors
- **Routing**: React Router v7 with role-based Route Guards

### Backend
- **Framework**: Java 21 LTS & Spring Boot 3.3.5
- **Security**: Spring Security 6 with stateless JWT (JJWT 0.12.x) & BCrypt password hashing
- **Persistence**: Spring Data JPA & Hibernate
- **Database**: MySQL 8.0 (with automatic zero-config H2 MySQL-dialect dev profile)
- **Validation**: Jakarta Bean Validation

---

## 🔑 Demo Seed Accounts

When running in `dev` mode with an empty database, the platform automatically seeds starter accounts (`SEED_DEMO_DATA=true`, `RESET_DEMO_DATA=false`):

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Trainer** | `trainer@fitness.com` | `password123` | Coach James Carter (8 yrs exp, CSCS, ACE Master Trainer) |
| **Client** | `client@fitness.com` | `password123` | Athlete Alex Morgan (Connected to Coach James, 5 daily habits) |

*Quick login buttons are available directly on the login screen for 1-click demo access. Newly registered accounts are preserved across restarts.*

---

## 🔒 Security & Production Readiness

- **Stateless JWT & Account Status Validation**: Requires a 256-bit Base64 `JWT_SECRET` in `mysql` / `prod` profiles (no fallback secret in production) and rejects deactivated accounts.
- **Auth Rate Limiting**: Sliding-window rate limit on `/api/auth/login` and `/api/auth/register` (`429 Too Many Requests`).
- **Role-Based Access Control & IDOR Checks**: Strict `@PreAuthorize` checks plus trainer-client relationship verification on tasks, meal logs, and nutrition plans.
- **Hardened File Uploads**: Authentication required for `POST /api/upload/image`, 5MB limit, ImageIO / WebP signature verification, strict filename regex, and path-traversal protection on `/api/uploads/**`.
- **Configurable CORS & Security Headers**: Externalized origins (`CORS_ALLOWED_ORIGINS`), `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, and sanitized error responses.

---

## ⚡ How to Run

### Quick Start (Windows)
Double-click `start-all.bat` to launch both backend (`http://127.0.0.1:8085`) and frontend (`http://localhost:5173`).

Or run individually:
1. **Backend**: Run `start-backend.bat` or run:
   ```cmd
   cd backend
   mvn spring-boot:run
   ```
   *Runs on `http://127.0.0.1:8085` (override with `SERVER_PORT` or `PORT`)*

2. **Frontend**: Run `start-frontend.bat` or run:
   ```cmd
   cd frontend
   npm run dev
   ```
   *Runs on `http://localhost:5173` (proxies `/api` to `http://127.0.0.1:8085`)*

### Production Deployment (Docker Compose)
1. Copy `.env.example` to `.env` and fill in `JWT_SECRET`, database passwords, and `CORS_ALLOWED_ORIGINS`.
2. Build and start MySQL, Spring Boot (`prod` profile), and Nginx:
   ```bash
   docker compose up -d --build
   ```
