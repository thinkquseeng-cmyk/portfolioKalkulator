/**
 * Calculator Logic - Scientific Calculator
 */

let expression = '';
let currentResult = '0';
let history = [];
let isRadMode = true;
let isSecond = false;

const exprEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const historyEl = document.getElementById('calcHistory');

// Input a character (number or decimal)
function inputChar(ch) {
  if (ch === ',') {
    // Prevent double decimal
    const parts = expression.split(/[+\-×÷%()]/);
    const lastPart = parts[parts.length - 1];
    if (lastPart.includes('.')) return;
    ch = '.';
  }
  expression += ch;
  updateDisplay();
  liveCalculate();
}

// Input operator
function inputOp(op) {
  if (expression === '' && currentResult !== '0') {
    expression = currentResult;
  }
  // Prevent double operator
  const lastChar = expression.slice(-1);
  if (['+', '-', '×', '÷'].includes(lastChar)) {
    expression = expression.slice(0, -1);
  }
  expression += op;
  updateDisplay();
}

// Input constant
function inputConst(c) {
  if (c === 'π') expression += Math.PI.toString();
  if (c === 'e') expression += Math.E.toString();
  updateDisplay();
  liveCalculate();
}

// Scientific functions
function sciFunc(func) {
  let val;
  try {
    val = parseFloat(evaluateExpression(expression)) || 0;
  } catch {
    val = parseFloat(currentResult) || 0;
  }

  let result;
  switch (func) {
    case 'sin':
      result = isRadMode ? Math.sin(val) : Math.sin(val * Math.PI / 180);
      break;
    case 'cos':
      result = isRadMode ? Math.cos(val) : Math.cos(val * Math.PI / 180);
      break;
    case 'tan':
      result = isRadMode ? Math.tan(val) : Math.tan(val * Math.PI / 180);
      break;
    case 'sqrt':
      result = Math.sqrt(val);
      break;
    case 'log10':
      result = Math.log10(val);
      break;
    case 'log':
      result = Math.log(val);
      break;
    case 'factorial':
      result = factorial(Math.floor(val));
      break;
    case 'reciprocal':
      result = val !== 0 ? 1 / val : 'Error';
      break;
    case 'pow':
      expression += '^';
      updateDisplay();
      return;
    default:
      return;
  }

  const funcName = func === 'log10' ? 'lg' : func === 'log' ? 'ln' : func;
  addHistory(`${funcName}(${formatNumber(val)}) = ${formatNumber(result)}`);
  expression = '';
  currentResult = formatNumber(result);
  updateDisplay();
  resultEl.classList.add('calculating');
  setTimeout(() => resultEl.classList.remove('calculating'), 300);
}

function factorial(n) {
  if (n < 0) return NaN;
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

// Toggle sign
function toggleSign() {
  if (expression === '') {
    if (currentResult !== '0') {
      currentResult = (parseFloat(currentResult) * -1).toString();
      resultEl.textContent = formatDisplay(currentResult);
    }
  } else {
    if (expression.startsWith('-')) {
      expression = expression.slice(1);
    } else {
      expression = '-' + expression;
    }
    updateDisplay();
  }
}

// Toggle rad/deg
function toggleRad() {
  isRadMode = !isRadMode;
  document.getElementById('btnRad').textContent = isRadMode ? 'rad' : 'deg';
}

// Toggle 2nd
function toggleSecond() {
  isSecond = !isSecond;
  document.getElementById('btn2nd').style.color = isSecond ? 'var(--orange)' : '';
}

// Clear all
function clearAll() {
  expression = '';
  currentResult = '0';
  updateDisplay();
}

// Backspace
function backspace() {
  expression = expression.slice(0, -1);
  updateDisplay();
  if (expression) liveCalculate();
  else {
    currentResult = '0';
    resultEl.textContent = '0';
  }
}

// Calculate
function calculate() {
  if (!expression) return;

  try {
    const result = evaluateExpression(expression);
    const displayExpr = expression.replace(/\./g, ',');
    const displayResult = formatNumber(result);

    addHistory(`${displayExpr} = ${displayResult}`);

    currentResult = formatNumber(result);
    expression = '';
    updateDisplay();

    resultEl.classList.add('calculating');
    setTimeout(() => resultEl.classList.remove('calculating'), 300);
  } catch (e) {
    resultEl.textContent = 'Error';
    setTimeout(() => {
      resultEl.textContent = '0';
    }, 1500);
  }
}

// Live calculate as user types
function liveCalculate() {
  try {
    const result = evaluateExpression(expression);
    if (!isNaN(result) && isFinite(result)) {
      currentResult = formatNumber(result);
      resultEl.textContent = '= ' + formatDisplay(currentResult);
      resultEl.style.fontSize = '28px';
      resultEl.style.color = 'var(--text-secondary)';
    }
  } catch {
    // ignore parse errors during typing
  }
}

// Evaluate expression string
function evaluateExpression(expr) {
  let sanitized = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\^/g, '**');

  // Handle percentage: e.g. "200*15%" → "200*0.15"
  sanitized = sanitized.replace(/(\d+\.?\d*)%/g, '($1/100)');

  // Safety check
  if (/[^0-9+\-*/().%\s]/.test(sanitized.replace(/\*\*/g, ''))) {
    throw new Error('Invalid');
  }

  return Function('"use strict"; return (' + sanitized + ')')();
}

// Format number for display
function formatNumber(num) {
  if (typeof num === 'string') return num;
  if (isNaN(num)) return 'Error';
  if (!isFinite(num)) return '∞';

  // Round to avoid floating point issues
  const rounded = parseFloat(num.toPrecision(12));
  return rounded.toString();
}

// Format for display (use comma as decimal separator)
function formatDisplay(numStr) {
  if (!numStr) return '0';
  // Add thousand separators and use comma for decimal
  const parts = numStr.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return parts.join(',');
}

// Update display
function updateDisplay() {
  const displayExpr = expression
    .replace(/\./g, ',')
    .replace(/\*/g, '×');

  exprEl.textContent = displayExpr;

  if (!expression) {
    resultEl.textContent = formatDisplay(currentResult);
    resultEl.style.fontSize = '48px';
    resultEl.style.color = 'var(--text)';
  }
}

// Add to history
function addHistory(text) {
  history.unshift(text);
  if (history.length > 10) history.pop();
  renderHistory();
}

function renderHistory() {
  historyEl.innerHTML = history.map(h =>
    `<div class="history-item">${h}</div>`
  ).join('');
}

// Keyboard support
document.addEventListener('keydown', (e) => {
  const activeTab = document.querySelector('.tab-content.active');
  if (activeTab.id !== 'contentCalc') return;
  // Don't capture if typing in NLP input
  if (document.activeElement.id === 'nlpInput') return;

  const key = e.key;
  if (/\d/.test(key)) { inputChar(key); e.preventDefault(); }
  else if (key === '.') { inputChar(','); e.preventDefault(); }
  else if (key === ',') { inputChar(','); e.preventDefault(); }
  else if (key === '+') { inputOp('+'); e.preventDefault(); }
  else if (key === '-') { inputOp('-'); e.preventDefault(); }
  else if (key === '*') { inputOp('×'); e.preventDefault(); }
  else if (key === '/') { inputOp('÷'); e.preventDefault(); }
  else if (key === '(') { inputChar('('); e.preventDefault(); }
  else if (key === ')') { inputChar(')'); e.preventDefault(); }
  else if (key === '%') { inputChar('%'); e.preventDefault(); }
  else if (key === 'Enter' || key === '=') { calculate(); e.preventDefault(); }
  else if (key === 'Backspace') { backspace(); e.preventDefault(); }
  else if (key === 'Escape' || key === 'c' || key === 'C') { clearAll(); e.preventDefault(); }
});
