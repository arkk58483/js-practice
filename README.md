# JavaScript Practice

Daily exercises from my JavaScript fundamentals roadmap (MERN job-ready plan). Node 18+ is needed for the `fetch` examples, and the project uses `"type": "module"` in `package.json`.

## Days 1-5: Fundamentals

Run any file with `node <file>`.

| Day | File | Topics |
|-----|------|--------|
| 1 | `day1.js` | Variables, data types, operators, type coercion, template literals |
| 2 | `day2.js` | Conditionals, loops, functions, arrow functions, FizzBuzz, primes |
| 3 | `day3.js` | Objects, destructuring, spread/rest, `this`, shallow vs deep copy |
| 4 | `day4.js` | Array methods: `map`, `filter`, `find`, `reduce`, `sort`, `groupBy` |
| 5 | `day5/` | String utilities, ES modules (named and default exports), Git branching |

Run Day 5 with `node day5/main.js`.

---

## Day 6: Todo app (CLI)

A command-line todo manager built with Node.js. Todos are saved to `todos.json` in the folder you run the command from.

### Usage

Run all commands from the project root:

```bash
node todo/main.js add "Buy milk"     # add a todo
node todo/main.js list               # list all todos
node todo/main.js list pending       # list unfinished todos
node todo/main.js list done          # list completed todos
node todo/main.js done 1             # mark todo 1 as done
node todo/main.js delete 1           # delete todo 1
```

### Structure

- `todo/storage.js` loads and saves todos as JSON
- `todo/todoService.js` pure functions: add, complete, delete, list
- `todo/main.js` command-line interface

### Notes

- Ids are never reused: a new todo gets the highest existing id plus 1.
- Bad input (empty title, unknown id, unknown command) prints a message instead of crashing.

---

## Days 7-11: Browser, async and storage

| Day | File | Topics |
|-----|------|--------|
| 7 | `day7/` | DOM selection, events, forms with `FormData`, event delegation, XSS-safe `textContent` |
| 8 | `day8.js` | Scope, hoisting, closures, private state, `memoize` |
| 9 | `day9.js` | Callbacks, Promises, chaining, `Promise.all` / `allSettled` / `race`, timeout helper |
| 10 | `day10.js` | `async`/`await`, `fetch`, HTTP error handling, POST, weather data layer, `retry` |
| 11 | `day11.js`, `day11/` | Event loop (micro vs macrotasks), JSON edge cases, `localStorage` helpers |

### How to run

- **Node files** (Days 8, 9, 10 and `day11.js`): `node day8.js`, and so on. Day 10 needs internet access.
- **Browser folders** (Days 7 and 11): `localStorage` and the DOM only exist in a browser, so serve the folder:
  ```bash
  cd day7    # or day11
  npx serve
  ```
  Then open the printed URL (usually `http://localhost:3000`) and check the DevTools Console.

### Highlights

- **Day 7:** one delegated click listener on a `<ul>` handles items added later, and user text goes in through `textContent`, never `innerHTML`.
- **Day 9-10:** sequential awaits took about 3s, while `Promise.all` took about 1s. Fetching 5 users in parallel was about 5x faster than one by one.
- **Day 10:** `fetch` rejects only on network failure, so 4xx and 5xx responses must be checked with `response.ok`.
- **Day 11:** `day11/storage.js` exports `safeParse`, `save`, `load` and `createStore`, and is reused by the browser todo app.