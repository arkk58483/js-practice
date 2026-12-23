# JavaScript Practice

## JavaScript practice (Days 1-5)

Daily exercises from my JavaScript fundamentals roadmap. Run any file with `node <file>`.

| Day | File | Topics |
|-----|------|--------|
| 1 | `day1.js` | Variables, data types, operators, type coercion, template literals |
| 2 | `day2.js` | Conditionals, loops, functions, arrow functions, FizzBuzz, primes |
| 3 | `day3.js` | Objects, destructuring, spread/rest, `this`, shallow vs deep copy |
| 4 | `day4.js` | Array methods: `map`, `filter`, `find`, `reduce`, `sort`, `groupBy` |
| 5 | `day5/` | String utilities, ES modules (named and default exports), Git branching |

Run Day 5 with `node day5/main.js` (needs `"type": "module"` in `package.json`).basics

---------------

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

---------------