
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// MySQL Connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Get all team members
app.get("/api/users", async (req, res) => {
    try {
        const [users] = await db.query("SELECT * FROM users");
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to fetch users" });
    }
});

// Update user availability
app.put("/api/users/:id", async (req, res) => {
    try {
        const { is_available } = req.body;
        const userId = req.params.id;

        await db.query(
            "UPDATE users SET is_available = ? WHERE id = ?",
            [is_available, userId]
        );

        res.json({ message: "Availability updated successfully" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to update availability" });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});