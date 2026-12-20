"use strict";

const reverseString = (str) => str.split('').reverse().join('');
const isPalindrome = (str) => { // improved function
  const cleaned = str.toLowerCase().replaceAll(" ", "");
  return cleaned === [...cleaned].reverse().join("");
};
const capitalize = (str) => str.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" "); // improved to fix two consecutive spaces error
const truncate = (str, max) => str.length > max ? str.slice(0, max) + "..." : str; // improved function
const countWords = (str) => str.trim().split(/\s+/).filter((element) => element !== '').length; // used regex to improve
const normalize = (s) => [...s.toLowerCase().replaceAll(" ", "")].sort().join(""); //helper function
const isAnagram = (a, b) => normalize(a) === normalize(b); //now is better than previous version

export { reverseString, isPalindrome, capitalize, truncate, countWords, isAnagram };