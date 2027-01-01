# Todo (browser)

A todo app in plain HTML, CSS and JavaScript (ES modules), with no frameworks or build step. Todos are saved in `localStorage`, so they survive reloads.

**Live demo:** https://arkk58483.github.io/js-practice/todo-web/

## Features

* Add, complete, inline-edit and delete todos (`crypto.randomUUID()` IDs and `createdAt` timestamps)
* Filter by **All**, **Active** or **Done**, with filter-specific empty states (`Nothing to do`, `No active items`, `No completed items`)
* Live active counter (`N items left`) and a **Clear completed** button that hides when no items are done
* Inline editing via double-click or `Enter` on a focused title (`Enter` or blur saves, `Escape` cancels, blank or unchanged edits revert without deleting)
* Persistence in `localStorage` under `todo-web:todos`
* Accessible controls with `aria-label`s on checkboxes, delete buttons and edit inputs, plus `:focus-visible` styling

## Architecture

State is a single `todos` array that is never mutated in place. Every change flows through an immutable helper in `todoService.js`, persists via `storage.js`, and triggers a full re-render from `app.js`.

```text
user action -> todoService (new array) -> save(STORAGE_KEY, todos) -> render()
```

| File | Role |
| --- | --- |
| `index.html` | Form, filter buttons, list container, counter and ES module entry point |
| `style.css` | Layout, completed strikethrough, active filter state, `.hidden` utility and focus rings |
| `app.js` | Startup validation, `update()` / `render()`, delegated list listeners and inline edit lifecycle |
| `todoService.js` | Pure state helpers: `addTodo`, `toggleTodo`, `editTodo`, `deleteTodo`, `clearDone`, `filterTodos` |
| `storage.js` | `safeParse`, `save`, `load` and `createStore` wrappers around `localStorage` |

## Safety and robustness

* **XSS prevention:** Todo titles and empty states use `textContent` rather than `innerHTML`, so payloads like `<img src=x onerror=alert(1)>` render as literal text.
* **Defensive storage parsing:** `safeParse` catches malformed JSON and logs a warning; `app.js` also verifies `Array.isArray`, drops entries missing string `id` or `title` fields, and rewrites sanitized data when it differs from the raw stored string.
* **Namespaced key & edit guard:** `todo-web:todos` avoids collisions on shared origins, and a `finished` flag in `startEdit()` prevents duplicate saves when `Enter` triggers `blur`.

## Run locally

```bash
cd todo-web
npx serve
```

Open the printed URL (typically `http://localhost:3000`). ES modules require HTTP serving, so opening `index.html` via `file://` will not work.

## What I learned

**What does `render()` do, and why is it simpler than updating individual DOM nodes?**

`render()` clears `#list` with `replaceChildren()`, derives the visible items for the active filter, rebuilds the list elements from state, and syncs the counter, **Clear completed** visibility and active filter button. Rebuilding from a single source of truth avoids desynchronized DOM mutations across add, toggle, edit, delete and filter transitions.

## What I'd improve

* Back up malformed or pruned `localStorage` payloads before overwriting them
* Add unit tests for `todoService.js` and `storage.js` (e.g., with Vitest)
* Persist the active filter in the URL hash or `localStorage`, and support drag-and-drop reordering or due dates
* Add a backend API and database sync for multi-device persistence