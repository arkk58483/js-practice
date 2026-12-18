let frue = (inp) => (inp<0)?"Negative":(inp==0)?"Zero":"Positive";

console.log(Boolean(""));
console.log(Boolean("0"));
console.log(Boolean([]));
console.log(Boolean(null));

for(let i = 0; i<20; i++){console.log(i+1);}
for(let i = 0; i<50; i++){
    if((i+1)%2 == 0) console.log(i);
}

let sum = 0;
for(let i = 1; i<=100; i++){
    sum +=i;
}
console.log("Sum:", sum);

function FizzBuzz(){
    for(let i = 1; i<=30; i++){
        if((i%5 == 0)&&(i%3 == 0)) {console.log("FizzBuzz");}
        else if(i%3 == 0) {console.log("Fizz");}
        else if(i%5 == 0) {console.log("Buzz");}
        else {console.log(i);}
    }
}

function isEven(n){
    return (n%2==0)?true:false;
}
function maxOfThree(a, b, c){
    return Math.max(a, b, c);
}
function countVowels(str){
    let split = str.split('');
    return split.filter((n) => (n.toLowerCase() == 'a')||(n.toLowerCase() == 'e')||(n.toLowerCase() == 'i')||(n.toLowerCase() == 'o'||(n.toLowerCase() == 'u'))).length;
}

let isEven1 = (n) => (n%2==0)?true:false;
let maxOfThree1 = (a, b, c) => Math.max(a, b, c);
let countVowels1 = (str) => {
    let split = str.split('');
    return split.filter((n) => (n.toLowerCase() == 'a')||(n.toLowerCase() == 'e')||(n.toLowerCase() == 'i')||(n.toLowerCase() == 'o'||(n.toLowerCase() == 'u'))).length;
};

function isPrime(n) {
    if (n <= 1)
        return false;

    // Check divisibility from 2 to n-1
    for (let i = 2; i < n; i++)
        if (n % i === 0)
            return false;

    return true;
}

for(let i=1; i<50; i++){
    if(isPrime(i)){console.log(i);}
}