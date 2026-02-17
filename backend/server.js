const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
app.use(cors());
app.use(express.json());

// Home API
app.get("/", (req, res) => {
  res.send("SaaS Defect Management Backend Running 🚀");
});

// LOGIN API
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = db
    .prepare(
      "SELECT id, username, role FROM users WHERE username = ? AND password = ?"
    )
    .get(username, password);

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.json({
    message: "Login successful",
    user,
  });
});

// Role-based access middleware
const allowRoles = (roles) => {
  return (req, res, next) => {
    const userRole = req.headers.role;

    if (!roles.includes(userRole)) {
      return res.status(403).json({ message: "Access denied" });
    }

    next();
  };
};

// ✅ Create Defect (Admin + Tester only)
app.post(
  "/defects",
  allowRoles(["Admin", "Tester"]),
  (req, res) => {
    const { title, severity } = req.body;

    const result = db
      .prepare(
        "INSERT INTO defects (title, severity, status) VALUES (?, ?, ?)"
      )
      .run(title, severity, "New");

    const defect = {
      id: result.lastInsertRowid,
      title,
      severity,
      status: "New",
    };

    res.status(201).json(defect);
  }
);

// Delete Defect (Admin only)
app.delete(
  "/defects/:id",
  allowRoles(["Admin"]),
  (req, res) => {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ message: "Invalid defect ID" });
    }

    const result = db
      .prepare("DELETE FROM defects WHERE id = ?")
      .run(id);

    if (result.changes === 0) {
      return res.status(404).json({ message: "Defect not found" });
    }

    res.json({
      message: "Defect deleted successfully",
      defectId: id,
    });
  }
);



// Get All Defects (All roles allowed)
app.get("/defects", (req, res) => {
  const defects = db.prepare("SELECT * FROM defects").all();
  res.json(defects);
});

// ✅ Update Defect Status (Admin + Developer only)
app.put(
  "/defects/:id",
  allowRoles(["Admin", "Developer"]),
  (req, res) => {
    const { status } = req.body;
    const id = req.params.id;

    const result = db
      .prepare("UPDATE defects SET status = ? WHERE id = ?")
      .run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({ message: "Defect not found" });
    }

    const updatedDefect = db
      .prepare("SELECT * FROM defects WHERE id = ?")
      .get(id);

    res.json(updatedDefect);
  }
);

// Dashboard API - defect statistics
app.get("/dashboard", (req, res) => {
  const total = db
    .prepare("SELECT COUNT(*) AS count FROM defects")
    .get().count;

  const byStatus = db
    .prepare(
      "SELECT status, COUNT(*) AS count FROM defects GROUP BY status"
    )
    .all();

  res.json({
    total,
    byStatus,
  });
});


// Start server (ALWAYS LAST)
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
