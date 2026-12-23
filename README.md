# JavaScript Practice

## Day 1: Variables and Types
## Day 2: Conditionals, Loops and Functions
## Day 3: Objects, Destructuring and Spread
## Day 4: Array Methods
## Day 5: Strings, modules (import/export), Git basics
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