const addTodo = (todos, title) => {
  const id = Math.max(0, ...todos.map((todo) => todo.id)) + 1;
  const newTodo = {
    id,
    title: title.trim(),
    done: false,
    createdAt: new Date().toISOString(),
  };
  return [...todos, newTodo];
};
const completeTodo = (todos, id) => todos.map((todo) => todo.id === id ? { ...todo, done: true } : todo); // check if a todo already exists
const deleteTodo = (todos, id) => todos.filter((todo) => todo.id != id);
const listTodos = (todos, filter = "all") => {
  if (filter === "done") return todos.filter((todo) => todo.done);
  if (filter === "pending") return todos.filter((todo) => !todo.done);
  return todos;
};

export {addTodo, completeTodo, deleteTodo, listTodos};