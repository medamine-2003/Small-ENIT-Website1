const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
const path = require("path");

// Create/connect to database
const db = new sqlite3.Database("./enit.db", (err) => {
  if (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
  console.log("Connected to SQLite database");
});

// Create tables
db.serialize(() => {
  // Create news table
  db.run(
    `
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cat TEXT NOT NULL,
      titre TEXT NOT NULL,
      resume TEXT NOT NULL,
      img TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
    (err) => {
      if (err) console.error("Error creating news table:", err);
      else console.log("News table created/verified");
    },
  );

  // Create evenements table
  db.run(
    `
    CREATE TABLE IF NOT EXISTS evenements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titre TEXT NOT NULL,
      date TEXT NOT NULL,
      img TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
    (err) => {
      if (err) console.error("Error creating evenements table:", err);
      else console.log("Evenements table created/verified");
    },
  );

  // Load and insert data from JSON
  setTimeout(() => {
    const dataPath = path.join(__dirname, "data.json");
    const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));

    // Clear existing data
    db.run("DELETE FROM news");
    db.run("DELETE FROM evenements");

    // Insert news
    const newsStmt = db.prepare(
      "INSERT INTO news (cat, titre, resume, img) VALUES (?, ?, ?, ?)",
    );
    data.news.forEach((item) => {
      newsStmt.run(item.cat, item.titre, item.resume, item.img, (err) => {
        if (err) console.error("Error inserting news:", err);
      });
    });
    newsStmt.finalize();

    // Insert evenements
    const eventStmt = db.prepare(
      "INSERT INTO evenements (titre, date, img) VALUES (?, ?, ?)",
    );
    data.evenements.forEach((item) => {
      eventStmt.run(item.titre, item.date, item.img, (err) => {
        if (err) console.error("Error inserting event:", err);
      });
    });
    eventStmt.finalize((err) => {
      if (err) {
        console.error("Error finalizing:", err);
      } else {
        console.log("✓ Data migration completed successfully!");
        console.log(`✓ Inserted ${data.news.length} news items`);
        console.log(`✓ Inserted ${data.evenements.length} events`);
      }
      db.close();
    });
  }, 500);
});
