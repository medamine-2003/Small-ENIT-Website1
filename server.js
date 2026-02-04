const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Database setup
const db = new sqlite3.Database("./enit.db", (err) => {
  if (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
  console.log("Connected to database");
});

// Helper function to run database queries
function getAllRows(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function getOneRow(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Routes

// Get all news
app.get("/api/news", async (req, res) => {
  try {
    const news = await getAllRows(
      "SELECT * FROM news ORDER BY created_at DESC",
    );
    res.json(news);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get news by category
app.get("/api/news/category/:cat", async (req, res) => {
  try {
    const news = await getAllRows(
      "SELECT * FROM news WHERE cat = ? ORDER BY created_at DESC",
      [req.params.cat],
    );
    res.json(news);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single news item
app.get("/api/news/:id", async (req, res) => {
  try {
    const news = await getOneRow("SELECT * FROM news WHERE id = ?", [
      req.params.id,
    ]);
    if (!news) return res.status(404).json({ error: "News not found" });
    res.json(news);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all events
app.get("/api/evenements", async (req, res) => {
  try {
    const events = await getAllRows(
      "SELECT * FROM evenements ORDER BY date DESC",
    );
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single event
app.get("/api/evenements/:id", async (req, res) => {
  try {
    const event = await getOneRow("SELECT * FROM evenements WHERE id = ?", [
      req.params.id,
    ]);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new news (POST)
app.post("/api/news", async (req, res) => {
  const { cat, titre, resume, img } = req.body;
  if (!cat || !titre || !resume) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    db.run(
      "INSERT INTO news (cat, titre, resume, img) VALUES (?, ?, ?, ?)",
      [cat, titre, resume, img],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, cat, titre, resume, img });
      },
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new event (POST)
app.post("/api/evenements", async (req, res) => {
  const { titre, date, img } = req.body;
  if (!titre || !date) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    db.run(
      "INSERT INTO evenements (titre, date, img) VALUES (?, ?, ?)",
      [titre, date, img],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, titre, date, img });
      },
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📰 GET  http://localhost:${PORT}/api/news`);
  console.log(`📅 GET  http://localhost:${PORT}/api/evenements`);
});
