const STORAGE_KEY = "todo.tasks.v1";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const empty = document.getElementById("empty");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clear-done");
const filterBtns = document.querySelectorAll(".filter");

let tasks = load();
let filter = "all";
let editingId = null;

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error("Could not save tasks", e);
  }
}

function addTask(text) {
  tasks.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, done: false });
  save();
  render();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) t.done = !t.done;
  save();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

function updateTask(id, text) {
  const t = tasks.find(t => t.id === id);
  if (t && text.trim()) t.text = text.trim();
  editingId = null;
  save();
  render();
}

function render() {
  list.innerHTML = "";
  const visible = tasks.filter(t =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );

  visible.forEach(t => {
    const li = document.createElement("li");
    li.className = "item" + (t.done ? " done" : "");

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = t.done;
    cb.setAttribute("aria-label", "Mark complete");
    cb.addEventListener("change", () => toggleTask(t.id));
    li.appendChild(cb);

    if (editingId === t.id) {
      const edit = document.createElement("input");
      edit.type = "text";
      edit.className = "edit-input";
      edit.value = t.text;
      edit.maxLength = 120;
      edit.addEventListener("keydown", e => {
        if (e.key === "Enter") updateTask(t.id, edit.value);
        if (e.key === "Escape") { editingId = null; render(); }
      });
      li.appendChild(edit);

      const actions = document.createElement("div");
      actions.className = "actions";
      actions.append(
        makeBtn("Save", () => updateTask(t.id, edit.value)),
        makeBtn("Cancel", () => { editingId = null; render(); })
      );
      li.appendChild(actions);
      setTimeout(() => edit.focus(), 0);
    } else {
      const span = document.createElement("span");
      span.className = "text";
      span.textContent = t.text;
      li.appendChild(span);

      const actions = document.createElement("div");
      actions.className = "actions";
      actions.append(
        makeBtn("Edit", () => { editingId = t.id; render(); }),
        makeBtn("Delete", () => deleteTask(t.id), "del")
      );
      li.appendChild(actions);
    }
    list.appendChild(li);
  });

  empty.hidden = visible.length > 0;
  const left = tasks.filter(t => !t.done).length;
  counter.textContent = tasks.length
    ? `${left} of ${tasks.length} left to do`
    : "No tasks yet";
}

function makeBtn(label, onClick, cls = "") {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  if (cls) b.className = cls;
  b.addEventListener("click", onClick);
  return b;
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = "";
  input.focus();
});

filterBtns.forEach(btn =>
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.toggle("active", b === btn));
    render();
  })
);

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
});

render();