import express from "express";
import { pool } from "./db.js";
import cors from "cors";

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: "http://127.0.0.1:5500",
  }),
);

// GET — отримати всі товари з PostgreSQL
app.get("/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id");

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

// POST — додати новий товар до PostgreSQL
app.post("/products", async (req, res) => {
  try {
    const { name, price, stock } = req.body ?? {};

    // Перевірка назви
    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({
        error: "Invalid product name",
      });
    }

    // Перевірка ціни
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        error: "Invalid product price",
      });
    }

    // Перевірка кількості
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        error: "Invalid product stock",
      });
    }

    // Додавання товару до PostgreSQL
    const result = await pool.query(
      `INSERT INTO products (name, price, stock)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name.trim(), price, stock],
    );

    // Повертаємо створений товар
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Database error",
    });
  }
});

app.patch("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { stock } = req.body ?? {};

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ error: "Invalid stock" });
    }

    const result = await pool.query(
      `UPDATE products
       SET stock = $1
       WHERE id = $2
       RETURNING *`,
      [stock, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

app.delete("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const result = await pool.query(
      `DELETE FROM products
       WHERE id = $1
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product deleted successfully",
      product: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

// GET — статистика Inventory Manager
app.get("/stats", async (req, res) => {
  try {
    // Виконуємо SQL-запит до PostgreSQL
    const result = await pool.query(`
      SELECT
        COUNT(*) AS total_products,
        SUM(stock) AS total_stock,
        COALESCE(SUM(price * stock), 0) AS total_value
      FROM products
    `);

    // Повертаємо перший рядок результату як JSON
    res.json(result.rows[0]);
  } catch (error) {
    // Виводимо помилку в термінал
    console.error(error);

    // Повертаємо HTTP 500, якщо виникла помилка
    res.status(500).json({
      error: "Failed to load statistics",
    });
  }
});

// Запуск Express-сервера
app.listen(4001, () => {
  console.log("Express server running on http://localhost:4001");
});
