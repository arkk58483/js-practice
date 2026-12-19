"use strict";
let name = "ARK", age = 26, city = "York";
console.log(`I am ${name}`);

console.log(typeof name);
console.log(typeof age);
console.log(typeof 15.05);
console.log(typeof true);
console.log(typeof null);
console.log(typeof undefined);
console.log(typeof {id:1, bool: true});

console.log("5"+3);
console.log("5"-3);
console.log((0 == false) && ( 0 === false));
console.log((null == undefined) && (null === undefined));

let bill = 100, tip_per = 0.05;
let tip = (bill_amount, tip_percent) => {
    return bill_amount*tip_percent;
};
console.log(`Bill: ${bill}, Tip %: ${tip_per}, Tip: ${tip(bill, tip_per)}`);