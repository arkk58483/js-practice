"use strict";

/*
 * A closure happens when an inner function remembers and can still use the variables 
 * from its outer function, even after that outer function has finished running. 
 * Because it holds onto the live variables themselves rather than a frozen copy, 
 * the inner function can keep reading and updating private data over time (like a counter or bank balance).
 */

// 1. Scope
// ReferenceError - as a, b and c do not exist outside if
try {
    if (true) {
        let a = 5, b = 10;
        const c = 'hi';
    }
    console.log(a,b,c);
} catch(err){
    console.log(err);
}

// will show undefined - var declarations are hoisted to the top of the function or file
// so k is defined with value undefined
// this should have never happened as it was never meant to be seen by someone outside the block
try {
    if(false){
        var k = 30;
    }
    console.log(k); 
} catch(err){
    console.log(err);
}

const x = 'outer';
function fun(){
    const x = 'inner';
    console.log(x); //will show inner
}
console.log(x); // will show outer
fun(); // will show inner

// 2. Hoisting
try {
    console.log(a1); // undefined - the declaration is hoisted, the assignment isn't
    var a1 = 5;
} catch(err){
    console.log(err);
}
/**
 * ReferenceError - cannot access b1 at this point
 * let is registered at the top of the block but can't be touched until its line runs.
 * That gap is called the temporal dead zone.
 */
try {
    console.log(b1);
    let b1 = 5;
} catch(err){
    console.log(err);
}

try {
    sayHi(); // prints hi - function declarations are hoisted whole, body included
    function sayHi() { console.log("hi"); }
} catch(err){
    console.log(err);
}

try {
    sayHello(); // TypeError: sayHello is not a function - only the var is hoisted, as undefined, and you can't call undefined
    var sayHello = function () { console.log("hello"); };
} catch(err){
    console.log(err);
}

// 3. Closures
// Write makeCounter() that returns a function. Each call to the returned function gives 1, 2, 3...
function makeCounter() {
    let count = 0;
    return function(){
        return count ++;
    }
}
const count1 = makeCounter(), count2 = makeCounter();
console.log(count1()); // 0
console.log(count1()); // 1
console.log(count1()); // 2
console.log(count1()); // 3
console.log(count2()); // 0

function makeCounter1() {
    let count = 0;
    return function(){
        return ++count;
    }
}
const count3 = makeCounter1(), count4 = makeCounter1();
console.log(count3()); // 1
console.log(count3()); // 2
console.log(count3()); // 3
console.log(count3()); // 4
console.log(count4()); // 1

// shows shadowing
let counter = 0;
function counterFunc(){
    let counter = 5;
    console.log(counter);
}
console.log(counter); // 0
counterFunc(); //5

// Write makeMultiplier(n) so const double = makeMultiplier(2) gives double(5) === 10
function makeMultiplier(b){
    return function(a){
        return a*b;
    }
}
const double = makeMultiplier(2);
console.log('double(5) === 10', (double(5) === 10));

function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}
const initialize = once(() => {
    console.log("Running!");
    return 5;
});
console.log(initialize()); // Logs "Running!", returns 5
console.log(initialize()); // returns only 5, and not Logs "Running!" - as function was already called once

// 4. The classic loop bug
/**gives
 * 3
 * 3
 * 3
 * var is funtion scoped - i.e. JavaScript creates only one i variable in memory that gets overwritten on each loop
 * With var, there is one i for the whole loop.
 * All three callbacks close over that same variable, and by the time the timers fire (after the loop has finished) it holds 3.
 */
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
/**gives
 * 0
 * 1
 * 2
 * let is blocked scope - i.e. JavaScript creates a brand-new, separate i variable in memory for each pass through the loop
 * With let, each iteration gets its own i, so each callback closes over a different variable that still holds 0, 1, or 2.
 */
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}

// 5. Private state
function createBankAccount(initial) {
    let balance = initial;
    const assertAmount = (val) => {
        if (typeof val !== "number" || !Number.isFinite(val) || val <= 0) {
            throw new Error("Amount must be a positive number");
        }
    };
    const deposit = (val) => {
        assertAmount(val);
        if(val>0){
            balance+=val;
            return balance;
        }
    }, 
    withdraw = (val) => {
        assertAmount(val);
        if(val>0){
            if(val<=balance){
                balance-=val;
                return balance;
            } else {throw new Error("Withdrawal amount must be less than or equal to balance");}
        }
    };
    function getBalance(){
        return balance;
    }
    return { deposit, withdraw, getBalance };
}
const account = createBankAccount(100);
console.log(account.balance); // undefined - Reading a missing property on an object just gives undefined.
console.log(Object.keys(account)); // shows deposit, withdraw, getBalance
account.balance = 1000000;
// shows 100 - as balance is a variable in createBankAccount function and account.balance is a property 
console.log(account.getBalance());

// Challenge
const memoize = (fn) => {
  const cache = new Map();
  return (n) => {
    if (cache.has(n)) return cache.get(n);
    const result = fn(n);
    cache.set(n, result);
    return result;
  };
};

const slowSquare = (n) => {
  console.log(`Computing square for ${n}...`);
  return n * n;
};

const fastSquare = memoize(slowSquare);

console.log(fastSquare(9)); // Logs: "Computing square for 9..." then 81
console.log(fastSquare(9)); // Logs: 81 (skips the computation!)