Smart Shopkeeper — Inventory & Sales Dashboard

A responsive, single-page web dashboard for small shop owners to manage inventory, record sales, and get stock/demand insights — built with vanilla HTML, CSS, and JavaScript.

Features
Auth: Login / sign-up flow with client-side validation
Dashboard: At-a-glance stats — total products, total sales, total revenue, low-stock count
Inventory (CRUD): Add, edit, delete, and search products by name/category
Sales: Record a sale against a product with live stock/price preview, and view full sales history
Insights: Top sellers, least sellers, revenue-per-product breakdown, and demand forecasting
Alerts: Automatic low-stock warnings and restocking recommendations
Tech Stack

HTML, CSS, JavaScript (vanilla, no frameworks) — data persisted in the browser via localStorage

Project Structure
index.html   → page structure (auth screen + dashboard app)
style.css    → styling
app.js       → application logic, organized into:
                 1. Data layer (localStorage read/write)
                 2. Auth (login/signup/logout)
                 3. Navigation
                 4. Inventory CRUD
                 5. Sales recording
                 6. Dashboard stats
                 7. Insights (top/bottom sellers, forecast)
                 8. Alerts
                 9. Utilities
                10. Init
Run Locally

Just open index.html in a browser — no build step or server required.

Possible Improvements
Replace localStorage with a real backend (e.g. Firebase or a Node/Express + database API) so data persists across devices
Add password hashing instead of storing plaintext credentials
Add charts (e.g. Chart.js) for the Insights section
Add unit tests for CRUD and sales logic
