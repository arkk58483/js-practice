"use strict";

// Part 2: Practice
// 1. Prototype chain by hand
const proto = () => {
    const animal = { eats: true, speak() { return "..."; } };
    const dog = { barks: true, __proto__: animal };

    // dog.barks: true; dog.eats: true (inherited from animal)
    console.log(`dog.barks: ${dog.barks}`);
    console.log(`dog.eats: ${dog.eats}`);
    // dog.speak(): ...
    console.log(`dog.speak(): ${dog.speak()}`);
    // Object.hasOwn(dog, "eats"): false (safe on null-prototype objects too)
    console.log(`Object.hasOwn(dog, "eats"): ${Object.hasOwn(dog, "eats")}`);
    // Object.getPrototypeOf(dog) === animal: true
    console.log(`Object.getPrototypeOf(dog) === animal: ${Object.getPrototypeOf(dog) === animal}`);
    /**
    * for...in vs Object.keys(dog):
    * - for...in: own + inherited enumerable string keys
    * - Object.keys: own enumerable string keys only
    */
    for (const key in dog) {
        console.log(`dog property: ${key}`);
    }
    console.log(`Object.keys(dog): ${Object.keys(dog)}`);
};

/**
 * What `new Fn(...args)` does:
 * 1. Creates a fresh empty object whose prototype is `Fn.prototype`.
 * 2. Runs `Fn` with `this` bound to that object.
 * 3. The constructor adds own properties to it.
 * 4. Returns the object automatically, unless `Fn` explicitly returns a different object.
 */
// 2. Constructor function (renamed to PersonFn to avoid shadowing class Person)
const constFunc = () => {
    function PersonFn(name) {
        this.name = name;
    }
    PersonFn.prototype.greet = function () {
        return `Hi, I'm ${this.name}`;
    };

    const p1 = new PersonFn("Sam");
    const p2 = new PersonFn("John");
    // true: both instances share one function reference on PersonFn.prototype.
    console.log(`p1.greet === p2.greet: ${p1.greet === p2.greet}`);

    function PersonOwnMethod(name) {
        this.name = name;
        // Trade-off: allocates a new function per instance instead of sharing one on the prototype.
        this.greet = function () {
            return `Hi, I'm ${this.name}`;
        };
    }
    const o1 = new PersonOwnMethod("Sam");
    const o2 = new PersonOwnMethod("John");
    console.log(`o1.greet === o2.greet: ${o1.greet === o2.greet}`); // false

    /**
    * In strict mode, calling PersonFn("x") without `new` leaves `this` as undefined,
    * so `this.name = name` throws TypeError (without strict mode, `this` would be globalThis).
    */
    try {
        console.log(`PersonFn("x"): ${PersonFn("x")}`);
    } catch (error) {
        console.error(`Error: ${error}`);
    }
};

// 3. Class version
class Person {
    constructor(name) {
        this.name = name;
    }
    greet() {
        return `Hi I'm ${this.name}.`;
    }
}
const perClssFunc = () => {
    console.log(`typeof Person: ${typeof Person}`); // function
    console.log(`Person.prototype.greet: ${Person.prototype.greet}`);
};

// Class hoisting check (TDZ, same as let/const)
const hoistCheck = () => {
    // Predicted: ReferenceError (Cannot access 'Later' before initialization)
    try {
        new Later();
    } catch (err) {
        console.log(err.name, err.message);
    }
    class Later {}
};

// 4. Inheritance
class Student extends Person {
    constructor(name, school) {
        super(name);
        this.school = school;
    }
    greet() {
        return `${super.greet()} I study in ${this.school} school`;
    }
}
const studClssFunc = () => {
    const student = new Student("Aarav", "St. Xavier's");
    console.log(student.greet());
    console.log(`student instanceof Person: ${student instanceof Person}`); // true
    // Verified separately: omitting `super()` in a derived constructor throws
    // ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor.
};

// 5. Getters, setters, static and 6. Private fields
class Account {
    static count = 0;
    #balance;
    constructor(balance = 0) {
        this.balance = balance;
        this.constructor.count += 1;
    }
    get balance() {
        return this.#balance;
    }
    set balance(value) {
        if (typeof value !== "number" || !Number.isFinite(value)) {
            throw new TypeError("Balance must be a finite number.");
        }
        if (value < 0) {
            throw new RangeError("Balance cannot be negative.");
        }
        this.#balance = value;
    }
    getBalance() {
        return this.#balance;
    }
    deposit(amount) {
        if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
            throw new RangeError("Deposit amount must be a positive finite number.");
        }
        this.#balance += amount;
        return this.#balance;
    }
    withdraw(amount) {
        if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
            throw new RangeError("Withdrawal amount must be a positive finite number.");
        }
        if (amount > this.#balance) {
            throw new RangeError("Insufficient funds.");
        }
        this.#balance -= amount;
        return this.#balance;
    }
    static fromJSON(text) {
        if (typeof text !== "string") {
            throw new TypeError("JSON input must be a string.");
        }

        const parsed = JSON.parse(text);

        if (
            parsed === null ||
            typeof parsed !== "object" ||
            Array.isArray(parsed) ||
            !Object.hasOwn(parsed, "balance")
        ) {
            throw new TypeError("JSON must represent an object with a balance property.");
        }

        return new this(parsed.balance);
    }
    toJSON() {
        return { balance: this.#balance };
    }
}
/**
 * Both closures and `#private` fields hide state for real, but a closure needs per-instance
 * methods, while `#private` fields let methods be shared on the prototype and play well with
 * `class`, `extends`, and `instanceof`.
 */
const accClssFunc = () => {
    const a = new Account(100);
    const b = new Account();
    console.log("Balance in Account A - ", a.balance); // 100
    console.log("Balance in Account B - ", b.getBalance()); // 0
    console.log(Account.count); // 2

    console.log("Deposit to Account A - ", a.deposit(50)); // 150
    console.log("Withdraw with Account A - ", a.withdraw(40)); // 110

    try {
        a.withdraw(500);
    } catch (err) {
        console.error(err.name, err.message);
    }
    try {
        a.deposit(-10);
    } catch (err) {
        console.error(err.name, err.message);
    }
    console.log("Balance in Account A - ", a.getBalance()); // 110

    // Setter rejects negative and non-finite values (e.g., NaN)
    for (const badBalance of [-50, NaN, Infinity]) {
        try {
            a.balance = badBalance;
        } catch (err) {
            console.error(badBalance, "->", err.name, err.message);
        }
    }
    console.log("Balance in Account A - ", a.balance); // 110

    // Private field access outside the class throws SyntaxError at parse/compile time
    try {
        new Function("acc", "return acc.#balance")(a);
    } catch (err) {
        console.error("Private field check ->", err.name, err.message);
    }

    try {
        new Account(-1);
    } catch (err) {
        console.error(err.name);
    }
    console.log("Number of Accounts - ", Account.count); // 2

    const json = JSON.stringify(a);
    const restored = Account.fromJSON(json);
    console.log("restored instanceof Account - ", restored instanceof Account); // true
    console.log("restored.getBalance() - ", restored.getBalance()); // 110
    console.log("Number of Accounts - ", Account.count); // 3

    for (const bad of ["not json", "{}", "[]", "null", "123"]) {
        try {
            Account.fromJSON(bad);
        } catch (err) {
            console.error(bad, "->", err.name);
        }
    }

    // Inherits static `count` (3) via prototype chain; `+= 1` creates an own `count` (4) on SavingsAccount.
    class SavingsAccount extends Account {}

    const s = SavingsAccount.fromJSON('{"balance":500}');
    console.log("s instanceof SavingsAccount - ", s instanceof SavingsAccount); // true
    console.log("Number of Savings Accounts - ", SavingsAccount.count); // 4
    console.log("Number of Accounts - ", Account.count); // 3
};

// 7. The this trap + fixes
const thisTrap = () => {
    class Counter {
        count = 0;
        inc() { this.count++; }
    }
    const c = new Counter();
    const fn = c.inc;
    try {
        fn();
    } catch (error) {
        console.error(`Error: ${error}`); // TypeError in strict mode
    }

    // Fix 1: bind receiver explicitly
    const bound = c.inc.bind(c);
    bound();
    console.log("bound c.count:", c.count); // 1

    /**
     * Fix 2: Class field initializers run once per instance during construction when `this` is
     * that instance, so the arrow function captures that `this` permanently and survives detachment.
     * Trade-off: allocates a new function per instance instead of sharing one on the prototype.
     */
    class Counter2 {
        count = 0;
        inc = () => { this.count++; };
    }
    const c2 = new Counter2();
    const fn2 = c2.inc;
    fn2();
    console.log("arrow field c2.count:", c2.count); // 1
};

// 8. Reshape your Day 6 code
class TodoList {
    #todos;
    #nextId;
    constructor(initialTodos = []) {
        this.#todos = initialTodos.map((todo) => ({ ...todo }));
        const maxId = initialTodos.reduce((max, todo) => (typeof todo.id === "number" && todo.id > max ? todo.id : max), 0);
        this.#nextId = maxId + 1;
    }
    add(title) {
        if (typeof title !== "string") {
            throw new TypeError("Todo title must be a string.");
        }
        const trimmed = title.trim();
        if (!trimmed) {
            throw new Error("Todo title cannot be empty.");
        }
        const newTodo = {
            id: this.#nextId++,
            title: trimmed,
            done: false,
            createdAt: new Date().toISOString(),
        };
        this.#todos = [...this.#todos, newTodo];
        return { ...newTodo };
    }
    complete(id) {
        let updated = null;
        this.#todos = this.#todos.map((todo) => {
            if (todo.id !== id) return todo;
            updated = { ...todo, done: true };
            return updated;
        });
        return updated ? { ...updated } : null;
    }
    remove(id) {
        const before = this.#todos.length;
        this.#todos = this.#todos.filter((todo) => todo.id !== id);
        return this.#todos.length < before;
    }
    list(filter = "all") {
        let filtered = this.#todos;
        if (filter === "done") {
            filtered = this.#todos.filter((todo) => todo.done);
        } else if (filter === "pending") {
            filtered = this.#todos.filter((todo) => !todo.done);
        } else if (filter !== "all") {
            throw new RangeError(`Unknown filter: ${filter}`);
        }
        return filtered.map((todo) => ({ ...todo }));
    }
}
/**
 * Pure functions are easier to test because you pass inputs in and assert directly on the
 * returned value without wiring up instance setup or cleaning mutated fields. They also fit
 * React's immutable updates better because calling `setState` with the same `TodoList` reference
 * after `add()` skips a re-render unless you create a new wrapper instance.
 */
const todoListClssFunc = () => {
    const todos = new TodoList();
    const first = todos.add("  Buy milk  ");
    const second = todos.add("Ship release notes");
    todos.complete(first.id);

    console.log(todos.list("all"));
    console.log(todos.list("done"));
    console.log(todos.list("pending"));

    const removed = todos.remove(first.id);
    console.log("First item removed - ", removed); // true

    const seeded = new TodoList([
        { id: 10, title: "Existing task", done: false, createdAt: "2027-01-01T00:00:00.000Z" },
    ]);
    const next = seeded.add("Follow up");
    console.log("next.id - ", next.id); // 11

    const snapshot = todos.list("all");
    snapshot[0].title = "Mutated externally";
    console.log("First Title - ", todos.list("all")[0].title); // "Ship release notes"

    try {
        todos.add("   ");
    } catch (err) {
        console.error(err.message);
    }

    try {
        todos.list("invalid");
    } catch (err) {
        console.error(err.message);
    }
};

// Part 3: ES6+ review
const es6Func = () => {
    const user = { name: "Maya" };
    const city = user?.address?.city;

    const unreadCount = 0;
    // A count of 0 is a valid value; || treats 0 as falsy and replaces it with 10, while ?? only falls back on null/undefined.
    const badgeWithOr = unreadCount || 10;
    const badgeWithNullish = unreadCount ?? 10;

    const baseCounts = { a: 1, b: 2 };
    const doubledCounts = Object.fromEntries(Object.entries(baseCounts).map(([key, value]) => [key, value * 2]));

    const rawTags = ["js", "node", "js", "ts"];
    const uniqueTags = [...new Set(rawTags)];

    const words = ["go", "stop", "go"];
    const wordCounts = new Map();
    for (const word of words) {
        wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
    }

    const nested = [[1, 2], [3]];
    const lastGroup = nested.at(-1);
    const flatNums = nested.flat();
    const doubledPairs = flatNums.flatMap((n) => [n, n * 2]);

    function formatProfile({ name = "Guest", role = "member" } = {}, prefix = "User") {
        return `${prefix}: ${name} (${role})`;
    }
    const profileSummary = formatProfile({ name: "Liam" });

    console.log({
        city,
        badgeWithOr,
        badgeWithNullish,
        doubledCounts,
        uniqueTags,
        wordCounts: Object.fromEntries(wordCounts),
        lastGroup,
        flatNums,
        doubledPairs,
        profileSummary,
    });
};

// Challenge
class EventEmitter {
    // Intentional: Set deduplicates identical listener references (unlike Node's EventEmitter, which allows duplicates).
    #listeners = new Map();

    on(event, fn) {
        if (!this.#listeners.has(event)) {
            this.#listeners.set(event, new Set());
        }
        this.#listeners.get(event).add(fn);
        return this;
    }
    off(event, fn) {
        const eventListeners = this.#listeners.get(event);
        if (!eventListeners) {
            return this;
        }
        eventListeners.delete(fn);
        if (eventListeners.size === 0) {
            this.#listeners.delete(event);
        }
        return this;
    }
    emit(event, ...args) {
        const eventListeners = this.#listeners.get(event);
        if (!eventListeners || eventListeners.size === 0) {
            return false;
        }
        for (const fn of [...eventListeners]) {
            fn(...args);
        }
        return true;
    }
}

const challngFunc = () => {
    const bus = new EventEmitter();
    function onOrderCreated(order) {
        console.log("Order created:", order.id);
    }
    bus
        .on("order:created", onOrderCreated)
        .on("order:created", (order) => console.log("Analytics:", order.total));

    const emitted = bus.emit("order:created", { id: 101, total: 49.99 });
    console.log("emit - ", emitted);

    bus.off("order:created", onOrderCreated);
    console.log(bus.emit("order:created", { id: 102, total: 19.99 }));
};

const tasks = [
    { name: "proto", run: proto },
    { name: "constFunc", run: constFunc },
    { name: "perClssFunc", run: perClssFunc },
    { name: "hoistCheck", run: hoistCheck },
    { name: "studClssFunc", run: studClssFunc },
    { name: "accClssFunc", run: accClssFunc },
    { name: "thisTrap", run: thisTrap },
    { name: "todoListClssFunc", run: todoListClssFunc },
    { name: "es6Func", run: es6Func },
    { name: "Challenge", run: challngFunc },
];
async function runTasks(list = tasks) {
    for (const task of list) {
        console.log(`\n=== ${task.name || "task"} ===`);
        await task.run();
    }
}
runTasks().catch(console.error);