const BASE_URL = "http://localhost:4001";
const API_URL = `${BASE_URL}/products`;
const STATS_URL = `${BASE_URL}/stats`;

const loadBtn = document.querySelector("#loadProductsBtn");
const productList = document.querySelector("#inventoryList");
const addProductForm = document.querySelector("#addProductForm");

const productName = document.querySelector("#productName");
const productPrice = document.querySelector("#productPrice");
const productStock = document.querySelector("#productStock");

const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const loadingMessage = document.querySelector("#loadingMessage");
const message = document.querySelector("#message");

const loadStatsBtn = document.querySelector("#loadStatsBtn");
const totalProducts = document.querySelector("#totalProducts");
const totalStock = document.querySelector("#totalStock");
const totalValue = document.querySelector("#totalValue");

const themeToggle = document.querySelector("#themeToggle");

let products = [];

// Theme management
function applyTheme(theme) {
  const isDark = theme === "dark";

  document.documentElement.dataset.theme = isDark ? "dark" : "light";

  themeToggle.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode",
  );
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

function initializeTheme() {
  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem("inventoryTheme") || "light";
  } catch (error) {
    console.warn("Theme preference could not be loaded:", error);
  }

  applyTheme(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.dataset.theme;
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  applyTheme(newTheme);

  try {
    localStorage.setItem("inventoryTheme", newTheme);
  } catch (error) {
    console.warn("Theme preference could not be saved:", error);
  }
}

// Display application feedback
function showMessage(text) {
  message.textContent = text;
}

// Render products and their action buttons
function renderProducts(items) {
  productList.innerHTML = "";

  if (items.length === 0) {
    const emptyItem = document.createElement("li");

    emptyItem.textContent =
      products.length === 0
        ? "No products available. Add your first product!"
        : "No matching products found.";

    productList.append(emptyItem);
    return;
  }

  items.forEach((product) => {
    const listItem = document.createElement("li");

    const productInfo = document.createElement("span");
    productInfo.textContent =
      `${product.name} — $${Number(product.price).toFixed(2)} ` +
      `— Stock: ${product.stock} `;

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "Edit Stock";

    editBtn.addEventListener("click", () => {
      updateProductStock(product.id, product.stock);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", () => {
      deleteProduct(product.id);
    });

    listItem.append(productInfo, editBtn, deleteBtn);
    productList.append(listItem);
  });
}

// Apply search and category filters
function applyFilters() {
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  renderProducts(filteredProducts);
}

// Fetch products from the API
async function loadProducts() {
  loadingMessage.hidden = false;
  loadBtn.disabled = true;

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to load products.");
    }

    products = await response.json();
    applyFilters();

    return true;
  } catch (error) {
    console.error("Error loading products:", error);

    // Clear stale data if the request fails.
    products = [];
    productList.innerHTML = "";

    showMessage("Unable to load products. Check the server connection.");

    return false;
  } finally {
    loadingMessage.hidden = true;
    loadBtn.disabled = false;
  }
}

// Fetch inventory statistics
async function loadStats() {
  try {
    const response = await fetch(STATS_URL);

    if (!response.ok) {
      throw new Error("Failed to load statistics.");
    }

    const data = await response.json();

    totalProducts.textContent = data.total_products;
    totalStock.textContent = data.total_stock ?? 0;
    totalValue.textContent = Number(data.total_value).toFixed(2);

    return true;
  } catch (error) {
    console.error("Error loading statistics:", error);

    totalProducts.textContent = "—";
    totalStock.textContent = "—";
    totalValue.textContent = "—";

    showMessage("Unable to load inventory statistics.");

    return false;
  }
}

// Refresh products and statistics after database changes
async function refreshInventory() {
  const productsLoaded = await loadProducts();
  const statsLoaded = await loadStats();

  return productsLoaded && statsLoaded;
}

// Create a new product
async function addProduct(event) {
  event.preventDefault();

  const name = productName.value.trim();
  const price = Number(productPrice.value);
  const stock = Number(productStock.value);

  if (!name || name.length > 100) {
    showMessage("Product name must contain 1–100 characters.");
    return;
  }

  if (!Number.isFinite(price) || price <= 0) {
    showMessage("Price must be greater than 0.");
    return;
  }

  if (!Number.isInteger(stock) || stock < 0) {
    showMessage("Stock must be a non-negative integer.");
    return;
  }

  const newProduct = { name, price, stock };

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newProduct),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to add product.");
    }

    addProductForm.reset();

    const refreshed = await refreshInventory();

    if (refreshed) {
      showMessage("Product added successfully!");
    }
  } catch (error) {
    console.error("Error adding product:", error);
    showMessage(error.message);
  }
}

// Update stock for an existing product
async function updateProductStock(id, currentStock) {
  const input = prompt("Enter new stock:", currentStock);

  if (input === null) {
    return;
  }

  if (input.trim() === "") {
    showMessage("Stock cannot be empty.");
    return;
  }

  const stock = Number(input);

  if (!Number.isInteger(stock) || stock < 0) {
    showMessage("Stock must be a non-negative integer.");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ stock }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to update stock.");
    }

    const refreshed = await refreshInventory();

    if (refreshed) {
      showMessage("Stock updated successfully!");
    }
  } catch (error) {
    console.error("Error updating stock:", error);
    showMessage(error.message);
  }
}

// Delete a product after user confirmation
async function deleteProduct(id) {
  const confirmed = confirm("Are you sure you want to delete this product?");

  if (!confirmed) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to delete product.");
    }

    const refreshed = await refreshInventory();

    if (refreshed) {
      showMessage("Product deleted successfully!");
    }
  } catch (error) {
    console.error("Error deleting product:", error);
    showMessage(error.message);
  }
}

// Event listeners
themeToggle.addEventListener("click", toggleTheme);

loadBtn.addEventListener("click", async () => {
  const loaded = await loadProducts();

  if (loaded) {
    showMessage("");
  }
});

loadStatsBtn.addEventListener("click", async () => {
  const loaded = await loadStats();

  if (loaded) {
    showMessage("");
  }
});

addProductForm.addEventListener("submit", addProduct);
searchInput.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);

// Initialize application theme
initializeTheme();
