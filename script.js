const API = "/api/todos";
let todos = [];
let filter = "all";
let editingId = null;

const list = document.getElementById("list");
const form = document.getElementById("addForm");
const input = document.getElementById("title");
const errorBox = document.getElementById("error");

function showError(msg) {
  errorBox.textContent = msg || "";
}

// Generic helper to call the API
async function api(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

async function loadTodos() {
  try {
    todos = await api(API);
    showError("");
    render();
  } catch (err) {
    showError("Could not reach the server. Is it running?");
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function render() {
  const shown = todos.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.completed : !t.completed
  );

  list.innerHTML = shown
    .map((t) => {
      if (t.id === editingId) {
        return `<li>
          <input class="edit-input" id="editBox" value="${escapeHtml(t.title)}" maxlength="100">
          <button class="small" data-save="${t.id}">Save</button>
          <button class="small" data-cancel="1">Cancel</button>
        </li>`;
      }
      return `<li class="${t.completed ? "done" : ""}">
        <input type="checkbox" data-toggle="${t.id}" ${t.completed ? "checked" : ""} aria-label="Mark done">
        <span class="text">${escapeHtml(t.title)}</span>
        <button class="small" data-edit="${t.id}">Edit</button>
        <button class="small del" data-del="${t.id}">Delete</button>
      </li>`;
    })
    .join("");

  document.getElementById("empty").hidden = shown.length > 0;
  document.getElementById("left").textContent = todos.filter((t) => !t.completed).length;
}

// Add a task (POST)
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return showError("Please type a task first.");
  try {
    const todo = await api(API, "POST", { title });
    todos.push(todo);
    input.value = "";
    showError("");
    render();
  } catch (err) {
    showError(err.message);
  }
});

// Click handlers for toggle, edit, save, delete
list.addEventListener("click", async (e) => {
  const d = e.target.dataset;
  try {
    if (d.toggle) {
      const t = todos.find((x) => x.id === Number(d.toggle));
      const updated = await api(`${API}/${t.id}`, "PUT", { completed: !t.completed });
      Object.assign(t, updated);
    } else if (d.edit) {
      editingId = Number(d.edit);
    } else if (d.cancel) {
      editingId = null;
    } else if (d.save) {
      const title = document.getElementById("editBox").value;
      const updated = await api(`${API}/${d.save}`, "PUT", { title });
      Object.assign(todos.find((x) => x.id === Number(d.save)), updated);
      editingId = null;
    } else if (d.del) {
      await api(`${API}/${d.del}`, "DELETE");
      todos = todos.filter((x) => x.id !== Number(d.del));
    } else {
      return;
    }
    showError("");
    render();
  } catch (err) {
    showError(err.message);
  }
});

// Filters
document.getElementById("filters").addEventListener("click", (e) => {
  if (!e.target.dataset.f) return;
  filter = e.target.dataset.f;
  document.querySelectorAll("#filters button").forEach((b) => b.classList.toggle("on", b === e.target));
  render();
});

loadTodos();