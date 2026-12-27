/** 
 * 1) Callback hell: Deeply nested callbacks make control flow hard to read, trace, and maintain, and force repetitive error checks at every level.
 * 2) Promise.all rejection: It rejects immediately with the first error, while the underlying promises still keep running in the background because
 *  JavaScript promises cannot be canceled by the combinator.
 * 3) Exercise 6 (undefined): The first .then() callback does not return the getUserPromise(2) promise, so the chained promise resolves to undefined and passes that to the next .then().
*/

"use strict";

const wait = (ms, callback) => setTimeout(callback, ms);
const waitPromise = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getUser = (id, callback) => {
  if (id <= 0) {
    return setTimeout(() => callback(new Error("Invalid id")), 0);
  }
  setTimeout(() => callback(null, { id, name: "User" + id }), 1000);
};

// Promisifying: wrap an error-first callback API in a Promise so completion is awaitable.
const getUserFromCallbackPromise = (id) =>
  new Promise((resolve, reject) => {
    getUser(id, (err, user) => (err ? reject(err) : resolve(user)));
  });

const getUserPromise = (id) =>
  new Promise((resolve, reject) => {
    if (id <= 0) {
      return setTimeout(() => reject(new Error("Invalid id")), 0);
    }
    setTimeout(() => resolve({ id, name: "User" + id }), 1000);
  });

const tasks = [
  // Prediction:
  // - "callback invalid: Invalid id" logs almost immediately (~0ms).
  // - "wait done" logs after ~1s.
  // - "callback user1", "callback user2", and "callback user3" log sequentially (~3s total).
  // - Callback-hell shape (before):
  //   getUser(1, (err, user1) => {
  //     if (err) return console.error(err.message);
  //     console.log(user1);
  //     getUser(2, (err, user2) => {
  //       if (err) return console.error(err.message);
  //       console.log(user2);
  //       getUser(3, (err, user3) => {
  //         if (err) return console.error(err.message);
  //         console.log(user3);
  //       });
  //     });
  //   });
  async function callbacks() {
    const waitDone = new Promise((resolve) =>
      wait(1000, () => {
        console.log("wait done");
        resolve();
      })
    );

    const invalidCheck = getUserFromCallbackPromise(-1).catch((err) => {
      console.error("callback invalid:", err.message);
    });

    // After (promisified chain) so the task can still be awaited without a hardcoded timer:
    const chainPromise = getUserFromCallbackPromise(1)
      .then((user1) => {
        console.log("callback user1:", user1);
        return getUserFromCallbackPromise(2);
      })
      .then((user2) => {
        console.log("callback user2:", user2);
        return getUserFromCallbackPromise(3);
      })
      .then((user3) => {
        console.log("callback user3:", user3);
      })
      .catch((err) => {
        console.error(err.message);
      });

    await Promise.all([waitDone, invalidCheck, chainPromise]);
  },

  // Prediction:
  // - After ~1s: "Found: { id: 1, name: 'User1' }".
  // - Almost immediately (~0ms): "Error: Invalid id".
  async function promises() {
    console.log("Found:", await getUserPromise(1));

    try {
      await getUserPromise(-5);
    } catch (err) {
      console.error("Error:", err.message);
    }
  },

  // Prediction:
  // - Both the .then() chain and async/await version log User1, User2, User3 (~3s each), then their labeled "finished".
  // - The boom chain logs "caught: boom" then "after catch" (skipping "skipped?"), because throw jumps to .catch() which recovers into a resolved promise.
  // - .finally() receives no arguments and runs for cleanup regardless of success or error.
  async function chaining() {
    console.log("--- .then() chain ---");
    await getUserPromise(1)
      .then((u1) => {
        console.log(u1);
        return getUserPromise(2);
      })
      .then((u2) => {
        console.log(u2);
        return getUserPromise(3);
      })
      .then((u3) => console.log(u3))
      .catch((err) => console.error("Error:", err.message))
      .finally(() => console.log("finished (.then chain)"));

    console.log("--- async/await equivalent ---");
    try {
      const u1 = await getUserPromise(1);
      console.log(u1);
      const u2 = await getUserPromise(2);
      console.log(u2);
      const u3 = await getUserPromise(3);
      console.log(u3);
    } catch (err) {
      console.error("Error:", err.message);
    } finally {
      console.log("finished (async/await)");
    }

    await Promise.resolve(1)
      .then((x) => x + 1)
      .then(() => {
        throw new Error("boom");
      })
      .then((x) => console.log("skipped?", x))
      .catch((err) => console.log("caught:", err.message))
      .then(() => console.log("after catch"));
  },

  // Prediction:
  // - concurrent (Promise.all): ~1000ms.
  // - sequential (chained): ~3000ms.
  // - all (with rejection): ~0ms, rejects with "Invalid id" and discards the other two results.
  // - allSettled: ~1000ms, returns status objects for all three without triggering catch.
  // - race: "Race winner: 100ms finished".
  async function combinators() {
    console.time("concurrent (Promise.all)");
    await Promise.all([getUserPromise(1), getUserPromise(2), getUserPromise(3)]);
    console.timeEnd("concurrent (Promise.all)");

    console.time("sequential (chained)");
    await getUserPromise(1);
    await getUserPromise(2);
    await getUserPromise(3);
    console.timeEnd("sequential (chained)");

    console.time("all (with rejection)");
    try {
      console.log(await Promise.all([getUserPromise(-1), getUserPromise(1), getUserPromise(2)]));
    } catch (err) {
      console.error("Promise.all error:", err.message);
    } finally {
      console.timeEnd("all (with rejection)");
    }

    console.time("allSettled");
    const settled = await Promise.allSettled([getUserPromise(-1), getUserPromise(1), getUserPromise(2)]);
    console.log("Promise.allSettled:", settled);
    console.timeEnd("allSettled");

    const labelAfter = (ms) => waitPromise(ms).then(() => `${ms}ms finished`);
    const winner = await Promise.race([labelAfter(500), labelAfter(100)]);
    console.log("Race winner:", winner);
  },

  // Prediction:
  // - Output: 1 sync, 4 sync, 3 promise, 2 timeout.
  // - Reason: Synchronous code runs first, microtasks (Promise.resolve().then) drain next, and macrotasks (setTimeout) run after.
  async function ordering() {
    console.log("1 sync");
    const timer = new Promise((resolve) =>
      setTimeout(() => {
        console.log("2 timeout");
        resolve();
      }, 0)
    );
    Promise.resolve().then(() => console.log("3 promise"));
    console.log("4 sync");
    await timer;
  },

  // Prediction:
  // - Missing return logs undefined because the first .then() callback does not return the getUserPromise(2) promise, so the chained promise resolves to undefined and passes that to the next .then().
  // - Fixed version logs { id: 2, name: "User2" } because returning the promise chains its resolved value.
  async function mistake() {
    const missingReturn = await getUserPromise(1)
      .then(() => {
        getUserPromise(2); // intentional missing return
      })
      .then((result) => result);
    console.log("missing return:", missingReturn); // undefined

    const fixed = await getUserPromise(1).then(() => getUserPromise(2));
    console.log("with return:", fixed); // { id: 2, name: "User2" }
  },

  // Prediction:
  // - Times out after ~200ms and logs "timeout test: Timed out", while finally clears timerId.
  async function timeoutDemo() {
    async function timeout(promise, ms) {
      let timerId;
      const timer = new Promise((_, reject) => {
        timerId = setTimeout(() => reject(new Error("Timed out")), ms);
      });

      try {
        return await Promise.race([promise, timer]);
      } finally {
        clearTimeout(timerId);
      }
    }

    try {
      await timeout(waitPromise(1000), 200);
    } catch (err) {
      console.error("timeout test:", err.message);
    }
  },
];

async function runTasks(list = tasks) {
  for (const task of list) {
    console.log(`\n=== ${task.name || "task"} ===`);
    await task();
  }
}

runTasks().catch(console.error);