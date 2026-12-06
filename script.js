// ==========================================
// 1. CONFIGURATION
// ==========================================
const FIREBASE_DB_URL = "https://tecpro-web-default-rtdb.asia-southeast1.firebasedatabase.app";
const MY_WHATSAPP_NUMBER = "94715700312"; // Enter your WhatsApp number with 94 (e.g., 94712345678)
const ADMIN_PASSWORD = "tecpro2026";     // Password to unlock the Admin Panel

// Initialize Firebase
firebase.initializeApp({
    databaseURL: FIREBASE_DB_URL
});
const db = firebase.database();

// ==========================================
// 2. MAIN WEBSITE LOGIC (index.html)
// ==========================================
function selectProduct(productName) {
    const selectBox = document.getElementById("serviceType");
    if (selectBox) {
        // Add option if it's a newly added dynamic product
        let exists = Array.from(selectBox.options).some(opt => opt.value === productName);
        if (!exists) {
            let newOpt = new Option(productName, productName);
            selectBox.add(newOpt);
        }
        selectBox.value = productName;
        document.getElementById("order").scrollIntoView({ behavior: "smooth" });
    }
}

// Load Dynamic Products from Firebase onto Home Page
const productsGrid = document.getElementById("productsGrid");
if (productsGrid) {
    db.ref("products").on("value", (snapshot) => {
        // Remove previously loaded dynamic cards before re-rendering
        document.querySelectorAll(".dynamic-card").forEach(el => el.remove());

        snapshot.forEach((child) => {
            const item = child.val();
            const cardHTML = `
                <div class="card glass dynamic-card">
                    <div>
                        <div class="card-icon">${item.icon || "💻"}</div>
                        <h3>${item.name}</h3>
                        <p class="tag">${item.tag}</p>
                        <p>${item.description}</p>
                    </div>
                    <button onclick="selectProduct('${item.name}')" class="btn-card">Inquire / Buy</button>
                </div>
            `;
            productsGrid.insertAdjacentHTML("beforeend", cardHTML);
        });
    });
}

// Handle Order Submission (Save to Firebase + Open WhatsApp)
const orderForm = document.getElementById("orderForm");
if (orderForm) {
    orderForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const submitBtn = document.getElementById("submitBtn");
        submitBtn.innerText = "Saving Order...";
        submitBtn.disabled = true;

        const name = document.getElementById("clientName").value.trim();
        const phone = document.getElementById("clientPhone").value.trim();
        const service = document.getElementById("serviceType").value;
        const message = document.getElementById("clientMessage").value.trim();
        const timestamp = new Date().toLocaleString();

        // 1. Save to Firebase Realtime Database
        db.ref("orders").push({
            name: name,
            phone: phone,
            service: service,
            message: message || "No extra details",
            date: timestamp
        }).then(() => {
            // 2. Open WhatsApp after saving
            let whatsappText = `*New Order - TecPro Software Home*%0A%0A`;
            whatsappText += `*Name/Shop:* ${encodeURIComponent(name)}%0A`;
            whatsappText += `*Phone:* ${encodeURIComponent(phone)}%0A`;
            whatsappText += `*Software:* ${encodeURIComponent(service)}%0A`;
            if (message) {
                whatsappText += `*Details:* ${encodeURIComponent(message)}%0A`;
            }

            const whatsappURL = `https://wa.me/${MY_WHATSAPP_NUMBER}?text=${whatsappText}`;
            window.open(whatsappURL, "_blank");

            orderForm.reset();
            submitBtn.innerText = "Submit Order & Open WhatsApp 🚀";
            submitBtn.disabled = false;
        }).catch((error) => {
            alert("Error saving order: " + error.message);
            submitBtn.innerText = "Submit Order & Open WhatsApp 🚀";
            submitBtn.disabled = false;
        });
    });
}

// ==========================================
// 3. ADMIN PANEL LOGIC (admin.html)
// ==========================================
function checkAdminLogin() {
    const entered = document.getElementById("adminPass").value;
    if (entered === ADMIN_PASSWORD) {
        sessionStorage.setItem("tecpro_admin", "true");
        showDashboard();
    } else {
        document.getElementById("loginError").innerText = "Incorrect password! Try again.";
    }
}

function logoutAdmin() {
    sessionStorage.removeItem("tecpro_admin");
    location.reload();
}

function showDashboard() {
    const loginScreen = document.getElementById("loginScreen");
    const dashboard = document.getElementById("adminDashboard");
    if (loginScreen && dashboard) {
        loginScreen.style.display = "none";
        dashboard.style.display = "block";
        loadAdminData();
    }
}

// Auto-unlock if already logged in during session
if (document.getElementById("adminDashboard") && sessionStorage.getItem("tecpro_admin") === "true") {
    showDashboard();
}

function loadAdminData() {
    // 1. Listen for Customer Orders in Real-Time
    const ordersList = document.getElementById("ordersList");
    const orderCount = document.getElementById("orderCount");

    db.ref("orders").on("value", (snapshot) => {
        ordersList.innerHTML = "";
        let count = 0;
        let ordersArray = [];

        snapshot.forEach((child) => {
            count++;
            ordersArray.push({ key: child.key, ...child.val() });
        });

        orderCount.innerText = `${count} Orders`;

        if (count === 0) {
            ordersList.innerHTML = `<p style="color: #94a3b8;">No orders received yet.</p>`;
            return;
        }

        // Show newest orders first
        ordersArray.reverse().forEach((order) => {
            const orderHTML = `
                <div class="order-item">
                    <div>
                        <h4>${order.service}</h4>
                        <p class="order-meta"><strong>Client:</strong> ${order.name} | <strong>Tel:</strong> ${order.phone}</p>
                        <p class="order-meta"><strong>Note:</strong> ${order.message}</p>
                        <span class="order-time">🕒 ${order.date}</span>
                    </div>
                    <button onclick="deleteOrder('${order.key}')" class="btn-delete">Delete</button>
                </div>
            `;
            ordersList.insertAdjacentHTML("beforeend", orderHTML);
        });
    });

    // 2. Listen for Dynamic Products
    const adminProductList = document.getElementById("adminProductList");
    db.ref("products").on("value", (snapshot) => {
        adminProductList.innerHTML = "";
        if (!snapshot.exists()) {
            adminProductList.innerHTML = `<p style="color: #64748b; font-size: 0.85rem;">No custom products added yet.</p>`;
            return;
        }
        snapshot.forEach((child) => {
            const prod = child.val();
            adminProductList.insertAdjacentHTML("beforeend", `
                <div class="dynamic-prod-item">
                    <span>${prod.icon} ${prod.name}</span>
                    <button onclick="deleteProduct('${child.key}')" class="btn-delete">Remove</button>
                </div>
            `);
        });
    });
}

// Add New Product to Firebase
const addProductForm = document.getElementById("addProductForm");
if (addProductForm) {
    addProductForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const icon = document.getElementById("prodIcon").value.trim();
        const name = document.getElementById("prodName").value.trim();
        const tag = document.getElementById("prodTag").value;
        const description = document.getElementById("prodDesc").value.trim();

        db.ref("products").push({
            icon: icon,
            name: name,
            tag: tag,
            description: description
        }).then(() => {
            alert("New software product published to website!");
            addProductForm.reset();
        });
    });
}

function deleteOrder(key) {
    if (confirm("Are you sure you want to delete this order?")) {
        db.ref("orders/" + key).remove();
    }
}

function deleteProduct(key) {
    if (confirm("Remove this product from the website?")) {
        db.ref("products/" + key).remove();
    }
}