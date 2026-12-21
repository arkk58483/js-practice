import fs from 'node:fs';

const FILE = "./todos.json";

const loadTodos = () => {
    if (!fs.existsSync(FILE)) return [];
    const text = fs.readFileSync(FILE, "utf8");
    return JSON.parse(text);
};

const saveTodos = (todos) => fs.writeFileSync(FILE, JSON.stringify(todos, null, 2));

export {loadTodos, saveTodos};