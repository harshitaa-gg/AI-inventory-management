/* =============================================================
   SMART SHOPKEEPER DASHBOARD — app.js
   
   HOW THIS FILE IS ORGANISED:
   1.  DATA LAYER        — read/write to localStorage
   2.  AUTH              — login, signup, logout
   3.  NAVIGATION        — switching sections
   4.  INVENTORY (CRUD)  — add, edit, delete products
   5.  SALES             — record a sale, update stock
   6.  DASHBOARD         — refresh stats and cards
   7.  INSIGHTS          — top sellers, revenue, forecast
   8.  ALERTS            — low stock & restocking alerts
   9.  UTILITIES         — toast, time, helpers
   10. INIT              — runs on page load
   ============================================================= */


/* ============================================================
   1. DATA LAYER  — All localStorage read/write lives here.
      This means if you later swap localStorage for a real
      database, you only need to change this section.
   ============================================================ */

// Keys for localStorage
const KEYS = {
  USERS: 'users',
  PRODUCTS: 'products',
  SALES: 'sales',
  CURRENT: 'current_user'
};

// Get data from localStorage
function getData(key) {

  let data = localStorage.getItem(key);

  if (data !== null) {
    return JSON.parse(data); // string → array/object
  } else {
    return [];
  }
}

// Save data to localStorage
function setData(key, arr) {

  localStorage.setItem(key, JSON.stringify(arr)); // array → string
}

// Get current logged-in user
function getCurrentUser() {

  let user = localStorage.getItem(KEYS.CURRENT);

  if (user !== null) {
    return JSON.parse(user);
  } else {
    return null;
  }
}

// Set current user
function setCurrentUser(user) {
  localStorage.setItem(KEYS.CURRENT, JSON.stringify(user));
}

// Logout
function clearCurrentUser() {
  localStorage.removeItem(KEYS.CURRENT);
}

// Simple ID generator using timestamp
function generateId() {   
  return Date.now();
}

/* ============================================================
   2. AUTH — Login, Signup, Logout
   ============================================================ */

// Switch between Login and Signup tabs
function switchTab(tab) {

  let loginForm  = document.getElementById('login-form');
  let signupForm = document.getElementById('signup-form');
  let btns       = document.querySelectorAll('.tab-btn');

  if (tab === 'login') {

    loginForm.style.display  = 'block';
    signupForm.style.display = 'none';

    btns[0].classList.add('active');
    btns[1].classList.remove('active');

  } else {

    loginForm.style.display  = 'none';
    signupForm.style.display = 'block';

    btns[1].classList.add('active');
    btns[0].classList.remove('active');
  }

  clearAuthErrors();
}

// Clear all auth-related error messages
function clearAuthErrors() {

  let ids = [
    'login-email-err',
    'login-pass-err',
    'login-general-err',
    'signup-name-err',
    'signup-email-err',
    'signup-pass-err',
    'signup-general-err'
  ];

  for (let i = 0; i < ids.length; i++) {
    showError(ids[i], "");
  }
}

// --- SIGNUP ---
function handleSignup() {
  const name  = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const pass  = document.getElementById('signup-pass').value;

  showError('signup-name-err', '');
  showError('signup-email-err', '');
  showError('signup-pass-err', '');
  showError('signup-general-err', '');

  let hasError = false;

  // Validation js

  if (name === "") {
    showError('signup-name-err', 'Shop name is required.');
    hasError = true;
  }

  if (email === "") {
    showError('signup-email-err', 'Email is required.');
    hasError = true;
  } else if (!isValidEmail(email)) {
    showError('signup-email-err', 'Enter valid email.');
    hasError = true;
  }

  if (pass === "") {
    showError('signup-pass-err', 'Password is required.');
    hasError = true;
  } else if (pass.length < 6) {
    showError('signup-pass-err', 'Minimum 6 characters required.');
    hasError = true;
  }

  if (hasError) {
    return;
  }

  const users = getData(KEYS.USERS);
  let exists = false;

  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) {
      exists = true;
      break;
    }
  }

  if (exists === true) {
    showError('signup-general-err', 'Email already exists.');
    return;
  }

  const newUser = {
    id: generateId(),
    name: name,
    email: email,
    password: pass
  };

  users.push(newUser);
  setData(KEYS.USERS, users);

  showToast('Account created!', 'success');
  switchTab('login');
  document.getElementById('login-email').value = email;
}
// --- LOGIN ---
function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;

  showError('login-email-err', '');
  showError('login-pass-err', '');
  showError('login-general-err', '');

  let hasError = false;

  if (email === "") {
    showError('login-email-err', 'Email is required.');
    hasError = true;
  } else if (!isValidEmail(email)) {
    showError('login-email-err', 'Enter valid email.');
    hasError = true;
  }

  if (pass === "") {
    showError('login-pass-err', 'Password is required.');
    hasError = true;
  }

  if (hasError) {
    return;
  }

  const users = getData(KEYS.USERS);

  let user = null;

  
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email && users[i].password === pass) {
      user = users[i];
      break;
    }
  }

  if (user === null) {
    showError('login-general-err', 'Incorrect email or password.');
    return;
  }

  setCurrentUser(user);
  enterApp(user);
}

/* --- LOGOUT --- */
function handleLogout() {
  clearCurrentUser();
  document.getElementById('auth-page').style.display = 'flex';
  document.getElementById('app-page').style.display  = 'none';
  // Clear inputs for security
  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value  = '';
  showToast('Logged out successfully.', 'info');
}

/* --- Enter the app after successful login --- */
function enterApp(user) {
  document.getElementById('auth-page').style.display = 'none';
  document.getElementById('app-page').style.display  = 'flex';
  document.getElementById('shop-name-display').textContent = '🏪 ' + user.name;
  showSection('dashboard', document.querySelector('.nav-link'));
  refreshDashboard();
  startClock();
}


/* ============================================================
   3. NAVIGATION — Switching between sections
   ============================================================ */

function showSection(sectionId, clickedLink) {

  // Hide all sections
  let sections = document.querySelectorAll('.section');

  for (let i = 0; i < sections.length; i++) {
    sections[i].classList.remove('active');
  }

  // Show seRecommendationslected section
  document.getElementById(sectionId).classList.add('active');

  // Update nav links
  let links = document.querySelectorAll('.nav-link');

  for (let i = 0; i < links.length; i++) {
    links[i].classList.remove('active');
  }

  if (clickedLink) {
    clickedLink.classList.add('active');
  }

  // Page titles
  let titles = {
    dashboard: 'Dashboard',
    inventory: 'Inventory',
    sales: 'Sales',
    insights: 'Insights',
    alerts: 'Alerts & '
  };

  document.getElementById('section-title').textContent = titles[sectionId] || "";

  // Load section content
  if (sectionId === 'dashboard') {
    refreshDashboard();
  }

  if (sectionId === 'inventory') {
    renderInventory();
  }

  if (sectionId === 'sales') {
    renderSalesPage();
  }

  if (sectionId === 'insights') {
    renderInsights();
  }

  if (sectionId === 'alerts') {
    renderAlerts();
  }
}


/* 4. INVENTORY (CRUD)
      C = Create (add product)
      R = Read   (show products in table)
      U = Update (edit product)
      D = Delete (remove product) */

let pendingDeleteId = null; // stores the ID of the product to delete

/* --- OPEN Modal for Add or Edit --- */
// --- OPEN Modal for Add or Edit ---
function openModal(mode, productId) {

  document.getElementById('modal-overlay').style.display = 'flex';
  clearModalErrors();

  if (mode === 'add') {

    document.getElementById('modal-title').textContent = 'Add New Product';
    document.getElementById('edit-id').value    = '';
    document.getElementById('prod-name').value  = '';
    document.getElementById('prod-price').value = '';
    document.getElementById('prod-qty').value   = '';
    document.getElementById('prod-cat').value   = '';
  }

  if (mode === 'edit') {

    document.getElementById('modal-title').textContent = 'Edit Product';

    let products = getData(KEYS.PRODUCTS);
    let product  = null;

    // LOOP INSTEAD OF .find()
    for (let i = 0; i < products.length; i++) {
      if (products[i].id == productId) {
        product = products[i];
        break;
      }
    }

    if (product === null) {
      return;
    }

    document.getElementById('edit-id').value    = product.id;
    document.getElementById('prod-name').value  = product.name;
    document.getElementById('prod-price').value = product.price;
    document.getElementById('prod-qty').value   = product.quantity;

    if (product.category !== "") {
      document.getElementById('prod-cat').value = product.category;
    } else {
      document.getElementById('prod-cat').value = "";
    }
  }
}

function closeModal() {

  document.getElementById('modal-overlay').style.display = 'none';
  clearModalErrors();
}
function clearModalErrors() {

  let ids = ['prod-name-err','prod-price-err','prod-qty-err'];

  //  LOOP INSTEAD OF forEach
  for (let i = 0; i < ids.length; i++) {
    showError(ids[i], "");
  }
}

/* --- SAVE Product (handles both Add and Edit) --- */
function saveProduct() {
  const editId   = document.getElementById('edit-id').value;
  const name     = document.getElementById('prod-name').value.trim();
  const priceStr = document.getElementById('prod-price').value.trim();
  const qtyStr   = document.getElementById('prod-qty').value.trim();
  const category = document.getElementById('prod-cat').value.trim();

  clearModalErrors();
  let hasError = false;

  //  VALIDATION 
  if (name === "") {
    showError('prod-name-err', 'Product name is required.');
    hasError = true;
  } else if (name.length < 2) {
    showError('prod-name-err', 'Enter at least 2 characters.');
    hasError = true;
  }

  if (priceStr === "") {
    showError('prod-price-err', 'Price is required.');
    hasError = true;
  } else if (isNaN(priceStr) || Number(priceStr) < 0) {
    showError('prod-price-err', 'Enter valid price.');
    hasError = true;
  }

  if (qtyStr === "") {
    showError('prod-qty-err', 'Quantity is required.');
    hasError = true;
  } else if (isNaN(qtyStr) || Number(qtyStr) < 0) {
    showError('prod-qty-err', 'Enter valid quantity.');
    hasError = true;
  }

  if (hasError) {
    return;
  }

  const price    = parseFloat(priceStr);
  const quantity = parseInt(qtyStr);
  let products   = getData(KEYS.PRODUCTS);

  // ===========================
  // 🔵 EDIT PRODUCT (using loop)
  // ===========================
  if (editId !== "") {

    let found = false;

    for (let i = 0; i < products.length; i++) {
      if (products[i].id == editId) {
        products[i].name = name;
        products[i].price = price;
        products[i].quantity = quantity;
        products[i].category = category;
        found = true;
        break;
      }
    }

    if (!found) {
      showToast('Product not found.', 'error');
      return;
    }

    setData(KEYS.PRODUCTS, products);
    showToast('Product updated!', 'success');
  }

  // ===========================
  // 🟢 ADD PRODUCT (using loop)
  // ===========================
  else {

    let duplicate = false;

    for (let i = 0; i < products.length; i++) {
      if (products[i].name.toLowerCase() === name.toLowerCase()) {
        duplicate = true;
        break;
      }
    }

    if (duplicate === true) {
      showError('prod-name-err', 'Product already exists.');
      return;
    }

    let newProduct = {
      id: generateId(),
      name: name,
      price: price,
      quantity: quantity,
      category: category
    };

    products.push(newProduct);
    setData(KEYS.PRODUCTS, products);
    showToast('Product added!', 'success');
  }

  closeModal();
  renderInventory();
  refreshDashboard();
}

/* --- RENDER Inventory Table --- */
function renderInventory() {
  let products = getData(KEYS.PRODUCTS);

  let searchInput = document.getElementById('search-input');
  let searchVal = "";

  if (searchInput) {
    searchVal = searchInput.value.toLowerCase();
  }

  let tbody   = document.getElementById('inventory-tbody');
  let emptyEl = document.getElementById('inventory-empty');
  let table   = document.getElementById('inventory-table');

  tbody.innerHTML = "";

  let count = 0;

  //  LOOP INSTEAD OF FILTER
  for (let i = 0; i < products.length; i++) {

    if (products[i].name.toLowerCase().includes(searchVal)) {

      count++;

      let product = products[i];

      // STOCK STATUS
      let statusLabel = "";
      let statusClass = "";

      if (product.quantity === 0) {
        statusLabel = "Out of Stock";
        statusClass = "status-low";
      } else if (product.quantity <= 10) {
        statusLabel = "Low Stock";
        statusClass = "status-low";
      } else if (product.quantity <= 25) {
        statusLabel = "Medium";
        statusClass = "status-med";
      } else {
        statusLabel = "In Stock";
        statusClass = "status-ok";
      }

      //  CREATE ROW STEP BY STEP
      let row = document.createElement('tr');

      // Column 1: index
      let col1 = document.createElement('td');
      col1.textContent = count;
      row.appendChild(col1);

      // Column 2: name + category
      let col2 = document.createElement('td');
      col2.innerHTML = "<strong>" + product.name + "</strong>";

      if (product.category !== "") {
        col2.innerHTML += "<br><small>" + product.category + "</small>";
      }

      row.appendChild(col2);

      // Column 3: price
      let col3 = document.createElement('td');
      col3.textContent = "₹" + product.price;
      row.appendChild(col3);

      // Column 4: quantity
      let col4 = document.createElement('td');
      col4.textContent = product.quantity;
      row.appendChild(col4);

      // Column 5: status
      let col5 = document.createElement('td');
      col5.innerHTML = "<span class='status-chip " + statusClass + "'>" + statusLabel + "</span>";
      row.appendChild(col5);

      // Column 6: buttons
      let col6 = document.createElement('td');

      let editBtn = document.createElement('button');
      editBtn.textContent = "Edit";
      editBtn.className = "btn-icon btn-edit";
      editBtn.onclick = function () {
        openModal('edit', product.id);
      };

      let deleteBtn = document.createElement('button');
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "btn-icon btn-delete";
      deleteBtn.onclick = function () {
        askDelete(product.id, product.name);
      };

      col6.className = "action-btns";
      col6.appendChild(editBtn);
      col6.appendChild(deleteBtn);

      row.appendChild(col6);

      tbody.appendChild(row);
    }
  }

  //  EMPTY CHECK
  if (count === 0) {
    table.style.display = 'none';
    emptyEl.style.display = 'block';
  } else {
    table.style.display = '';
    emptyEl.style.display = 'none';
  }
}

/* --- ASK for delete confirmation --- */
function askDelete(productId, productName) {
  pendingDeleteId = productId;
  document.getElementById('delete-product-name').textContent = productName;
  document.getElementById('confirm-overlay').style.display = 'flex';
}

function closeConfirm() {
  pendingDeleteId = null;
  document.getElementById('confirm-overlay').style.display = 'none';
}

/* --- CONFIRM and execute delete --- */
function confirmDelete() {
  if (!pendingDeleteId) return;

  let products = getData(KEYS.PRODUCTS);
  let newProducts = [];

  //  LOOP INSTEAD OF FILTER
  for (let i = 0; i < products.length; i++) {
    if (products[i].id != pendingDeleteId) {
      newProducts.push(products[i]);
    }
  }

  setData(KEYS.PRODUCTS, newProducts);

  closeConfirm();
  renderInventory();
  refreshDashboard();
  showToast('Product deleted.', 'info');
}


/* ============================================================
   5. SALES — Record a sale and update stock
   ============================================================ */

/* --- Fill the product dropdown in the Sales section --- */
function renderSalesPage() {
  let products = getData(KEYS.PRODUCTS);
  let select   = document.getElementById('sale-product');

  // Save current selected value
  let prevVal = select.value;

  // Reset dropdown
  select.innerHTML = '<option value="">-- Choose a product --</option>';

  //  LOOP INSTEAD OF forEach
  for (let i = 0; i < products.length; i++) {

    let p = products[i];

    let opt = document.createElement('option');
    opt.value = p.id;

    //  NO TEMPLATE LITERAL
    opt.textContent = p.name + " — ₹" + p.price + " (Stock: " + p.quantity + ")";

    // Disable if out of stock
    if (p.quantity === 0) {
      opt.disabled = true;
    }

    select.appendChild(opt);
  }

  // Restore previous selection
  if (prevVal !== "") {
    select.value = prevVal;
  }

  renderSalesHistory();
  updateSalePreview();
}

/* --- Live preview when product or qty changes --- */
document.addEventListener('DOMContentLoaded', function () {

  let productSelect = document.getElementById('sale-product');
  let qtyInput      = document.getElementById('sale-qty');

  if (productSelect) {
    productSelect.addEventListener('change', updateSalePreview);
  }

  if (qtyInput) {
    qtyInput.addEventListener('input', updateSalePreview);
  }

});

function updateSalePreview() {

  let productId = document.getElementById('sale-product').value;
  let qtyInput  = document.getElementById('sale-qty').value;
  let qty       = parseInt(qtyInput);

  if (isNaN(qty)) {
    qty = 0;
  }

  let preview = document.getElementById('sale-preview');

  // If no product selected → hide preview
  if (productId === "") {
    preview.style.display = 'none';
    return;
  }

  let products = getData(KEYS.PRODUCTS);
  let product  = null;

  //  LOOP INSTEAD OF .find()
  for (let i = 0; i < products.length; i++) {
    if (products[i].id == productId) {
      product = products[i];
      break;
    }
  }

  // If product not found → hide preview
  if (product === null) {
    preview.style.display = 'none';
    return;
  }

  preview.style.display = 'flex';

  // Show stock
  document.getElementById('preview-stock').textContent = product.quantity;

  // 🔥 Calculate total
  let total = 0;

  if (qty > 0) {
    total = product.price * qty;
  }

  // 🔥 NO template literal
  document.getElementById('preview-total').textContent = "₹" + total.toFixed(2);
}

/* --- RECORD a Sale --- */
function recordSale() {

  let productId = document.getElementById('sale-product').value;
  let qtyStr    = document.getElementById('sale-qty').value.trim();

  showError('sale-product-err', '');
  showError('sale-qty-err', '');

  let hasError = false;

  // Validate product
  if (productId === "") {
    showError('sale-product-err', 'Please select a product.');
    hasError = true;
  }

  // Validate quantity
  if (qtyStr === "") {
    showError('sale-qty-err', 'Please enter a quantity.');
    hasError = true;
  } else if (isNaN(qtyStr) || Number(qtyStr) <= 0) {
    showError('sale-qty-err', 'Enter valid quantity.');
    hasError = true;
  }

  if (hasError) {
    return;
  }

  let qty      = parseInt(qtyStr);
  let products = getData(KEYS.PRODUCTS);

  let product = null;
  let index   = -1;

  // LOOP INSTEAD OF findIndex
  for (let i = 0; i < products.length; i++) {
    if (products[i].id == productId) {
      product = products[i];
      index = i;
      break;
    }
  }

  if (product === null) {
    showToast('Product not found.', 'error');
    return;
  }

  // Check stock
  if (product.quantity === 0) {
    showError('sale-qty-err', 'Product is out of stock.');
    return;
  }

  if (qty > product.quantity) {
    showError('sale-qty-err', 'Only ' + product.quantity + ' items available.');
    return;
  }

  // Deduct quantity
  products[index].quantity = products[index].quantity - qty;
  products[index].updatedAt = new Date().toISOString();
  setData(KEYS.PRODUCTS, products);

  // Record sale
  let sales = getData(KEYS.SALES);

  let total = product.price * qty;

  let newSale = {
    id: generateId(),
    productId: product.id,
    productName: product.name,
    price: product.price,
    quantity: qty,
    total: parseFloat(total.toFixed(2)),
    date: new Date().toISOString()
  };

  sales.push(newSale);
  setData(KEYS.SALES, sales);

  // Reset form
  document.getElementById('sale-product').value = "";
  document.getElementById('sale-qty').value = "";
  document.getElementById('sale-preview').style.display = 'none';

  //  NO TEMPLATE LITERAL
  showToast("Sold " + qty + " x " + product.name + " for ₹" + newSale.total, 'success');

  renderSalesPage();
  refreshDashboard();
}

/* --- RENDER Sales History list --- */
function renderSalesHistory() {

  let sales     = getData(KEYS.SALES);
  let container = document.getElementById('sales-history');

  // If no sales
  if (sales.length === 0) {
    container.innerHTML = '<p class="empty-msg">No sales yet.</p>';
    return;
  }

  container.innerHTML = "";

  //LOOP BACKWARDS (instead of reverse)
  for (let i = sales.length - 1; i >= 0; i--) {

    let sale = sales[i];

    let item = document.createElement('div');
    item.className = "list-item";

    // Left side
    let leftDiv = document.createElement('div');

    let nameDiv = document.createElement('div');
    nameDiv.className = "item-name";
    nameDiv.textContent = sale.productName;

    let metaDiv = document.createElement('div');
    metaDiv.className = "item-meta";
    metaDiv.textContent = "Qty: " + sale.quantity + " • " + formatDate(sale.date);

    leftDiv.appendChild(nameDiv);
    leftDiv.appendChild(metaDiv);

    // Right side
    let badge = document.createElement('span');
    badge.className = "item-badge badge-green";
    badge.textContent = "₹" + sale.total.toFixed(2);

    // Add to item
    item.appendChild(leftDiv);
    item.appendChild(badge);

    // Add to container
    container.appendChild(item);
  }
}


/* ============================================================
   6. DASHBOARD — Stats, top sellers, low stock
   ============================================================ */
//refreshing dashboard 
function refreshDashboard() {

  let products = getData(KEYS.PRODUCTS);
  let sales    = getData(KEYS.SALES);

  // --- Stat Cards ---
  document.getElementById('stat-products').textContent = products.length;
  document.getElementById('stat-sales').textContent    = sales.length;

  //  TOTAL REVENUE (loop instead of reduce)
  let totalRevenue = 0;

  for (let i = 0; i < sales.length; i++) {
    totalRevenue = totalRevenue + sales[i].total;
  }

  document.getElementById('stat-revenue').textContent = "₹" + totalRevenue.toFixed(2);

  //  LOW STOCK COUNT (loop instead of filter)
  let lowStockCount = 0;

  for (let i = 0; i < products.length; i++) {
    if (products[i].quantity <= 10) {
      lowStockCount++;
    }
  }

  document.getElementById('stat-lowstock').textContent = lowStockCount;

  // --- Other cards ---
  renderTopSellers();
  renderLowStockCard();
}

/* Aggregate sales by product and sort by quantity sold */
function getProductSalesMap() {

  let sales = getData(KEYS.SALES);

  let map = {}; // object to store data

  // LOOP INSTEAD OF forEach
  for (let i = 0; i < sales.length; i++) {

    let sale = sales[i];

    if (map[sale.productId] === undefined) {
      map[sale.productId] = {
        name: sale.productName,
        qtySold: 0,
        revenue: 0
      };
    }

    map[sale.productId].qtySold = map[sale.productId].qtySold + sale.quantity;
    map[sale.productId].revenue = map[sale.productId].revenue + sale.total;
  }

  // CONVERT OBJECT TO ARRAY (manual)
  let result = [];

  for (let key in map) {
    result.push(map[key]);
  }

  // SIMPLE SORT (bubble sort style for clarity)
  for (let i = 0; i < result.length; i++) {
    for (let j = i + 1; j < result.length; j++) {
      if (result[j].qtySold > result[i].qtySold) {
        let temp = result[i];
        result[i] = result[j];
        result[j] = temp;
      }
    }
  }

  return result;
}

function renderTopSellers() {
//grouping sales by product and sorting them to get top sellers
  let sorted    = getProductSalesMap();
  let container = document.getElementById('top-sellers-list');

  if (sorted.length === 0) {
    container.innerHTML = '<p class="empty-msg">No sales recorded yet.</p>';
    return;
  }

  container.innerHTML = "";

  // SHOW TOP 5 USING LOOP
  let limit = 5;
  if (sorted.length < 5) {
    limit = sorted.length;
  }

  for (let i = 0; i < limit; i++) {

    let item = sorted[i];

    let div = document.createElement('div');
    div.className = "list-item";

    let left = document.createElement('div');

    let name = document.createElement('div');
    name.className = "item-name";
    name.textContent = (i + 1) + ". " + item.name;

    let meta = document.createElement('div');
    meta.className = "item-meta";
    meta.textContent = "Revenue: ₹" + item.revenue.toFixed(2);

    left.appendChild(name);
    left.appendChild(meta);

    let badge = document.createElement('span');
    badge.className = "item-badge badge-amber";
    badge.textContent = item.qtySold + " sold";

    div.appendChild(left);
    div.appendChild(badge);

    container.appendChild(div);
  }
}
function renderLowStockCard() {

  let products  = getData(KEYS.PRODUCTS);
  let container = document.getElementById('low-stock-list');

  let lowStock = [];

  // FILTER USING LOOP
  for (let i = 0; i < products.length; i++) {
    if (products[i].quantity <= 10) {
      lowStock.push(products[i]);
    }
  }

  //  SORT USING SIMPLE LOOP
  for (let i = 0; i < lowStock.length; i++) {
    for (let j = i + 1; j < lowStock.length; j++) {
      if (lowStock[j].quantity < lowStock[i].quantity) {
        let temp = lowStock[i];
        lowStock[i] = lowStock[j];
        lowStock[j] = temp;
      }
    }
  }

  if (lowStock.length === 0) {
    container.innerHTML = '<p class="empty-msg">All items are well stocked! </p>';
    return;
  }

  container.innerHTML = "";

  //  LOOP FOR DISPLAY
  for (let i = 0; i < lowStock.length; i++) {

    let p = lowStock[i];

    let div = document.createElement('div');
    div.className = "list-item";

    let left = document.createElement('div');

    let name = document.createElement('div');
    name.className = "item-name";
    name.textContent = p.name;

    let meta = document.createElement('div');
    meta.className = "item-meta";

    if (p.category !== "") {
      meta.textContent = p.category;
    } else {
      meta.textContent = "No category";
    }

    left.appendChild(name);
    left.appendChild(meta);

    let badge = document.createElement('span');
    badge.className = "item-badge badge-red";
    badge.textContent = p.quantity + " left";

    div.appendChild(left);
    div.appendChild(badge);

    container.appendChild(div);
  }
}

/* ============================================================
   7. INSIGHTS — Top/bottom sellers, revenue, forecast
   ============================================================ */

function renderInsights() {

  let sorted   = getProductSalesMap();
  let products = getData(KEYS.PRODUCTS);

  let topEl    = document.getElementById('insight-top');
  let bottomEl = document.getElementById('insight-bottom');
  let revEl    = document.getElementById('insight-revenue');
  let forecastEl = document.getElementById('insight-forecast');

  // --- TOP SELLERS ---
  if (sorted.length === 0) {
    topEl.innerHTML = '<p class="empty-msg">No sales data yet.</p>';
  } else {

    topEl.innerHTML = "";

    let limit = 5;
    if (sorted.length < 5) limit = sorted.length;

    for (let i = 0; i < limit; i++) {
      let item = sorted[i];

      let div = document.createElement('div');
      div.className = "list-item";

      let name = document.createElement('div');
      name.className = "item-name";
      name.textContent = (i + 1) + ". " + item.name;

      let badge = document.createElement('span');
      badge.className = "item-badge badge-amber";
      badge.textContent = item.qtySold + " sold";

      div.appendChild(name);
      div.appendChild(badge);

      topEl.appendChild(div);
    }
  }

  // --- LEAST SELLERS ---
  if (sorted.length === 0) {
    bottomEl.innerHTML = '<p class="empty-msg">No sales data yet.</p>';
  } else {

    bottomEl.innerHTML = "";

    let limit = 5;
    if (sorted.length < 5) limit = sorted.length;

    let count = 1;

    for (let i = sorted.length - 1; i >= sorted.length - limit; i--) {

      let item = sorted[i];

      let div = document.createElement('div');
      div.className = "list-item";

      let name = document.createElement('div');
      name.className = "item-name";
      name.textContent = count + ". " + item.name;

      let badge = document.createElement('span');
      badge.className = "item-badge badge-red";
      badge.textContent = item.qtySold + " sold";

      div.appendChild(name);
      div.appendChild(badge);

      bottomEl.appendChild(div);

      count++;
    }
  }

  // --- REVENUE ---
  if (sorted.length === 0) {
    revEl.innerHTML = '<p class="empty-msg">No revenue data yet.</p>';
  } else {

    revEl.innerHTML = "";

    for (let i = 0; i < sorted.length; i++) {

      let item = sorted[i];

      let div = document.createElement('div');
      div.className = "list-item";

      let name = document.createElement('div');
      name.className = "item-name";
      name.textContent = item.name;

      let right = document.createElement('div');

      let rev = document.createElement('span');
      rev.className = "item-badge badge-green";
      rev.textContent = "₹" + item.revenue.toFixed(2);

      let qty = document.createElement('span');
      qty.className = "item-badge badge-blue";
      qty.textContent = item.qtySold + " units";

      right.appendChild(rev);
      right.appendChild(qty);

      div.appendChild(name);
      div.appendChild(right);

      revEl.appendChild(div);
    }
  }

  // --- FORECAST ---
  if (products.length === 0) {
    forecastEl.innerHTML = '<p class="empty-msg">Add products to see forecasts.</p>';
    return;
  }

  // Build lookup manually
  let salesLookup = {};

  for (let i = 0; i < sorted.length; i++) {
    salesLookup[sorted[i].name] = sorted[i].qtySold;
  }

  forecastEl.innerHTML = "";

  for (let i = 0; i < products.length; i++) {

    let p = products[i];
    let sold = salesLookup[p.name] || 0;

    let demand = "";
    let badgeClass = "";

    if (sold >= 20) {
      demand = "High Demand";
      badgeClass = "badge-red";
    } else if (sold >= 5) {
      demand = "Medium Demand";
      badgeClass = "badge-amber";
    } else {
      demand = "Low Demand";
      badgeClass = "badge-blue";
    }

    let div = document.createElement('div');
    div.className = "list-item";

    let left = document.createElement('div');

    let name = document.createElement('div');
    name.className = "item-name";
    name.textContent = p.name;

    let meta = document.createElement('div');
    meta.className = "item-meta";
    meta.textContent = "Units sold: " + sold;

    left.appendChild(name);
    left.appendChild(meta);

    let badge = document.createElement('span');
    badge.className = "item-badge " + badgeClass;
    badge.textContent = demand;

    div.appendChild(left);
    div.appendChild(badge);

    forecastEl.appendChild(div);
  }
}


/* ============================================================
   8. ALERTS — All alerts in one place
   ============================================================ */

function renderAlerts() {

  let products  = getData(KEYS.PRODUCTS);
  let sales     = getData(KEYS.SALES);
  let container = document.getElementById('alerts-list');

  let alerts = [];

  //  OUT OF STOCK
  for (let i = 0; i < products.length; i++) {
    if (products[i].quantity === 0) {
      alerts.push({
        type: "danger",
        icon: "🚨",
        title: "OUT OF STOCK: " + products[i].name,
        message: "Restock immediately."
      });
    }
  }

  //  LOW STOCK
  for (let i = 0; i < products.length; i++) {
    if (products[i].quantity > 0 && products[i].quantity <= 10) {
      alerts.push({
        type: "warning",
        icon: "⚠️",
        title: "Low Stock: " + products[i].name,
        message: "Only " + products[i].quantity + " items left."
      });
    }
  }

  //  NO SALES
  let salesLookup = {};

  for (let i = 0; i < sales.length; i++) {
    salesLookup[sales[i].productId] = true;
  }

  for (let i = 0; i < products.length; i++) {
    if (!salesLookup[products[i].id]) {
      alerts.push({
        type: "info",
        icon: "💤",
        title: "Not Selling: " + products[i].name,
        message: "No sales recorded."
      });
    }
  }

  if (alerts.length === 0) {
    container.innerHTML =
      "<div class='list-item'><div class='item-name'>All Clear!</div><div class='item-meta'>No alerts.</div></div>";
    return;
  }

  container.innerHTML = "";

  for (let i = 0; i < alerts.length; i++) {

    let a = alerts[i];

    let div = document.createElement('div');
    div.className = "list-item";

    let title = document.createElement('div');
    title.className = "item-name";
    title.textContent = a.icon + " " + a.title;

    let msg = document.createElement('div');
    msg.className = "item-meta";
    msg.textContent = a.message;

    div.appendChild(title);
    div.appendChild(msg);

    container.appendChild(div);
  }
}


/* ============================================================
   9. UTILITIES — Helpers used throughout the app
   ============================================================ */

/* Show/hide error text next to a field */
function showError(elementId, message) {
  let el = document.getElementById(elementId);
  if (el) {
    el.textContent = message;
  }
}

/* Email format check */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* Format date */
function formatDate(isoString) {
  if (!isoString) {
    return "";
  }

  let d = new Date(isoString);

  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/* Show toast message */
function showToast(message, type) {

  if (type === undefined) {
    type = "info";
  }

  let toast = document.getElementById('toast');

  toast.textContent = message;
  toast.className = "toast " + type + " show";

  setTimeout(function () {
    toast.classList.remove('show');
  }, 3000);
}

/* Live clock */
function startClock() {

  let el = document.getElementById('current-time');

  function tick() {
    el.textContent = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  tick();
  setInterval(tick, 60000);
}


/* ============================================================
   10. INIT — Runs once when the page first loads
   ============================================================ */
function init() {

  let user = getCurrentUser();

  if (user) {
    // User already logged in

    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('app-page').style.display  = 'flex';

    document.getElementById('shop-name-display').textContent = "🏪 " + user.name;

    showSection('dashboard', document.querySelector('.nav-link'));
    refreshDashboard();
    startClock();

  } else {
    // Show login page

    document.getElementById('auth-page').style.display = 'flex';
    document.getElementById('app-page').style.display  = 'none';
  }
}

//  CALL FUNCTION MANUALLY
init();