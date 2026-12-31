export const addTodo = (todos, title) => [
  ...todos,
  { id: crypto.randomUUID(), title: title.trim(), done: false, createdAt: new Date().toISOString() },
];

export const toggleTodo = (todos, id) =>
  todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));

export const deleteTodo = (todos, id) => todos.filter((t) => t.id !== id);

export const editTodo = (todos, id, title) =>
  todos.map((t) => (t.id === id ? { ...t, title: title.trim() } : t));

export const clearDone = (todos) => todos.filter((t) => !t.done);

export const filterTodos = (todos, filter) => {
  if (filter === "active") return todos.filter((t) => !t.done);
  if (filter === "done") return todos.filter((t) => t.done);
  return todos;
};