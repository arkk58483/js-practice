"use strict";

// 1. Rewrite with async/await
const getUserPromise = (id) =>
  new Promise((resolve, reject) => {
    if (id <= 0) {
      return setTimeout(() => reject(new Error("Invalid id")), 0);
    }
    setTimeout(() => resolve({ id, name: "User" + id }), 1000);
  });

const loadThree = async() => {
  const u1 = await getUserPromise(1);
  const u2 = await getUserPromise(2);
  const u3 = await getUserPromise(3);
  console.log("Seq users:", [u1, u2, u3]);
};
const loadThree2 = async() => {
  const users = await Promise.all([getUserPromise(1), getUserPromise(2), getUserPromise(3)]);
  console.log("Parallel users:", users);
};
const loadOne = async (id = -1) => {
  try {
    const user = await getUserPromise(id);
    console.log("Loaded:", user);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    console.log("Done");
  }
};

// 2. First fetch
const firstFetch = async () => {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/users/1");
    console.log(`Status: ${response.status}\nOk:${response.ok}\nHeader:${response.headers.get('Content-Type')}`);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const user = await response.json();
    const {name, email, address} = user;
    console.log(`Name: ${name}\nEmail: ${email}\nCity: ${address.city}`);
  } catch (error) {
    console.error(`Fetch error: ${error.name}: ${error.message}`);
  }
};

// 3. fetch doesn't throw on 404
/**Output -
 * Status: 404
 * Ok: false
 * Caught: HTTP error 404 (thrown by the guard, not by fetch() itself)
  */
const fetchMissingUser = async () => {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/users/9999");
    console.log(`Status: ${response.status}\nOk:${response.ok}`);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
  } catch (error) {
    console.error(`Caught: ${error.name}: ${error.message}`);
  }
};

const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, options);
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return { status: response.status, data: await response.json() };
};
// Prediction: Good URL succeeds; 404 URL throws Error "HTTP 404"; Bad domain rejects in fetch(). [ADDED prediction comment]
const runTests = async () => {
  const cases = [
    { label: "Good URL", url: "https://jsonplaceholder.typicode.com/todos/1" },
    { label: "404 URL", url: "https://jsonplaceholder.typicode.com/todos/99999999" },
    { label: "Bad domain", url: "https://this-does-not-exist-xyz.invalid" },
  ];

  for (const { label, url } of cases) {
    try {
      const {data} = await fetchJson(url);
      console.log(`${label}: OK`, data);
    } catch (err) {
      console.error(`${label}: ${err.name}: ${err.message}`, err.cause ?? "");
    }
  }
};

// 4. Await mistakes (predict, then run)
// omits await on fetchJson's own Promise (response.json() is separate inside it).
/**Shows - Promise { <pending> }.
 * Calling an async function without await gives you the Promise, not the value.
 * */
const mistakeFunc = () => console.log(fetchJson("https://jsonplaceholder.typicode.com/todos/1"));

const ids = [1, 2, 3];
// The broken version
// Prediction: "before", "after", then "got ..." logs (order not guaranteed; may appear in order).
/** Reason 
 * forEach ignores the promises returned by its async callbacks, so the loop finishes and logs "after" before the fetches settle.
 * fetch() resolves on HTTP 404 rather than rejecting, so fetchJson must throw explicitly on !response.ok to trigger catch.
*/
const brkVer = () => {
  console.log("before");
  ids.forEach(async (id) => {
    const { data: user } = await fetchJson(`https://jsonplaceholder.typicode.com/users/${id}`);
    console.log("got", user.name);
  });
  console.log("after");
};

// Fix 1: for...of with await (sequential)
// Prediction: "before", users 1..3 in order, then "after".
// Best When - Rate limits, strict ordering, or dependent calls
const fix1Ver = async() => {
  console.log("before");
  for (const id of ids) {
    const { data: user } = await fetchJson(`https://jsonplaceholder.typicode.com/users/${id}`);
    console.log("got", user.name);
  }
  console.log("after");
};

// Fix 2: Promise.all with map (parallel)
// Prediction: "before", all fetches run concurrently, then "got ..." and "after".
// Best When - Independent reads where lower latency matters
const fix2Ver = async() => {
  console.log("before");
  const users = await Promise.all(ids.map((id) => fetchJson(`https://jsonplaceholder.typicode.com/users/${id}`)));
  users.forEach(({ data: user }) => console.log("got", user.name));
  console.log("after");
};

// 5. Sequential vs parallel
const urls = [1, 2, 3, 4, 5].map((id) => `https://jsonplaceholder.typicode.com/users/${id}`);

const seqFunc = async (label = "Seq") => {
  console.time(label);
  const names = [];
  for (const [index, url] of urls.entries()) {
    const { data: user } = await fetchJson(url);
    console.log(`User ${index + 1} -`, user.name);
    names.push(user.name);
  }
  console.timeEnd(label);
  return names;
};

const parallFunc = async (label = "Parallel") => {
  console.time(label);
  const results = await Promise.all(urls.map((url) => fetchJson(url)));
  console.timeEnd(label);
  const names = results.map((r) => r.data.name);
  console.log(`${label} names:`, names);
  return names;
};

// Prediction: Parallel runs are generally faster than sequential runs (cache may skew later runs).
const runComparison = async () => {
  await parallFunc("Parallel #1");
  await seqFunc("Seq #1");
  await parallFunc("Parallel #2");
  await seqFunc("Seq #2");
};

// 6. POST
const createPost = async (title, body, userId = 1, headers = { "Content-Type": "application/json" }) => {  
  const response = await fetchJson("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers,
    body: JSON.stringify({ title, body, userId }),
  });
  return response;
};
const postFetch = async () => {
  // Prediction: 201 Created with echoed post payload and id: 101.
  try {
    const { status, data } = await createPost("My first post", "Hello from fetch");
    console.log("POST /posts:", status, data);
  } catch (err) {
    console.error(`Failed to create post: ${err.name}: ${err.message}`);
  }
  // Prediction: 404, ok: false (JSONPlaceholder does not persist synthetic POSTs).
  try {
    const after = await fetch("https://jsonplaceholder.typicode.com/posts/101");
    console.log("GET /posts/101 status:", after.status, "ok:", after.ok);
  } catch (err) {
    console.error(`GET /posts/101 error: ${err.name}: ${err.message}`);
  }

  // Prediction: still 201, but the body is NOT parsed, so only { id: 101 } comes back.
  // A 2xx status does not mean the server understood your data.
  try {
    const { status, data } = await createPost("No header post", "Body without Content-Type", 1, {});
    console.log("POST without Content-Type:", status, data);
  } catch (err) {
    console.error(`POST without Content-Type failed: ${err.name}: ${err.message}`);
  }

  // Prediction: Throws HTTP 404 with status 404.
  try {
    await fetchJson("https://jsonplaceholder.typicode.com/postz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Bad endpoint" }),
    });
  } catch (err) {
    console.error(`POST /postz error: ${err.status}: ${err.name}: ${err.message}`);
  }
};

// 7. Weather data layer (no API key needed, uses Open-Meteo)
const getCoordinates = async (city) => {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set('name', city);
  url.searchParams.set("count", "1");
  const {data} = await fetchJson(url);
  if (!Array.isArray(data.results) || data.results.length === 0) throw new Error("City not found");
  const match = data.results[0]
  return { name: match.name, latitude: match.latitude, longitude: match.longitude };
};
const getWeather = async (lat, lon) => {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set('latitude', lat);
  url.searchParams.set('longitude', lon);
  url.searchParams.set("current", "temperature_2m,wind_speed_10m");
  const {data} = await fetchJson(url);
  if (!data.current) throw new Error("Weather data unavailable");
  return data.current;
};
const getWeatherForCity = async (city) => {
  const coordinates = await getCoordinates(city);
  const weather =  await getWeather(coordinates.latitude, coordinates.longitude);
  return { city: coordinates.name, temperature: weather.temperature_2m, wind: weather.wind_speed_10m };
};
// Prediction: London, New York, and Jamshedpur return weather objects; "asdfghjk" throws "City not found".
const runWeatherTests = async () => {
  const cities = ["London", "New York", "Jamshedpur", "asdfghjk"];
  for (const city of cities) {
    try {
      const weather = await getWeatherForCity(city);
      console.log(weather);
    } catch (err) {
      console.error(`${city}: ${err.message}`);
    }
  }
};

// Challenge
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Retry only on 5xx, network errors, and timeouts/aborts (4xx returns false).
const isRetryableError = (error) => {
  if (typeof error?.status === "number") {
    return error.status >= 500;
  }
  // Note: also catches local bugs without a status (e.g., TypeError); narrow in production.
  return true;
};
const retry = async (fn, times, delayMs = 0) => {
  if (times < 1) {
    throw new RangeError("times must be at least 1");
  }
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (error) {
      if (!isRetryableError(error) || i >= times) {
        throw error;
      }
      if (delayMs > 0) {
        await sleep(delayMs);
      }
    }
  }
};

const fetchWithRetry = async (url, { times = 3, delayMs = 500, timeoutMs = 2000 } = {}) =>
  retry(
    () => fetchJson(url, { signal: AbortSignal.timeout(timeoutMs) }),
    times,
    delayMs
  );

// Prediction: Times out after ~2s per attempt (TimeoutError / DOMException) and fails after 2 tries. [ADDED prediction comment]
const runRetry = async (url) => {
  try {
    const res = await fetchWithRetry(url, {
      times: 2,
      delayMs: 200,
      timeoutMs: 2000,
    });
    console.log(res.status);
  } catch (err) {
    console.log({
      isDomException: err instanceof DOMException,
      name: err.name,
      code: err.code,
      status: err.status,
      message: err.message,
      cause: err.cause,
    });
  }
};

const makeFlaky = () => {
  let calls = 0;
  return async () => {
    calls++;
    if (calls < 3) throw new Error(`fail ${calls}`);
    return `ok after ${calls} calls`;
  };
};

const tasks = [
  { name: "loadThree", run: loadThree },
  { name: "loadThree2", run: loadThree2 },
  { name: "loadOne", run: loadOne },
  { name: "firstFetch", run: firstFetch },
  { name: "fetchMissingUser", run: fetchMissingUser },
  { name: "runTests", run: runTests },
  { name: "mistakeFunc", run: mistakeFunc },
  { name: "brkVer", run: async () => { brkVer(); await sleep(2000); } },
  { name: "fix1Ver", run: fix1Ver },
  { name: "fix2Ver", run: fix2Ver },
  { name: "runComparison", run: runComparison },
  { name: "postFetch", run: postFetch },
  { name: "runWeatherTests", run: runWeatherTests },
  { name: "runRetry", run: () => runRetry("https://httpbin.org/delay/5")},
  { name: "retry", run: async () => console.log(await retry(makeFlaky(), 3, 100)) },
];
async function runTasks(list = tasks) {
  for (const task of list) {
    console.log(`\n=== ${task.name || "task"} ===`);
    await task.run();
  }
}
runTasks().catch(console.error);