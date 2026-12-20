"use strict";

const products = [
  { id: 1, name: "Laptop", price: 800, category: "tech", inStock: true },
  { id: 2, name: "Phone", price: 500, category: "tech", inStock: false },
  { id: 3, name: "Desk", price: 250, category: "furniture", inStock: true },
  { id: 4, name: "Chair", price: 120, category: "furniture", inStock: true },
  { id: 5, name: "Headphones", price: 90, category: "tech", inStock: true },
];
const name_prod = products.map(element => element.name);
console.log(`Array of names: ${name_prod}`);
const price_disc_prod = products.map(element => element.price*.9);
console.log(`Array of prices with a 10% discount applied: ${price_disc_prod}`);
const string_prod = products.map(element => `${element.name} - $${element.price}`);
console.log(`Array of strings: ${string_prod}`);
console.log("-----------");
const fil_prod = products.filter((element)=> element.inStock === true);
console.log("Products in stock:");
console.dir(fil_prod);
const fil_prod1 = products.filter((element)=> element.price <= 600 && element.category === "tech");
console.log("Tech products under $600");
console.dir(fil_prod1);
const fil_prod2 = products.filter((element)=> element.category === "furniture");
console.log("Furniture products: ");
console.dir(fil_prod2);
console.log("-----------");
const find_prod = products.find((element)=> element.id === 3);
console.log("Products with id = 3:");
console.dir(find_prod);
const find_prod2 = products.find((element)=> element.id === 99);
console.log("Products with id = 99:");
console.dir(find_prod2);
console.log("-----------");
const tot_prod = products.reduce((acc, cur)=> acc+cur.price,0);
console.log("Total price of all products");
console.dir(tot_prod);
const tot_avail_prod = products.filter((element)=>element.inStock === true).reduce((acc, cur)=> acc+cur.price,0);
console.log("Total price of available products");
console.dir(tot_avail_prod);

const countBy = (arr, key) => {
  return arr.reduce((acc, item) => {
    acc[item[key]] = (acc[item[key]] || 0) + 1;
    return acc;
  }, {})
};
const prod_cat_len = countBy(products, 'category');
Object.entries(prod_cat_len).forEach(([category, count])=> console.log(`Category: ${category}, count: ${count}`));
console.log("-----------");
// used [...products] as using products below changes the products array
const sort_price_prod = [...products].sort((a,b)=> a.price-b.price);
console.log("Price sort:")
console.log(sort_price_prod);
const sort_name_prod = [...products].sort((a, b) => a.name.localeCompare(b.name));
console.log("Name sort:")
console.log(sort_name_prod);
console.log("-----------");
const find_some_prod1 = products.some((element)=>element.price<80), find_some_prod2 = products.some((element)=>element.price === 120);
console.log(`Product < $80: ${find_some_prod1}, Product at $120: ${find_some_prod2}`);
const find_every_prod1 = products.every((element)=>element.price<120), find_every_prod2 = products.every((element)=>element.price > 80), find_every_prod3 = products.every((element)=>element.inStock === true);
console.log(`All Products < $120: ${find_every_prod1}, All Products > $80: ${find_every_prod2}, All Products in Stock: ${find_every_prod3}`);
const includes_prod1 = products.map((element)=> element.name).includes("Laptop"), includes_prod2 = products.map((element)=> element.name).includes("Speaker");
console.log(`Has Laptop: ${includes_prod1}, Has Speaker: ${includes_prod2}`);
products.forEach((item)=>console.log(`ID: ${item.id}, Name: ${item.name}, Price: ${item.price}, Category: ${item.category}, In Stock: ${item.inStock}`));
console.log("-----------");
const find_prod3 = products.filter((element)=> element.inStock === true).sort((a, b)=> a.price-b.price).map((element)=> element.name).join(', ');
console.log(find_prod3);
console.log("-----------");
const groupBy = (arr, key) =>
  arr.reduce((acc, item) => {
    acc[item[key]] = acc[item[key]] || [];   // start an empty array
    acc[item[key]].push(item);
    return acc;
  }, {});
console.log("Group by in Stock:");
console.dir(groupBy(products, 'inStock'));
console.log("-----------");
//using products below changes the products array
products.sort((a, b) => a.price - b.price);
console.log(products);