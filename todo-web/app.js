import { load, save } from "./storage.js";
import { addTodo, toggleTodo, deleteTodo, editTodo, clearDone, filterTodos } from "./todoService.js";

const STORAGE_KEY = "todo-web:todos";

const raw = localStorage.getItem(STORAGE_KEY);
let todos = load(STORAGE_KEY, []);
if (!Array.isArray(todos)) todos = [];   // never trust stored data
// Drop malformed entries, e.g. data from another page using the same key.
const validTodos = todos.filter((t) => t && typeof t.id === "string" && typeof t.title === "string");
if (validTodos.length !== todos.length) {
  console.warn(`Dropped ${todos.length - validTodos.length} malformed todo(s) from "${STORAGE_KEY}".`);
}
todos = validTodos;
if (raw !== null && JSON.stringify(todos) !== raw) save(STORAGE_KEY, todos);
let filter = "all";

const list = document.querySelector("#list");
// ...select the form, input, count, clear button, filters
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-title");
const filtersEl = document.querySelector("#filters");
const filterButtons = filtersEl.querySelectorAll("button");
const countEl = document.querySelector("#count");
const clearDoneBtn = document.querySelector("#clear-done");

const EMPTY_MESSAGES = {
  all: "Nothing to do",
  active: "No active items",
  done: "No completed items",
};

const update = (next) => {
  todos = next;
  save(STORAGE_KEY, todos);
  render();
};

const render = () => {
  // 1. clear the list
  list.replaceChildren();
  const visibleTodos = filterTodos(todos, filter);

  // 2. for each todo in filterTodos(todos, filter): build <li data-id>,
  //    checkbox, title via textContent, delete button
  // 3. empty state: "Nothing to do"
  if (visibleTodos.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = EMPTY_MESSAGES[filter] ?? "Nothing to do";
    list.appendChild(empty);
  } else {
    visibleTodos.forEach((todo) => {
      const li = document.createElement("li");
      li.dataset.id = todo.id;
      if (todo.done) li.classList.add("done");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(todo.done);
      checkbox.dataset.action = "toggle";
      checkbox.setAttribute("aria-label", `Mark "${todo.title}" done`);

      const span = document.createElement("span");
      span.className = "todo-title";
      span.textContent = todo.title;
      span.tabIndex = 0;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "×";
      deleteBtn.setAttribute("aria-label", `Delete "${todo.title}"`);
      deleteBtn.dataset.action = "delete";

      li.append(checkbox, span, deleteBtn);
      list.appendChild(li);
    });
  }

  // 4. update the "N items left" counter
  const activeCount = todos.filter((t) => !t.done).length;
  countEl.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;
  clearDoneBtn.classList.toggle("hidden", !todos.some((t) => t.done));

  // 5. highlight the active filter button
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
};

// form submit: preventDefault, reject blank titles, update(addTodo(todos, title)), reset input
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  update(addTodo(todos, title));
  input.value = "";
});

// ONE click listener on list: closest("li").dataset.id, then toggle or delete
list.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li || !li.dataset.id) return;

  const action = e.target.dataset.action;
  if (action === "toggle") {
    update(toggleTodo(todos, li.dataset.id));
  } else if (action === "delete") {
    update(deleteTodo(todos, li.dataset.id));
  }
});

const startEdit = (titleEl) => {
  const li = titleEl.closest("li");
  if (!li || !li.dataset.id) return;
  const id = li.dataset.id;
  const currentTitle = titleEl.textContent;

  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.className = "edit-input";
  editInput.value = currentTitle;
  editInput.setAttribute("aria-label", "Edit todo title");

  let finished = false;
  const finish = (shouldSave) => {
    if (finished) return;
    finished = true;
    const trimmed = editInput.value.trim();
    // Cancel on Escape, unchanged text, or blank/whitespace-only edits (keep × for deletion)
    if (!shouldSave || !trimmed || trimmed === currentTitle) return render();
    update(editTodo(todos, id, trimmed));
  };

  editInput.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") finish(true);
    if (ev.key === "Escape") finish(false);
  });
  editInput.addEventListener("blur", () => finish(true));

  titleEl.replaceWith(editInput);
  editInput.focus();
};

list.addEventListener("dblclick", (e) => {
  if (!e.target.classList.contains("todo-title")) return;
  startEdit(e.target);
});

list.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.classList.contains("todo-title")) {
    e.preventDefault();
    startEdit(e.target);
  }
});

// filter buttons: set filter, render()
filtersEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  filter = btn.dataset.filter;
  render();
});

// clear-done: update(clearDone(todos))
clearDoneBtn.addEventListener("click", () => {
  update(clearDone(todos));
});

render();