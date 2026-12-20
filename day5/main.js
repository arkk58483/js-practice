import {reverseString, isPalindrome, capitalize, truncate, countWords, isAnagram} from "./stringUtils.js";
import {add, mult, sq} from  "./mathUtils.js";

let nameString = "Hi I'm ARK.";
console.log(`Reverse of ${nameString} is ${reverseString(nameString)}`);
console.log(`"Race car" is palindrome: ${isPalindrome("Race car")}`);
console.log(`"hello world" -> ${capitalize("hello world")}`);
console.log(`"hello world" -> ${truncate("hello world", 3)}`);
console.log(`"  hi   there " has ${countWords("  hi   there ")} words`);
console.log(`Anagram of "listen" is "silent": ${isAnagram("listen", "silent")}`);
console.log("------");
console.log(`Square of 25 is ${sq(25)}`);
console.log(`12+35 ${add(12, 35)}`);
console.log(`12*35 ${mult(12, 35)}`);