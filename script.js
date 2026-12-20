const API_URL = "http://localhost:5000";

let cart = JSON.parse(localStorage.getItem("shoppingCart")) || [];
let products = [];

const productList = document.getElementById("productList");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

// Load Products
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        products = await response.json();
        displayProduct(products);
        productList.innerHTML = "";

        products.forEach(product => {
            const card = document.createElement("div");
            card.className = "product-card";

            card.innerHTML = `
                <img src="${product.image || 'https://placehold.co/200x150'}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>${product.description || ""}</p>
                <h4>₹${product.price}</h4>
                <button onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            `;

            productList.appendChild(card);
        });

    } catch (error) {
        productList.innerHTML = "<p>Unable to load products.</p>";
    }
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    displayCart();
}

// Display Cart
function displayCart() {
    localStorage.setItem("shoppingCart", JSON.stringify(cart));
    cartItems.innerHTML = "";

    cart.forEach(item => {
        const div = document.createElement("div");

        div.innerHTML = `
            <h3>${item.name}</h3>
            <p>Price: ₹${item.price}</p>

            <button onclick="changeQuantity(${item.id}, -1)">-</button>

            <span>${item.quantity}</span>

            <button onclick="changeQuantity(${item.id}, 1)">+</button>

            <button onclick="removeFromCart(${item.id})">
                Remove
            </button>
            <hr>
        `;

        cartItems.appendChild(div);
    });

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartTotal.textContent = total;
}

// Change Quantity
function changeQuantity(productId, amount) {
    const item = cart.find(p => p.id === productId);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    displayCart();
}

// Remove Product
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    displayCart();
}

// Checkout
document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Your cart is empty!");
    } else {
        alert("Your total amount is ₹" + cartTotal.textContent);
    }
});

// Start Website
loadProducts();
displayCart();
// Display Products
function displayProducts(productArray) {
    productList.innerHTML = "";

    productArray.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image || 'https://placehold.co/200x150'}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>${product.description || ""}</p>
            <h4>₹${product.price}</h4>
            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        `;

        productList.appendChild(card);
    });
}
// Product Search
const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", () => {

    const searchText = searchInput.value.toLowerCase();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchText)
    );

    displayProducts(filteredProducts);
});
// User Registration
async function registerUser() {
    const name = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        alert(data.message);

    } catch (error) {
        alert("Registration failed!");
    }
}

// User Login
async function loginUser() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Welcome, " + data.user.name + "!");
        } else {
            alert(data.message);
        }

    } catch (error) {
        alert("Login failed!");
    }
}