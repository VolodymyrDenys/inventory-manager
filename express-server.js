import express from "express";
import cors from "cors";
import { pool } from "./db.js";

const app = express();
const PORT = Number(process.env.PORT) || 4001;

app.use(express.json());

app.use(
  cors({
    origin: "http://127.0.0.1:5500",
  }),
);

// Retrieve all products
app.get("/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id");

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to fetch products:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// Create a new product
app.post("/products", async (req, res) => {
  try {
    const { name, price, stock } = req.body ?? {};

    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({
        error: "Invalid product name",
      });
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        error: "Invalid product price",
      });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        error: "Invalid product stock",
      });
    }

    const result = await pool.query(
      `INSERT INTO products (name, price, stock)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name.trim(), price, stock],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to create product:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// Update product stock
app.patch("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { stock } = req.body ?? {};

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid product ID",
      });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        error: "Invalid stock",
      });
    }

    const result = await pool.query(
      `UPDATE products
       SET stock = $1
       WHERE id = $2
       RETURNING *`,
      [stock, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Product not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update product:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// Delete a product
app.delete("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid product ID",
      });
    }

    const result = await pool.query(
      `DELETE FROM products
       WHERE id = $1
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Product not found",
      });
    }

    res.json({
      message: "Product deleted successfully",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to delete product:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// Retrieve inventory statistics
app.get("/stats", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) AS total_products,
        COALESCE(SUM(stock), 0) AS total_stock,
        COALESCE(SUM(price * stock), 0) AS total_value
      FROM products
    `);

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to fetch statistics:", error);
    res.status(500).json({
      error: "Failed to load statistics",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});
