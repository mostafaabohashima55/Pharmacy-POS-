# Pharmacy POS Management System

A full-stack **Pharmacy Point of Sale (POS)** web application built with ASP.NET Core MVC. It supports inventory management, supplier purchasing, sales checkout, order tracking, and admin reporting through a modern responsive UI with light/dark mode.

---

## Features

- Real-time **POS checkout** with cart, stock validation, and automatic inventory deduction
- **Product & category** management with images, stock, expiry date, and buy price
- **Supplier & purchase** workflow with automatic stock replenishment
- **Order history** with detailed line items
- **Dashboard** with daily sales stats, low-stock alerts, recent orders, and revenue chart
- **Role-based access** — Admin and Cashier
- **REST APIs** for cart, products, orders, purchases, suppliers, and reports
- **Dark mode** with persisted user preference
- Cookie-based authentication with secure session handling

---

## Technologies Used

| Layer | Stack |
|-------|--------|
| Backend | ASP.NET Core 9.0 MVC, C# |
| Database | SQL Server, Entity Framework Core 9 |
| Frontend | HTML5, CSS3, JavaScript, Bootstrap 5, Bootstrap Icons |
| Charts | Chart.js |
| Auth | Cookie Authentication |

---

## System Modules

### Dashboard
Sales overview, product count, low-stock alerts, recent orders table, and 7-day revenue chart.

### Products
Browse, search, and manage pharmacy products. Admins can add, edit, and delete items with stock and expiry tracking.

### Categories
Organize products into categories. Full CRUD available to Admin users.

### Suppliers
Manage supplier contacts (name, phone, address). Admin only.

### Purchases
Record stock purchases from suppliers. Purchase history with detail view; stock increases automatically on creation. Admin only.

### Orders
View completed sales orders and order line details (product, quantity, price, subtotal).

### POS / Cart
Main cashier screen — product search, category filter, cart panel, quantity controls, and checkout. Stock is validated before sale.

### Authentication
Register, login, logout. Users assigned **Admin** or **Cashier** role. Admins access suppliers, purchases, and product/category management.

---

## Database Overview

SQL Server database (`PharmacyDb`) with relational tables:

| Table | Purpose |
|-------|---------|
| `Users` | Accounts with role (Admin / Cashier) |
| `Products` | Inventory items (price, stock, expiry, buy price) |
| `Categories` | Product grouping |
| `CartItems` | Active POS cart lines |
| `Orders` / `OrderDetails` | Completed sales |
| `Suppliers` | Vendor records |
| `Purchases` / `PurchaseDetails` | Stock-in transactions |

Foreign keys enforce referential integrity. Stock updates automatically on checkout and purchase.

---

## Installation & Setup

### Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download)
- [SQL Server](https://www.microsoft.com/sql-server) (Express or higher)
- [EF Core CLI tools](https://learn.microsoft.com/en-us/ef/core/cli/dotnet) (optional, for migrations)

### Steps

1. **Clone or download** the repository.

2. **Configure the connection string** in `Pharmacy/appsettings.json`:

   ```json
   "DefaultConnection": "Server=.\\SQLEXPRESS;Database=PharmacyDb;Trusted_Connection=True;TrustServerCertificate=True;"
   ```

   Adjust `Server` to match your SQL Server instance.

3. **Apply database migrations** from the `Pharmacy` project folder:

   ```bash
   cd Pharmacy
   dotnet ef database update
   ```

4. **Restore and build**:

   ```bash
   dotnet restore
   dotnet build
   ```

---

## Run Instructions

From the solution root or `Pharmacy` folder:

```bash
cd Pharmacy
dotnet run
```

Open in browser:

- **HTTPS:** `https://localhost:7178`
- **HTTP:** `http://localhost:5044`

Default route redirects to **Dashboard** after login (`/Account/Login`).

---

## Default Admin / User Account

**No seed data is included.** Create an account via **Register** (`/Account/Register`). New users default to **Cashier**.

To promote a user to Admin, run in SQL Server:

```sql
UPDATE Users SET Role = 'Admin' WHERE Email = 'your@email.com';
```

Log out and log back in for the role claim to refresh.

---

## Project Structure

```
Pharmacy Mangment System/
├── Pharmacy.sln
└── Pharmacy/
    ├── Controllers/          # MVC + API controllers
    │   └── Api/              # REST endpoints (cart, products, orders, etc.)
    ├── Data/                 # PharmacyContext (EF Core)
    ├── Models/               # Entities, DTOs, enums, view models
    ├── Services/             # Cart, order, purchase, report business logic
    ├── Views/                # Razor views (Dashboard, POS, Products, …)
    ├── wwwroot/
    │   ├── css/              # pharmacy-pos.css (theme + layout)
    │   ├── js/               # api.js, pos.js, dashboard.js, theme.js, …
    │   └── images/
    ├── Migrations/           # EF Core migrations
    ├── Program.cs
    └── appsettings.json
```

---

## Screenshots

| Screen | Preview |
|--------|---------|
| Dashboard | _Add screenshot: `docs/screenshots/dashboard.png`_ |
| POS | _Add screenshot: `docs/screenshots/pos.png`_ |
| Products | _Add screenshot: `docs/screenshots/products.png`_ |
| Purchases | _Add screenshot: `docs/screenshots/purchases.png`_ |
| Dark Mode | _Add screenshot: `docs/screenshots/dark-mode.png`_ |

---

## Future Improvements

- Receipt printing and PDF export for orders
- Barcode scanning support at POS
- Email/SMS low-stock notifications
- Multi-branch pharmacy support
- Password hashing and refresh-token auth
- Advanced reports (profit margins, expiry alerts, export to Excel)
- Customer/prescription management module

---

## Author

**Pharmacy POS Project** — ASP.NET Core MVC portfolio / demo application.

For questions or contributions, open an issue or submit a pull request in your repository.
