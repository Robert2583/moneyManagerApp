# MoneyManager App

A full-stack personal finance management web application built as a Final Year Project (FYP). It allows users to track income and expenses, manage custom categories, visualize spending patterns through charts, and export financial reports.

---

## Features

- **User Authentication** — Register, login, and secure JWT-based session management
- **Income & Expense Tracking** — Add, view, and delete income and expense transactions
- **Custom Categories** — Create and manage categories with emoji icons for both income and expenses
- **Dashboard Analytics** — Visual overview of finances with pie charts and line charts
- **Transaction Filtering** — Filter transactions by date range and category
- **Excel Export** — Download income/expense records as `.xlsx` files
- **Email Reports** — Email Excel reports directly from the app
- **Profile Management** — Update profile details and upload a profile photo (via Cloudinary)
- **Password Reset** — Forgot-password flow with email-based reset link
- **Contact Form** — Built-in contact us page
- **Responsive UI** — Clean, mobile-friendly design with Tailwind CSS

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Java 21 | Programming language |
| Spring Boot 3.5.3 | REST API framework |
| Spring Security | Authentication & authorization |
| JWT (jjwt 0.11.5) | Stateless token-based auth |
| Spring Data JPA / Hibernate | ORM & database access |
| MySQL | Development database |
| PostgreSQL | Production database |
| Apache POI | Excel file generation |
| Spring Mail + Brevo SMTP | Email delivery |
| Lombok | Boilerplate reduction |
| Docker | Containerization |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI library |
| Vite 6 | Build tool & dev server |
| Tailwind CSS v4 | Styling |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| Recharts | Charts & data visualization |
| Cloudinary | Profile image uploads |
| react-hot-toast | Notifications |
| lucide-react | Icons |
| emoji-picker-react | Category emoji selector |
| Moment.js | Date formatting |

---

## Project Structure

```
MoneyManager App/
├── moneymanager/                          # Spring Boot Backend
│   ├── src/main/java/.../
│   │   ├── config/                        # Security configuration
│   │   ├── controller/                    # REST controllers
│   │   ├── dto/                           # Data Transfer Objects
│   │   ├── entity/                        # JPA entities
│   │   ├── repository/                    # Spring Data repositories
│   │   ├── security/                      # JWT filter
│   │   ├── service/                       # Business logic
│   │   └── util/                          # JWT utilities
│   ├── src/main/resources/
│   │   ├── application.properties         # Local config (not committed)
│   │   └── application-prod.properties    # Production config template
│   ├── Dockerfile
│   └── pom.xml
│
└── moneymanagerwebapp 2/                  # React Frontend
    ├── src/
    │   ├── components/                    # Reusable UI components
    │   ├── pages/                         # Route-level page components
    │   ├── context/                       # Global app state (AppContext)
    │   ├── hooks/                         # Custom React hooks
    │   ├── util/                          # Axios config, API endpoints, helpers
    │   └── assets/                        # Images and static assets
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Getting Started

### Prerequisites
- Java 21+
- Maven 3.8+
- Node.js 18+
- MySQL (for local development)

### Backend Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Robert2583/moneyManagerApp.git
   cd moneyManagerApp/moneymanager
   ```

2. Create the database:
   ```sql
   CREATE DATABASE moneymanagerDB;
   ```

3. Create `src/main/resources/application.properties` (this file is not committed):
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/moneymanagerDB
   spring.datasource.username=YOUR_DB_USERNAME
   spring.datasource.password=YOUR_DB_PASSWORD

   server.servlet.context-path=/api/v1.0

   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true

   spring.mail.host=YOUR_SMTP_HOST
   spring.mail.port=587
   spring.mail.username=YOUR_SMTP_USERNAME
   spring.mail.password=YOUR_SMTP_PASSWORD
   spring.mail.properties.mail.smtp.auth=true
   spring.mail.properties.mail.smtp.starttls.enable=true

   jwt.secret=YOUR_JWT_SECRET

   money.manager.frontend.url=http://localhost:5173
   ```

4. Run the backend:
   ```bash
   ./mvnw spring-boot:run
   ```
   The API will be available at `http://localhost:8080/api/v1.0`.

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd "../moneymanagerwebapp 2"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`.

---

## Docker (Backend)

```bash
cd moneymanager
./mvnw package -DskipTests
docker build -t moneymanager .
docker run -p 9090:9090 moneymanager
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1.0/register` | Public | Register a new user |
| POST | `/api/v1.0/login` | Public | Login and receive JWT |
| GET | `/api/v1.0/profile` | Required | Get user profile |
| PUT | `/api/v1.0/profile` | Required | Update profile |
| GET | `/api/v1.0/categories` | Required | Get all categories |
| POST | `/api/v1.0/categories` | Required | Create a category |
| GET | `/api/v1.0/incomes` | Required | Get all incomes |
| POST | `/api/v1.0/incomes` | Required | Add an income |
| DELETE | `/api/v1.0/incomes/{id}` | Required | Delete an income |
| GET | `/api/v1.0/expenses` | Required | Get all expenses |
| POST | `/api/v1.0/expenses` | Required | Add an expense |
| DELETE | `/api/v1.0/expenses/{id}` | Required | Delete an expense |
| GET | `/api/v1.0/dashboard` | Required | Get dashboard data |
| GET | `/api/v1.0/filter` | Required | Filter transactions |
| GET | `/api/v1.0/excel/download/income` | Required | Download income as Excel |
| GET | `/api/v1.0/excel/download/expense` | Required | Download expense as Excel |
| POST | `/api/v1.0/email/income-excel` | Required | Email income report |
| POST | `/api/v1.0/email/expense-excel` | Required | Email expense report |
| POST | `/api/v1.0/contact` | Public | Submit contact form |
| POST | `/api/v1.0/password/forgot` | Public | Request password reset |
| POST | `/api/v1.0/password/reset` | Public | Reset password |

---

## License

This project was developed as a Final Year Project (FYP) for academic purposes.
