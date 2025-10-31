// ======== Basic Calculator Functionality ========

// Screen and display references
const screen = document.getElementById('screen');
const historyEl = document.getElementById('history');

// Internal variables
let tokens = [];
let currentNum = '';
let justEvaluated = false;

// Operator definitions and priorities
const OPERATORS = {
  '+': { prec: 1, fn: (a, b) => a + b },
  '-': { prec: 1, fn: (a, b) => a - b },
  '*': { prec: 2, fn: (a, b) => a * b },
  '/': { prec: 2, fn: (a, b) => { if (b === 0) throw new Error("Divide by 0"); return a / b; } }
};

// Updates the calculator display
function updateDisplay() {
  historyEl.textContent = [...tokens, currentNum].join(' ');
  screen.textContent = currentNum || (tokens.length ? tokens[tokens.length - 1] : '0');
}

// Pushes the current number to the tokens array
function pushNumber() {
  if (currentNum) {
    tokens.push(parseFloat(currentNum));
    currentNum = '';
  }
}

// Adds digits or decimal points
function addDigit(d) {
  if (justEvaluated) clearCalc();
  if (d === '.' && currentNum.includes('.')) return;
  if (d === '.' && currentNum === '') currentNum = '0';
  currentNum += d;
  updateDisplay();
}

// Adds an operator (+, -, *, /)
function addOperator(op) {
  if (!(op in OPERATORS)) return;
  if (currentNum === '' && tokens.length === 0) {
    if (op === '-') { tokens.push(0, '-'); updateDisplay(); }
    return;
  }
  pushNumber();
  if (typeof tokens[tokens.length - 1] === 'string') tokens[tokens.length - 1] = op;
  else tokens.push(op);
  justEvaluated = false;
  updateDisplay();
}

// Clears the calculator
function clearCalc() {
  tokens = [];
  currentNum = '';
  justEvaluated = false;
  historyEl.textContent = '';
  screen.textContent = '0';
}

// Evaluates the entered expression
function equals() {
  try {
    pushNumber();
    if (!tokens.length) return;
    const rpn = toRPN(tokens);
    const result = evalRPN(rpn);
    historyEl.textContent = tokens.join(' ') + ' =';
    screen.textContent = result;
    tokens = [result];
    currentNum = '';
    justEvaluated = true;
  } catch (err) {
    screen.textContent = "Error";
    historyEl.textContent = err.message;
    tokens = [];
    currentNum = '';
  }
}

// Deletes last entered character
function backspace() {
  if (currentNum) {
    currentNum = currentNum.slice(0, -1);
    updateDisplay();
    return;
  }
  if (tokens.length) {
    let last = tokens.pop();
    if (typeof last === 'number') currentNum = String(last);
    updateDisplay();
  }
}

// Converts infix expression to postfix (RPN)
function toRPN(infix) {
  const out = [], stack = [];
  for (const t of infix) {
    if (typeof t === 'number') out.push(t);
    else {
      while (stack.length && OPERATORS[stack.at(-1)] && OPERATORS[t].prec <= OPERATORS[stack.at(-1)].prec) {
        out.push(stack.pop());
      }
      stack.push(t);
    }
  }
  return out.concat(stack.reverse());
}

// Evaluates RPN expression
function evalRPN(rpn) {
  const st = [];
  for (const t of rpn) {
    if (typeof t === 'number') st.push(t);
    else {
      let b = st.pop(), a = st.pop();
      st.push(OPERATORS[t].fn(a, b));
    }
  }
  return st[0];
}

// ======== Button and Keyboard Event Listeners ========

document.querySelectorAll('.btn.num').forEach(b => b.onclick = () => addDigit(b.dataset.num));
document.querySelectorAll('.btn.op').forEach(b => b.onclick = () => addOperator(b.dataset.op));
document.querySelector('[data-action="clear"]').onclick = clearCalc;
document.querySelector('[data-action="equals"]').onclick = equals;

// Keyboard Support
window.onkeydown = e => {
  if ((e.key >= '0' && e.key <= '9') || e.key === '.') addDigit(e.key);
  else if (['+', '-', '*', '/'].includes(e.key)) addOperator(e.key);
  else if (e.key === 'Enter' || e.key === '=') equals();
  else if (e.key === 'Escape') clearCalc();
  else if (e.key === 'Backspace') backspace();
};
