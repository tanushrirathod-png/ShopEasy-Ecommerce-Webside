const express = require("express");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());
// User Registration
app.post("/register", async (req, res) => {
    console.log("REGISTER ROUTE LOADED");
    try {
        const { name, email, password } = req.body;
console.log("Registration Data:", req.body);
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = db.prepare(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)"
        ).run(name, email, hashedPassword);

        res.json({
            message: "Registration successful!",
            userId: result.lastInsertRowid
        });

    } catch (error) {
        res.status(400).json({
            message: "Email already registered or invalid details"
        });
    }
});
// User Login
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(email);

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
            return res.status(401).json({
                message: "Incorrect password"
            });
        }

        res.json({
            message: "Login successful!",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        });
    }
});
app.get("/", (req, res) => {
    res.send("E-Commerce Website Running");
});

app.get("/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
});
app.post("/products", (req, res) => {
    const { name, description, price, image, stock } = req.body;
console.log("Received Product:", req.body);
    const result = db.prepare(`
        INSERT INTO products (name, description, price, image, stock)
        VALUES (?, ?, ?, ?, ?)
    `).run(
        name,
        description || "",
        Number(price),
        image || "",
        Number(stock) || 0
    );

    res.json({
        message: "Product added successfully!",
        id: result.lastInsertRowid
    });
});
app.listen(5000, () => {
    console.log("Server Started Successfully");
});