"use strict";
let user = {
    name: "ARK",
    age: 20,
    email: "",
    address: {
        city: "York",
        country: "Z"
    }
};

user.isAdmin = false;
delete user.email;
for(const key in user){
    console.log(`Key: ${key}, value: ${user[key]}`);
}
console.log(Object.keys(user));
console.log(Object.entries(user));

const a = { x: 1};
const b = a;
b.x = 99;
console.log(`Reference: ${a.x}`);

const a1 = { x: 1};
const b1 = {...a1};
b1.x = 99;
console.log(`Copy: ${a1.x}`);

let {name, age} = user;
console.log(`Name: ${name}, Age: ${age}`);
const { address: { city } } = user; // better version of - let city = user.address.city;
console.log(`City: ${city}`);
const [first, second] = [10, 20, 30];
console.log(`First: ${first}, Second: ${second}`);
function greet({name, age}){
    console.log(`Name: ${name}, Age: ${age}`);
}
greet(user);

let obj1 = { name: "ARK", city: "London" }, obj2 = { city: "Berlin"};
let obj3= {...obj1, ...obj2};
console.log("Obj3:");
for (const [key, value] of Object.entries(obj3)) {
  console.log(`${key}: ${value}`);
}
let arr1 = [0, 1, 2, 3, 4], arr2 = [5, 6, 7, 8, 9];
let arr3 = [...arr1, ...arr2];
console.log(`Arr3: ${arr3}`);
let sum = (...numbers) => {
    let s = 0;
    for(const n of numbers){
        s += n;
    }
    return s;
}
console.log(`Sum of 10 numbers: ${sum(1, 2, 3, 4, 5, 6, 9, 8, 7, 0)}`);

user.introduce = function(){
    console.log(`Hi, I'm ${this.name}`);
}
// this does not work with Arrow function.
/* arrow functions don't have their own this.
They use the this of the surrounding code.
Here that's the top level of the file, which isn't user, so this.name is undefined.
Regular methods get this from the object they're called on (user.introduce() makes this be user).
*/
user.introduce1 = () => {
    console.log(`Hi, I'm ${this.name}`);
};
user.introduce();
user.introduce1();

/* let arr4 = [{name: "ARK"},{name: "John"},{name: "Sam"}], arr5 = [];
for(val of arr4){
    arr5[key] = val.name;
}
console.log(`Arr5: ${arr5}`); 
improvement below */
const arr4 = [{ name: "ARK" }, { name: "John" }, { name: "Sam" }];
const getNames = (users) => users.map((u) => u.name);
console.log(`Names: ${getNames(arr4)}`);
console.log(arr4); // unchanged, map returns a new array

let us2 = {...user};
us2.address.city = "Washington";
console.log("Copy:");
console.dir(us2);
// user.address.city object also overridden
console.log("Source:");
console.dir(user);

// user.address.city object no longer overridden
let us3 = {...user, address: { ...user.address, city: "London" },};
console.log("Copy:", us3.address.city);   // London
console.log("Source:", user.address.city); // Washington, unchanged now