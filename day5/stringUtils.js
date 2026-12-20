"use strict";

const reverseString = (str) => str.split('').reverse().join('');
const isPalindrome = (str) => {
    let str1 = str.toLowerCase().split('').map((element)=> (element != ' ')?element:'');
    //console.log(str1);
    return str1.join('') === str1.reverse().join('');
};
const capitalize = (str) => {
    let str1 = str.split(' ').map((item)=> item[0].toUpperCase()+item.slice(1)).join('');
    //console.log(str1);
    return str1;
};
const truncate = (str, max) => str.slice(0, max)+"...";
const countWords = (str) => str.trim().split(' ').filter((element) => element != '').length;
const isAnagram = (str1, str2) => {
    return str1.toLowerCase().split('').filter((element) => element != ' ').sort((a, b)=> a.localeCompare(b)).join() == str2.toLowerCase().split('').filter((element) => element != ' ').sort((a, b)=> a.localeCompare(b)).join();
};

export { reverseString, isPalindrome, capitalize, truncate, countWords, isAnagram };