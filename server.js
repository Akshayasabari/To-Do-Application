const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "data.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---- tiny file database ----
function readTodos() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (err) {
    return [];
  }
}
function writeTodos(todos) {
  fs.writeFileSync(DB_FILE, JSON.stringify(todos, null, 2));
}

// ---- REST API ----

// GET all todos
app.get("/api/todos", (req, res) => {
  res.json(readTodos());
});

// GET one todo
app.get("/api/todos/:id", (req, res) => {
  const todo = readTodos().find((t) => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

// POST create a todo
app.post("/api/todos", (req, res) => {
  const title = (req.body.title || "").trim();
  if (!title) return res.status(400).json({ error: "Title is required" });

  const todos = readTodos();
  const todo = {
    id: todos.length ? Math.max(...todos.map((t) => t.id)) + 1 : 1,
    title,
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.push(todo);
  writeTodos(todos);
  res.status(201).json(todo);
});

// PUT update a todo (title and/or completed)
app.put("/api/todos/:id", (req, res) => {
  const todos = readTodos();
  const todo = todos.find((t) => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });

  if (typeof req.body.title === "string") {
    const title = req.body.title.trim();
    if (!title) return res.status(400).json({ error: "Title cannot be empty" });
    todo.title = title;
  }
  if (typeof req.body.completed === "boolean") {
    todo.completed = req.body.completed;
  }
  writeTodos(todos);
  res.json(todo);
});

// DELETE a todo
app.delete("/api/todos/:id", (req, res) => {
  const todos = readTodos();
  const index = todos.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Todo not found" });

  const [removed] = todos.splice(index, 1);
  writeTodos(todos);
  res.json(removed);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});