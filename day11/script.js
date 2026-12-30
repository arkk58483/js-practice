/**
 * localStorage only stores strings, so I convert data with JSON.stringify before saving and JSON.parse after loading,
 *  otherwise numbers come back as strings and objects become "[object Object]". 
 */
// 1. Safe helpers
const safeParse = (raw, fallback = null, label = "value") => {
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to parse ${label}, returning fallback.`, err);
    return fallback;
  }
};

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to save "${key}":`, err);
  }
};

const load = (key, fallback = null) => {
  const raw = localStorage.getItem(key);
  // If the key doesn't exist, getItem returns null
  return raw === null ? fallback : safeParse(raw, fallback, `"${key}"`);
};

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

// Challenge: store with single-source parsing
function createStore(key, initial) {
  const raw = localStorage.getItem(key);
  let state = raw === null ? initial : safeParse(raw, initial, `store "${key}"`);

  return {
    get() {
      return state;
    },
    set(next) {
      // Always pass a new array/object so mutations go through set() and persist
      state = typeof next === "function" ? next(state) : next;
      save(key, state);
      return state;
    },
  };
}

// Quick persistence check (reload the page to verify 1 -> 2)
const store = createStore("counter", 0);
store.set((n) => n + 1);
console.log(store.get()); // 1 on first load, 2 on the next