"use strict";

const predFunc = () => {
    console.log("A");
    setTimeout(() => console.log("B timeout"), 0);
    Promise.resolve().then(() => console.log("C promise"));
    queueMicrotask(() => console.log("D microtask"));
    (async () => {
    console.log("E inside async");
    await null;
    console.log("F after await");
    })();
    console.log("G");
};
/**Output - 
 * A
 * E inside async
 * G
 * C promise
 * D microtask
 * F after await
 * B timeout
 */

const nestFunc = () => {
    console.log("A");
    setTimeout(() => {
        console.log("B");
        Promise.resolve().then(() =>  console.log("C"))
    }, 1000);
    Promise.resolve().then(() => setTimeout(() => console.log("D"), 0));
    console.log("E");
};
/**Output
 * A
 * E
 * D
 * B
 * C
 */

/**
 * The event loop completely drains the microtask queue before rendering or taking the next macrotask,
 *  so a self-feeding microtask loop starves the browser forever, whereas `setTimeout` schedules macrotasks
 *  across turns that let rendering and input events run in between.
 */

const safeParse = (text, fallback = null) => {
    if (typeof text !== "string") {
        return fallback;
    }
    try {
        return JSON.parse(text);
    } catch {
        return fallback;
    }
};
const jsonEdgeCaseFunc = () => {
  // => '{"c":"1970-01-01T00:00:00.000Z","d":null,"e":[null]}'
  console.log(JSON.stringify({ a: undefined, b: () => 1, c: new Date(0), d: NaN, e: [undefined] }));
  try {
    JSON.parse("{'a': 1}");
  } catch (err) {
    console.log(err.name, err.message); // => SyntaxError
  }
  console.log(JSON.parse(JSON.stringify(new Map([[1, 2]])))); // => {}
  console.log(safeParse("{'a': 1}", "fallback"), safeParse('{"a":1}'), safeParse(null, []));
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tasks = [
  { name: "predFunc", run: predFunc },
  { name: "nestFunc", run: nestFunc },
  { name: "jsonEdgeCaseFunc", run: jsonEdgeCaseFunc },
];
async function runTasks(list = tasks) {
  for (const task of list) {
    console.log(`\n=== ${task.name || "task"} ===`);
    await task.run();
    await sleep(1500); // let timers from this task finish
  }
}
runTasks().catch(console.error);