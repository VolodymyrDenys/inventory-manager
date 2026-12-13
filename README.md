# Inventory Manager

A full-stack web application for managing products, tracking inventory, and viewing stock statistics.

Built with JavaScript, Node.js, Express, and PostgreSQL.

## Screenshots

### Light Mode

![Inventory Manager Dashboard](screenshots/dashboard.png)

### Dark Mode

![Inventory Manager Dark Mode](screenshots/dark-mode.png)

## Features

- Create, view, update, and delete products
- Search products by name
- Filter products by category
- Update product stock quantities
- View inventory statistics
- Switch between light and dark themes
- Save the selected theme using localStorage
- Responsive design for desktop and mobile devices
- Validate product information
- Handle API errors and loading states

## Tech Stack

**Frontend**

- HTML5
- CSS3
- Vanilla JavaScript
- Fetch API
- localStorage

**Backend**

- Node.js
- Express.js
- REST API

**Database**

- PostgreSQL
- SQL

**Tools**

- Git and GitHub
- npm
- VS Code
- DBeaver

## Project Structure

```text
inventory-manager/
├── .gitignore
├── .env.example
├── README.md
├── schema.sql
├── package.json
├── package-lock.json
├── db.js
├── express-server.js
├── inventory.html
├── inventory.js
├── style.css
└── screenshots/
    ├── dashboard.png
    └── dark-mode.png
```

## API Endpoints

| Method | Endpoint      | Description                   |
| ------ | ------------- | ----------------------------- |
| GET    | /products     | Retrieve all products         |
| POST   | /products     | Create a new product          |
| PATCH  | /products/:id | Update product stock          |
| DELETE | /products/:id | Delete a product              |
| GET    | /stats        | Retrieve inventory statistics |

## Getting Started

### Prerequisites

- Node.js (version 18 or newer)
- PostgreSQL
- npm
- VS Code Live Server extension or another local HTTP server

### Installation

1. Clone the repository:

```bash
git clone https://github.com/VolodymyrDenys/inventory-manager.git
cd inventory-manager
```

2. Install dependencies:

```bash
npm install
```

3. Create a PostgreSQL database.

4. Run the SQL script in `schema.sql` using DBeaver or another PostgreSQL client.

5. Create a `.env` file based on `.env.example`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=your_database_name
```

Replace the example values with your own PostgreSQL configuration.

6. Start the backend:

```bash
npm start
```

The API will run at:

http://localhost:4001

7. Open `inventory.html` using VS Code Live Server.

The frontend is configured to use:

http://127.0.0.1:5500

## How It Works

The frontend communicates with the Express backend using HTTP requests and the Fetch API.

The backend processes requests, validates input data, and executes SQL queries against PostgreSQL.

Product information and inventory statistics are returned as JSON and displayed on the frontend.

## Inventory Statistics

The application calculates:

- Total number of product records
- Total quantity of products in stock
- Total inventory value

The statistics are calculated using SQL aggregate functions such as COUNT and SUM.

## Theme Support

The application supports light and dark themes.

Light mode is enabled by default. Users can switch themes using the toggle button next to the application title.

The selected theme is saved in the browser's localStorage and restored when the page is reloaded.

Theme colors are managed with CSS custom properties for consistent styling across the application.

## Future Improvements

- More advanced product management
- Automated testing
- Additional dashboard features

## Author

Volodymyr Denys

GitHub: https://github.com/VolodymyrDenys
