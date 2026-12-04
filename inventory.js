/* ==========================================
   1. ОТРИМУЄМО HTML-ЕЛЕМЕНТИ
========================================== */

// Кнопка завантаження товарів
const loadBtn = document.querySelector("#loadProductsBtn");

// Список товарів
const productList = document.querySelector("#inventoryList");

// Форма додавання товару
const addProductForm = document.querySelector("#addProductForm");

// Поля форми
const productName = document.querySelector("#productName");
const productPrice = document.querySelector("#productPrice");
const productStock = document.querySelector("#productStock");

// Повідомлення про успіх або помилки
const message = document.querySelector("#message");

// Пошук товарів
const searchInput = document.querySelector("#searchInput");

// Повідомлення під час завантаження
const loadingMessage = document.querySelector("#loadingMessage");

// Фільтр категорій
const categoryFilter = document.querySelector("#categoryFilter");

// Елементи статистики
const loadStatsBtn = document.querySelector("#loadStatsBtn");
const totalProducts = document.querySelector("#totalProducts");
const totalStock = document.querySelector("#totalStock");
const totalValue = document.querySelector("#totalValue");

/* ==========================================
   2. НАЛАШТУВАННЯ ТА ЗМІННІ
========================================== */

// Базова адреса Express API
const BASE_URL = "http://localhost:4001";

// Адреси API для товарів і статистики
const API_URL = `${BASE_URL}/products`;
const STATS_URL = `${BASE_URL}/stats`;

// Масив товарів, отриманих із PostgreSQL
let products = [];

/* ==========================================
   3. ВІДОБРАЖЕННЯ ТОВАРІВ — RENDER
========================================== */

// Функція отримує масив товарів і показує їх у HTML
function renderProducts(items) {
  // Видаляємо старий список
  productList.innerHTML = "";

  // Якщо товари не знайдені
  if (items.length === 0) {
    const emptyLi = document.createElement("li");

    if (products.length === 0) {
      emptyLi.textContent = "No products available. Add your first product!";
    } else {
      emptyLi.textContent = "No matching products found.";
    }

    productList.append(emptyLi);
    return;
  }

  // Проходимо по кожному товару
  items.forEach((product) => {
    // Створюємо елемент списку
    const newLi = document.createElement("li");

    // Показуємо дані товару
    newLi.textContent = `${product.name} — $${product.price} — Stock: ${product.stock} `;

    // ===== DELETE BUTTON =====

    const deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";

    // Передаємо ID товару у функцію видалення
    deleteBtn.addEventListener("click", () => {
      deleteProduct(product.id);
    });

    // ===== EDIT STOCK BUTTON =====

    const editBtn = document.createElement("button");

    editBtn.textContent = "Edit Stock";

    // Передаємо ID та поточну кількість
    editBtn.addEventListener("click", () => {
      updateProductStock(product.id, product.stock);
    });

    // Додаємо кнопки
    newLi.append(deleteBtn, editBtn);

    // Додаємо товар до HTML
    productList.append(newLi);
  });
}

/* ==========================================
   4. ПОШУК ТА ФІЛЬТРАЦІЯ
========================================== */

// Функція фільтрує товари за назвою та категорією
function applyFilters() {
  // Текст із поля пошуку
  const searchText = searchInput.value.trim().toLowerCase();

  // Вибрана категорія
  const selectedCategory = categoryFilter.value;

  // Фільтруємо масив
  const filteredProducts = products.filter((product) => {
    // Перевірка назви
    const matchesSearch = product.name.toLowerCase().includes(searchText);

    // Перевірка категорії
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    // Повертаємо тільки товари,
    // які відповідають обом умовам
    return matchesSearch && matchesCategory;
  });

  // Показуємо результат
  renderProducts(filteredProducts);
}

/* ==========================================
   5. GET — ЗАВАНТАЖЕННЯ ТОВАРІВ
========================================== */

async function loadProducts() {
  // Показуємо повідомлення Loading...
  loadingMessage.hidden = false;

  try {
    // GET-запит до Express
    const response = await fetch(API_URL);

    // Перевірка відповіді
    if (!response.ok) {
      throw new Error("Failed to load products!");
    }

    // Перетворюємо JSON на JavaScript-масив
    const data = await response.json();

    // Зберігаємо отримані товари
    products = data;

    // Оновлюємо список із поточними фільтрами
    applyFilters();
  } catch (error) {
    console.error(error);

    message.textContent =
      "Unable to load products. Check the server connection.";
  } finally {
    loadingMessage.hidden = true;
  }
}

/* ==========================================
   6. GET — СТАТИСТИКА INVENTORY MANAGER
========================================== */

async function loadStats() {
  try {
    // GET-запит до нового API /stats
    const response = await fetch(STATS_URL);

    // Перевіряємо статус відповіді
    if (!response.ok) {
      throw new Error("Failed to load statistics!");
    }

    // Отримуємо JavaScript-об'єкт із JSON
    const data = await response.json();

    // Кількість товарних позицій
    totalProducts.textContent = data.total_products;

    // Загальна кількість одиниць на складі
    totalStock.textContent = data.total_stock ?? 0;

    // Загальна вартість запасів
    // PostgreSQL NUMERIC може приходити як string
    totalValue.textContent = Number(data.total_value).toFixed(2);
  } catch (error) {
    console.error(error);

    message.textContent = "Failed to load statistics!";
  }
}

/* ==========================================
   7. POST — ДОДАВАННЯ ТОВАРУ
========================================== */

async function addProduct(event) {
  // Забороняємо перезавантаження сторінки
  event.preventDefault();

  // Створюємо об'єкт нового товару
  const newProduct = {
    name: productName.value.trim(),
    price: Number(productPrice.value),
    stock: Number(productStock.value),
  };

  // Перевірка назви товару
  if (newProduct.name === "") {
    message.textContent = "Product name cannot be empty!";
    return;
  }

  // Перевірка ціни
  if (!Number.isFinite(newProduct.price) || newProduct.price <= 0) {
    message.textContent = "Price must be greater than 0!";
    return;
  }

  // Перевірка кількості
  if (!Number.isInteger(newProduct.stock) || newProduct.stock < 0) {
    message.textContent = "Stock must be a non-negative integer!";
    return;
  }

  try {
    // Надсилаємо POST-запит
    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      // Перетворюємо об'єкт на JSON
      body: JSON.stringify(newProduct),
    });

    // Читаємо відповідь сервера
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to add product!");
    }

    message.textContent = "Product added successfully!";

    // Очищаємо форму
    addProductForm.reset();

    // Оновлюємо список товарів
    await loadProducts();

    // Оновлюємо статистику
    await loadStats();
  } catch (error) {
    console.error(error);

    message.textContent = error.message;
  }
}

/* ==========================================
   8. DELETE — ВИДАЛЕННЯ ТОВАРУ
========================================== */

async function deleteProduct(id) {
  // Питаємо підтвердження
  const confirmed = confirm("Are you sure you want to delete this product?");

  if (!confirmed) {
    return;
  }

  try {
    // DELETE-запит для конкретного ID
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete product!");
    }

    message.textContent = "Product deleted successfully!";

    // Оновлюємо товари
    await loadProducts();

    // Оновлюємо статистику
    await loadStats();
  } catch (error) {
    console.error(error);

    message.textContent = error.message;
  }
}

/* ==========================================
   9. PATCH — ЗМІНА КІЛЬКОСТІ ТОВАРУ
========================================== */

async function updateProductStock(id, currentStock) {
  // Запитуємо нову кількість
  const input = prompt("Enter new stock:", currentStock);

  // Якщо натиснули Cancel
  if (input === null) {
    return;
  }

  // Перевірка порожнього значення
  if (input.trim() === "") {
    message.textContent = "Stock cannot be empty!";
    return;
  }

  // Перетворюємо текст на число
  const stock = Number(input);

  // Перевірка кількості
  if (!Number.isInteger(stock) || stock < 0) {
    message.textContent = "Stock must be a non-negative integer!";

    return;
  }

  try {
    // PATCH-запит до Express
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({ stock }),
    });

    // Читаємо відповідь
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to update stock!");
    }

    message.textContent = "Stock updated successfully!";

    // Оновлюємо товари
    await loadProducts();

    // Оновлюємо статистику
    await loadStats();
  } catch (error) {
    console.error(error);

    message.textContent = error.message;
  }
}

/* ==========================================
   10. ОБРОБНИКИ ПОДІЙ
========================================== */

// Натискання Load Products
loadBtn.addEventListener("click", loadProducts);

// Натискання Load Statistics
loadStatsBtn.addEventListener("click", loadStats);

// Надсилання форми Add Product
addProductForm.addEventListener("submit", addProduct);

// Пошук під час введення тексту
searchInput.addEventListener("input", applyFilters);

// Фільтрація під час вибору категорії
categoryFilter.addEventListener("change", applyFilters);
