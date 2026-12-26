// Update Title
const elem = document.getElementById("title");
elem.textContent = "Hi";

// Text with red color
const note = document.querySelector('.note');
note.style.color = 'red';

// List
document.querySelectorAll('#items li').forEach((li) => li.classList.add('list'));

// Counter - Increments, Decrements and Resets
const span = document.createElement('span');
span.id = 'count';
span.textContent = '0';
document.body.append(span);

const multiFunc = (val) => {
  const count = document.getElementById('count');
  const current = Number(count.textContent);

  if (val === 1) {count.textContent = String(current + 1);}
  else if (val === -1) {count.textContent = String(Math.max(0, current - 1));}
  else if (val === 0) {count.textContent = '0';}

  console.log(count.textContent);
};

const createCounterButton = (label, val) => {
  const btn = document.createElement('input');
  btn.type = 'button';
  btn.value = label;
  btn.addEventListener('click', () => multiFunc(val));
  document.body.append(btn);
  return btn;
};

const inputIncr = createCounterButton('Increment', 1);
const inputDecr = createCounterButton('Decrement', -1);
const inputRes = createCounterButton('Reset', 0);

const p1 = document.createElement('p');
p1.textContent = '----------';
document.body.append(p1);

// Add class 'dark' to body
const buttn = document.createElement('input');
buttn.type = 'button';
buttn.value = 'Toggle';
buttn.addEventListener('click', () => document.body.classList.toggle("dark"));
document.body.append(buttn);

const p2 = document.createElement('p');
p2.textContent = '-------------';
document.body.append(p2);

// Input with Live Output
const inp = document.createElement('input');
inp.type = 'text';
inp.placeholder = 'Enter value';
document.body.append(inp);
const out = document.createElement('p');
inp.addEventListener("input", () => {out.textContent = inp.value});
document.body.append(out);

// Form - shows input on submit
const form = document.createElement('form');

const formTitle = document.createElement('h2');
formTitle.textContent = 'Form';

function createField(labelText, inputType, inputName, placeholder) {
  const label = document.createElement('label');
  label.textContent = labelText;

  const value = document.createElement('input');
  value.type = inputType;
  value.name = inputName;
  value.placeholder = placeholder;
  value.required = true;

  label.appendChild(value);
  return label;
}
const inpField = createField('Input:', 'text', 'input', 'Enter input');
const submitBtn = document.createElement('button');
submitBtn.type = 'submit';
submitBtn.textContent = 'Submit';

const outputBox = document.createElement('div');
form.addEventListener('submit', (event) => {
  event.preventDefault(); // Stops the page from reloading

  const formData = new FormData(form);
  const submittedValue = formData.get('input');

  outputBox.style.display = 'block';
  const strong = document.createElement('strong');
  strong.textContent ="Submitted Output:";
  outputBox.textContent = "";
  const text = document.createElement("span");
  text.textContent = ` ${submittedValue}`;
  outputBox.append(strong, text);
  form.reset();
});

form.append(formTitle, inpField, submitBtn);
document.body.append(form);
document.body.append(outputBox);

// Form - Add or Remove items from the List
let lst = [];
const lstForm = document.createElement('form');

const lstFormTitle = document.createElement('h2');
lstFormTitle.textContent = 'List Form';

const lstInpField = createField('Input:', 'text', 'lst-input', 'Enter Item');
const lstSubmitBtn = document.createElement('button');
lstSubmitBtn.type = 'submit';
lstSubmitBtn.textContent = 'Submit';

const lstOutputBox = document.createElement('div');
// Function to render the list and attach delete handlers
function renderList() {
  lstOutputBox.innerHTML = ''; // Clear previous render

  if (lst.length === 0) return; // Hide list if empty

  const heading = document.createElement('strong');
  heading.textContent = 'LIST:';

  const ul = document.createElement('ul');

  lst.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = `${item.value} `;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Remove';

    // Remove item by ID and re-render
    /* Closure: This click handler captures and remembers the specific `item` 
     * from its `forEach` iteration, as well as a live reference to `lst`.
     * Even long after `renderList()` finishes executing, clicking the button 
     * accesses the current `lst` variable (not an old snapshot) and filters out that exact `item.id`.
     */
    removeBtn.addEventListener('click', () => {
      lst = lst.filter((entry) => entry.id !== item.id);
      renderList();
    });

    li.appendChild(removeBtn);
    ul.appendChild(li);
  });

  lstOutputBox.append(heading, ul);
}
lstForm.addEventListener('submit', (event) => {
  event.preventDefault(); // Stops the page from reloading

  const formData = new FormData(lstForm);
  const newEntry = {
    id: Date.now(),
    value: formData.get('lst-input')
  };

  lst = [...lst, newEntry];
  renderList();
  lstForm.reset();
});

lstForm.append(lstFormTitle, lstInpField, lstSubmitBtn);
document.body.append(lstForm);
document.body.append(lstOutputBox);

// Form - Add or Remove items from the List - Event delegation
let newLst = [];
const newLstForm = document.createElement('form');

const newLstFormTitle = document.createElement('h2');
newLstFormTitle.textContent = 'New List Form';

const newLstInpField = createField('Input:', 'text', 'new-lst-input', 'Enter Item');
const newLstSubmitBtn = document.createElement('button');
newLstSubmitBtn.type = 'submit';
newLstSubmitBtn.textContent = 'Submit';

const newLstOutputBox = document.createElement('div');
newLstOutputBox.style.display = 'none';

const newHeading = document.createElement('strong');
newHeading.textContent = 'NEW LIST:';

const newUl = document.createElement('ul');
newLstOutputBox.append(newHeading, newUl);

/** Event delegation: clicks bubble up from child buttons to the parent <ul>, 
 * allowing this single listener to catch clicks on items added later.
*/
newUl.addEventListener('click', (event) => {
  const btn = event.target.closest('button');
  if (!btn) return;
  const li = event.target.closest('li');
  newLst = newLst.filter((entry) => String(entry.id) !== li.dataset.id);
  li.remove();
  if (newLst.length === 0) newLstOutputBox.style.display = 'none';
});

// Append new <li> items on form submit
newLstForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(newLstForm);
  const newEntry = {
    id: crypto.randomUUID(),
    value: formData.get('new-lst-input')
  };

  newLst = [...newLst, newEntry];

  const li = document.createElement('li');
  li.dataset.id = newEntry.id;
  li.textContent = `${newEntry.value} `;

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.textContent = 'Delete';

  li.appendChild(removeBtn);
  newUl.appendChild(li);

  newLstOutputBox.style.display = 'block';
  newLstForm.reset();
});

newLstForm.append(newLstFormTitle, newLstInpField, newLstSubmitBtn);
document.body.append(newLstForm, newLstOutputBox);

// Challenge - text area
const MAX_CHARS = 200;

const txtForm = document.createElement('form');

const txtFormTitle = document.createElement('h2');
txtFormTitle.textContent = 'Text Area Form';

function createTxtFormField(labelText, inputName, placeholder) {
  const label = document.createElement('label');
  label.textContent = labelText;

  const textarea = document.createElement('textarea');
  textarea.name = inputName;
  textarea.placeholder = placeholder;
  textarea.required = true;

  const counter = document.createElement('div');
  counter.textContent = `0 / ${MAX_CHARS}`;
  counter.style.fontSize = '0.85rem';
  counter.style.color = '#555';

  textarea.addEventListener('input', () => {
    const count = textarea.value.length;
    counter.textContent = `${count} / ${MAX_CHARS}`;

    if (count > MAX_CHARS) {
      counter.style.color = 'red';
      counter.style.fontWeight = 'bold';
    } else {
      counter.style.color = '#555';
      counter.style.fontWeight = 'normal';
    }
  });

  label.append(textarea, counter);
  return label;
}

const txtInpField = createTxtFormField('Input:', 'txt-input', 'Enter Text');
const txtInpSubmitBtn = document.createElement('button');
txtInpSubmitBtn.type = 'submit';
txtInpSubmitBtn.textContent = 'Submit';

const txtOutputBox = document.createElement('div');
txtForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(txtForm);
  const inp = formData.get('txt-input');
  // Block submission if over the limit
  if (inp.length > MAX_CHARS) {
    alert(`Over the limit! Please keep it under ${MAX_CHARS} characters.`);
    return;
  }

  txtOutputBox.innerHTML = '<strong>Submitted Output:</strong><br>';
  
  const outputText = document.createElement('span');
  outputText.style.whiteSpace = 'pre-wrap'; // Preserves line breaks
  outputText.textContent = `Input: ${inp}`; // Prevents HTML/XSS injection
  
  txtOutputBox.appendChild(outputText);
});

txtForm.append(txtFormTitle, txtInpField, txtInpSubmitBtn);
document.body.append(txtForm, txtOutputBox);