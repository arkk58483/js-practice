import { loadTodos, saveTodos } from "./storage.js";
import { addTodo, completeTodo, deleteTodo, listTodos } from "./todoService.js";

const [command, ...args] = process.argv.slice(2);
const todos = loadTodos();

switch (command) {
  case "add": {
    // 1. title = args[0]; if missing or empty after trim, print a message and stop
    // 2. saveTodos(addTodo(todos, title)), then print a confirmation
    const title = args.join(" ").trim();
    if (!title) {
        console.log("Please provide a title, e.g. add \"Buy milk\"");
        break;
    }
    saveTodos(addTodo(todos, title));
    console.log(`Added ${title} to todos`);
    break;
  }
  case "list": {
    // filter = args[0] ?? "all"; validate it, then print using the format from before
    const filter = args[0] ?? "all";
    if (!["all", "done", "pending"].includes(filter)) {
        console.log(`Unknown filter "${filter}". Use: all, done, or pending.`);
        break;
    }
    const items = listTodos(todos, filter);
    if (items.length === 0) {
        console.log("No todos found.");
    } else {
        items.forEach((t) => console.log(`${t.id}. [${t.done ? "x" : " "}] ${t.title}`));
    }
    break;
  }
  case "done": {
    // 1. id = Number(args[0]); if Number.isNaN(id), print a message and stop
    // 2. if !todos.find(...), print "Todo X not found"
    // 3. otherwise saveTodos(completeTodo(todos, id))
    const id = Number(args[0]);
    if (Number.isNaN(id)) {
        console.log("Please enter a todo number, e.g. done 1");
        break;
    }
    if (!todos.find((t) => t.id === id)) {
        console.log(`Todo ${id} not found`);
        break;
    }
    saveTodos(completeTodo(todos, id));
    console.log(`Marked todo ${id} as done`);
    break;
  }
  case "delete": {
    // same pattern as done
    const id = Number(args[0]);
    if (Number.isNaN(id)) {
        console.log("Please enter a todo number, e.g. delete 1");
        break;
    }
    if (!todos.find((t) => t.id === id)) {
        console.log(`Todo ${id} not found`);
        break;
    }
    saveTodos(deleteTodo(todos, id));
    console.log(`Deleted todo ${id}`)
    break;
  }
  default:
    console.log("Unknown command. Use: add, list, done, delete");
}