import { save, load, createStore } from "./storage.js";

// 2. Test with an Object
const userProfile = { username: "dev_alex", darkMode: true, level: 5 };
save("profile", userProfile);
console.log("Loaded Object:", load("profile", {}));

// 3. Test with an Array
const todoList = ["Learn localStorage", "Build helpers", "Check DevTools"];
save("todos", todoList);
console.log("Loaded Array:", load("todos", []));

// 4. Test with a Missing Key (uses the fallback)
const missingData = load("nonExistentKey", { status: "default fallback" });
console.log("Loaded Missing Key:", missingData);

// Quick persistence check (reload the page to verify 1 -> 2)
const store = createStore("counter", 0);
store.set((n) => n + 1);
console.log(store.get()); // 1 on first load, 2 on the next