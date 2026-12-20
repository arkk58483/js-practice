import {reverseString, isPalindrome, capitalize, truncate, countWords, isAnagram} from "./stringUtils.js";
import sq, { add, mult } from "./mathUtils.js";

const nameString = "Hi I'm ARK."; // changed type to const as value is not changing
console.log(`Reverse of ${nameString} is ${reverseString(nameString)}`);
console.log(`"Race car" is palindrome: ${isPalindrome("Race car")}`);
console.log(`"hello world" -> ${capitalize("hello  world")}`);
console.log(`"hi  there" -> ${capitalize("hi  there")}`);
console.log(`"hello world" -> ${truncate("hello world", 3)}`);
console.log(`"hi" -> ${truncate("hi", 10)}`);
console.log(`"  hi   there " has ${countWords("  hi   there ")} words`);
console.log(`Anagram of "listen" is "silent": ${isAnagram("listen", "silent")}`);
console.log("------");
console.log(`Square of 25 is ${sq(25)}`);
console.log(`12+35 ${add(12, 35)}`);
console.log(`12*35 ${mult(12, 35)}`);