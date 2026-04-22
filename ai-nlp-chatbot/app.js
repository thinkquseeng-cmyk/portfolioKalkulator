/**
 * App.js - AI NLP Integration & Tab Management
 */

const nlp = new NLPEngine();

// === TAB SWITCHING ===
function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  document.getElementById('tab' + capitalize(tab)).classList.add('active');
  document.getElementById('content' + capitalize(tab)).classList.add('active');

  if (tab === 'konverter') updateConvUnits();
}

function capitalize(s) {
  if (s === 'ai') return 'AI';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// === NLP INPUT (Calculator Tab) ===
document.getElementById('nlpInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    processNLP();
  }
});

function processNLP() {
  const input = document.getElementById('nlpInput');
  const text = input.value.trim();
  if (!text) return;

  const result = nlpMathProcess(text);

  if (result !== null) {
    expression = '';
    currentResult = formatNumber(result.value);
    addHistory(`AI: ${text} = ${formatDisplay(currentResult)}`);
    updateDisplay();
    resultEl.classList.add('calculating');
    setTimeout(() => resultEl.classList.remove('calculating'), 300);
  }

  input.value = '';
}

// === AI CHAT TAB ===
function sendAI(text) {
  const chatArea = document.getElementById('aiChatArea');
  const welcome = chatArea.querySelector('.ai-welcome');
  if (welcome) welcome.style.display = 'none';

  appendAIMsg('user', text);

  // Show typing
  const typingDiv = document.createElement('div');
  typingDiv.className = 'ai-msg bot';
  typingDiv.innerHTML = `
    <div class="ai-msg-avatar">🤖</div>
    <div class="ai-typing"><span></span><span></span><span></span></div>
  `;
  chatArea.appendChild(typingDiv);
  chatArea.scrollTop = chatArea.scrollHeight;

  setTimeout(() => {
    chatArea.removeChild(typingDiv);
    const response = getAIResponse(text);
    appendAIMsg('bot', response);
    chatArea.scrollTop = chatArea.scrollHeight;
  }, 500 + Math.random() * 500);
}

function sendAIFromInput() {
  const input = document.getElementById('aiChatInput');
  const text = input.value.trim();
  if (!text) return;
  sendAI(text);
  input.value = '';
}

document.getElementById('aiChatInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    sendAIFromInput();
  }
});

function appendAIMsg(type, text) {
  const chatArea = document.getElementById('aiChatArea');
  const div = document.createElement('div');
  div.className = `ai-msg ${type}`;

  const avatar = type === 'bot' ? '🤖' : '👤';
  div.innerHTML = `
    <div class="ai-msg-avatar">${avatar}</div>
    <div class="ai-msg-bubble">${text}</div>
  `;
  chatArea.appendChild(div);
}

// === NLP MATH PROCESSOR ===
function nlpMathProcess(text) {
  const lower = text.toLowerCase();

  // Pattern: "berapa X persen dari Y"
  let match = lower.match(/(\d+[\.,]?\d*)\s*(?:persen|%)\s*(?:dari|of)\s*(\d+[\.,]?\d*)/);
  if (match) {
    const pct = parseFloat(match[1].replace(',', '.'));
    const base = parseFloat(match[2].replace(',', '.'));
    return { value: (pct / 100) * base, explanation: `${pct}% dari ${base}` };
  }

  // Pattern: "akar dari X"
  match = lower.match(/(?:akar|sqrt|root)\s*(?:dari|of|kuadrat)?\s*(\d+[\.,]?\d*)/);
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'));
    return { value: Math.sqrt(val), explanation: `√${val}` };
  }

  // Pattern: "faktorial dari X"
  match = lower.match(/(?:faktorial|factorial)\s*(?:dari|of)?\s*(\d+)/);
  if (match) {
    const val = parseInt(match[1]);
    return { value: factorial(val), explanation: `${val}!` };
  }

  // Pattern: "sin/cos/tan X derajat"
  match = lower.match(/(sin|cos|tan)\s*(\d+[\.,]?\d*)\s*(?:derajat|degree|°)?/);
  if (match) {
    const func = match[1];
    const angle = parseFloat(match[2].replace(',', '.'));
    const radians = angle * Math.PI / 180;
    const fn = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
    return { value: fn[func](radians), explanation: `${func}(${angle}°)` };
  }

  // Pattern: "X pangkat Y" or "X kuadrat"
  match = lower.match(/(\d+[\.,]?\d*)\s*(?:pangkat|power|pow)\s*(\d+[\.,]?\d*)/);
  if (match) {
    const base = parseFloat(match[1].replace(',', '.'));
    const exp = parseFloat(match[2].replace(',', '.'));
    return { value: Math.pow(base, exp), explanation: `${base}^${exp}` };
  }

  match = lower.match(/(\d+[\.,]?\d*)\s*(?:kuadrat|squared)/);
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'));
    return { value: val * val, explanation: `${val}²` };
  }

  // Pattern: natural language math "X ditambah/dikurangi/dikali/dibagi Y"
  let expr = lower
    .replace(/ditambah|tambah|plus/g, '+')
    .replace(/dikurangi|dikurang|kurangi|kurang|minus/g, '-')
    .replace(/dikali|kali|times/g, '*')
    .replace(/dibagi|bagi|divided/g, '/')
    .replace(/,/g, '.');

  // Try to extract and evaluate math
  const mathExpr = expr.replace(/[^0-9+\-*/().%\s]/g, '').trim();
  if (mathExpr && /\d/.test(mathExpr)) {
    try {
      const result = Function('"use strict"; return (' + mathExpr + ')')();
      if (!isNaN(result) && isFinite(result)) {
        return { value: result, explanation: mathExpr };
      }
    } catch { }
  }

  // Conversion patterns
  match = lower.match(/(?:konversi|convert)?\s*(\d+[\.,]?\d*)\s*(km|kilometer|m|meter|cm|centimeter|mm|milimeter|kg|kilogram|g|gram|mg|miligram)\s*(?:ke|to|jadi)\s*(km|kilometer|m|meter|cm|centimeter|mm|milimeter|kg|kilogram|g|gram|mg|miligram)/);
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'));
    const from = normalizeUnit(match[2]);
    const to = normalizeUnit(match[3]);
    const converted = convertValue(val, from, to);
    if (converted !== null) {
      return { value: converted, explanation: `${val} ${from} = ${converted} ${to}` };
    }
  }

  return null;
}

function normalizeUnit(unit) {
  const map = {
    'km': 'km', 'kilometer': 'km',
    'm': 'm', 'meter': 'm',
    'cm': 'cm', 'centimeter': 'cm',
    'mm': 'mm', 'milimeter': 'mm',
    'kg': 'kg', 'kilogram': 'kg',
    'g': 'g', 'gram': 'g',
    'mg': 'mg', 'miligram': 'mg'
  };
  return map[unit] || unit;
}

function convertValue(val, from, to) {
  const lengthToM = { 'km': 1000, 'm': 1, 'cm': 0.01, 'mm': 0.001 };
  const weightToG = { 'kg': 1000, 'g': 1, 'mg': 0.001 };

  if (lengthToM[from] && lengthToM[to]) {
    return val * lengthToM[from] / lengthToM[to];
  }
  if (weightToG[from] && weightToG[to]) {
    return val * weightToG[from] / weightToG[to];
  }
  return null;
}

// === AI RESPONSE GENERATOR ===
function getAIResponse(text) {
  const mathResult = nlpMathProcess(text);
  if (mathResult) {
    const steps = generateSteps(text, mathResult);
    return `<div class="ai-math-response">
      <div class="ai-math-question">📝 <strong>Soal:</strong> ${escapeHtml(text)}</div>
      <div class="ai-math-steps">${steps}</div>
      <div class="ai-math-result">
        <span class="ai-result-label">✅ Hasil Akhir:</span>
        <span class="ai-result-big">${formatDisplay(formatNumber(mathResult.value))}</span>
      </div>
    </div>`;
  }

  // Use NLP engine for non-math queries
  const response = nlp.getResponse(text);
  return response.replace(/\n/g, '<br>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// === STEP-BY-STEP SOLUTION GENERATOR ===
function generateSteps(text, result) {
  const lower = text.toLowerCase();
  let steps = '';

  // Percentage
  let match = lower.match(/(\d+[\.,]?\d*)\s*(?:persen|%)\s*(?:dari|of)\s*(\d+[\.,]?\d*)/);
  if (match) {
    const pct = parseFloat(match[1].replace(',', '.'));
    const base = parseFloat(match[2].replace(',', '.'));
    steps = `
      <div class="step"><span class="step-num">1</span> <span class="step-text">Ubah persen ke desimal: <code>${pct}% = ${pct} ÷ 100 = ${pct / 100}</code></span></div>
      <div class="step"><span class="step-num">2</span> <span class="step-text">Kalikan dengan bilangan: <code>${pct / 100} × ${base} = ${(pct / 100) * base}</code></span></div>
    `;
    return steps;
  }

  // Square root
  match = lower.match(/(?:akar|sqrt|root)\s*(?:dari|of|kuadrat)?\s*(\d+[\.,]?\d*)/);
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'));
    const res = Math.sqrt(val);
    const perfect = Number.isInteger(res);
    steps = `
      <div class="step"><span class="step-num">1</span> <span class="step-text">Cari akar kuadrat dari <code>${val}</code></span></div>
      <div class="step"><span class="step-num">2</span> <span class="step-text">${perfect ? `Karena <code>${res} × ${res} = ${val}</code>` : `Menggunakan rumus √${val}`}</span></div>
      <div class="step"><span class="step-num">3</span> <span class="step-text">Jadi, <code>√${val} = ${formatNumber(res)}</code></span></div>
    `;
    return steps;
  }

  // Factorial
  match = lower.match(/(?:faktorial|factorial)\s*(?:dari|of)?\s*(\d+)/);
  if (match) {
    const val = parseInt(match[1]);
    let factExpr = [];
    for (let i = val; i >= 1; i--) factExpr.push(i);
    steps = `
      <div class="step"><span class="step-num">1</span> <span class="step-text">Faktorial <code>${val}!</code> = perkalian semua bilangan dari ${val} sampai 1</span></div>
      <div class="step"><span class="step-num">2</span> <span class="step-text">Hitung: <code>${factExpr.join(' × ')}</code></span></div>
    `;
    // Show intermediate steps for small factorials
    if (val <= 10 && val > 2) {
      let running = val;
      for (let i = val - 1; i >= 1; i--) {
        running *= i;
        if (i > 1 || val <= 6) {
          steps += `<div class="step"><span class="step-num">${val - i + 2}</span> <span class="step-text"><code>${running / i} × ${i} = ${running}</code></span></div>`;
        }
      }
    }
    return steps;
  }

  // Trigonometry
  match = lower.match(/(sin|cos|tan)\s*(\d+[\.,]?\d*)\s*(?:derajat|degree|°)?/);
  if (match) {
    const func = match[1];
    const angle = parseFloat(match[2].replace(',', '.'));
    const radians = angle * Math.PI / 180;
    steps = `
      <div class="step"><span class="step-num">1</span> <span class="step-text">Konversi derajat ke radian: <code>${angle}° × π/180 = ${formatNumber(radians)} rad</code></span></div>
      <div class="step"><span class="step-num">2</span> <span class="step-text">Hitung <code>${func}(${formatNumber(radians)})</code></span></div>
      <div class="step"><span class="step-num">3</span> <span class="step-text">Jadi, <code>${func}(${angle}°) = ${formatNumber(result.value)}</code></span></div>
    `;
    return steps;
  }

  // Power
  match = lower.match(/(\d+[\.,]?\d*)\s*(?:pangkat|power|pow)\s*(\d+[\.,]?\d*)/);
  if (match) {
    const base = parseFloat(match[1].replace(',', '.'));
    const exp = parseFloat(match[2].replace(',', '.'));
    steps = `
      <div class="step"><span class="step-num">1</span> <span class="step-text">Hitung <code>${base}<sup>${exp}</sup></code></span></div>
    `;
    if (Number.isInteger(exp) && exp > 1 && exp <= 10) {
      let expr = [];
      for (let i = 0; i < exp; i++) expr.push(base);
      steps += `<div class="step"><span class="step-num">2</span> <span class="step-text">Artinya: <code>${expr.join(' × ')}</code></span></div>`;
      // Show intermediate
      let running = base;
      for (let i = 1; i < exp; i++) {
        running *= base;
        steps += `<div class="step"><span class="step-num">${i + 2}</span> <span class="step-text"><code>${running / base} × ${base} = ${running}</code></span></div>`;
      }
    }
    return steps;
  }

  // Squared
  match = lower.match(/(\d+[\.,]?\d*)\s*(?:kuadrat|squared)/);
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'));
    steps = `
      <div class="step"><span class="step-num">1</span> <span class="step-text">Kuadratkan bilangan: <code>${val}²</code></span></div>
      <div class="step"><span class="step-num">2</span> <span class="step-text">Hitung: <code>${val} × ${val} = ${val * val}</code></span></div>
    `;
    return steps;
  }

  // Conversion
  match = lower.match(/(?:konversi|convert)?\s*(\d+[\.,]?\d*)\s*(km|kilometer|m|meter|cm|centimeter|mm|milimeter|kg|kilogram|g|gram|mg|miligram)\s*(?:ke|to|jadi)\s*(km|kilometer|m|meter|cm|centimeter|mm|milimeter|kg|kilogram|g|gram|mg|miligram)/);
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'));
    const from = normalizeUnit(match[2]);
    const to = normalizeUnit(match[3]);
    const lengthToM = { 'km': 1000, 'm': 1, 'cm': 0.01, 'mm': 0.001 };
    const weightToG = { 'kg': 1000, 'g': 1, 'mg': 0.001 };

    if (lengthToM[from] && lengthToM[to]) {
      const ratio = lengthToM[from] / lengthToM[to];
      steps = `
        <div class="step"><span class="step-num">1</span> <span class="step-text">Faktor konversi: <code>1 ${from} = ${lengthToM[from]} m</code></span></div>
        <div class="step"><span class="step-num">2</span> <span class="step-text">Dan: <code>1 ${to} = ${lengthToM[to]} m</code></span></div>
        <div class="step"><span class="step-num">3</span> <span class="step-text">Jadi: <code>${val} ${from} × ${ratio} = ${val * ratio} ${to}</code></span></div>
      `;
    } else if (weightToG[from] && weightToG[to]) {
      const ratio = weightToG[from] / weightToG[to];
      steps = `
        <div class="step"><span class="step-num">1</span> <span class="step-text">Faktor konversi: <code>1 ${from} = ${weightToG[from]} g</code></span></div>
        <div class="step"><span class="step-num">2</span> <span class="step-text">Dan: <code>1 ${to} = ${weightToG[to]} g</code></span></div>
        <div class="step"><span class="step-num">3</span> <span class="step-text">Jadi: <code>${val} ${from} × ${ratio} = ${val * ratio} ${to}</code></span></div>
      `;
    }
    return steps;
  }

  // Basic arithmetic (fallback)
  let expr = lower
    .replace(/ditambah|tambah|plus/g, '+')
    .replace(/dikurangi|dikurang|kurangi|kurang|minus/g, '-')
    .replace(/dikali|kali|times/g, '×')
    .replace(/dibagi|bagi|divided/g, '÷')
    .replace(/,/g, '.');

  const cleanExpr = expr.replace(/[^0-9+\-×÷*/().%\s]/g, '').trim();
  if (cleanExpr && /\d/.test(cleanExpr)) {
    const displayExpr = cleanExpr.replace(/\*/g, '×').replace(/\//g, '÷');
    // Parse numbers and operators
    const tokens = cleanExpr.match(/[\d.]+|[+\-×÷*/%]/g);
    if (tokens && tokens.length >= 3) {
      steps = `<div class="step"><span class="step-num">1</span> <span class="step-text">Susun ekspresi: <code>${displayExpr}</code></span></div>`;

      // If there are multiple operations, show order of operations
      if (tokens.length > 3) {
        steps += `<div class="step"><span class="step-num">2</span> <span class="step-text">Hitung sesuai urutan operasi (perkalian/pembagian dulu)</span></div>`;
        steps += `<div class="step"><span class="step-num">3</span> <span class="step-text">Hasil: <code>${displayExpr} = ${formatNumber(result.value)}</code></span></div>`;
      } else {
        const a = tokens[0];
        const op = tokens[1].replace('*', '×').replace('/', '÷');
        const b = tokens[2];
        steps += `<div class="step"><span class="step-num">2</span> <span class="step-text">Hitung: <code>${a} ${op} ${b} = ${formatNumber(result.value)}</code></span></div>`;
      }
    }
  }

  return steps || `<div class="step"><span class="step-num">1</span> <span class="step-text">Menghitung: <code>${result.explanation}</code></span></div>
    <div class="step"><span class="step-num">2</span> <span class="step-text">Hasil: <code>${formatNumber(result.value)}</code></span></div>`;
}

// === UNIT CONVERTER TAB ===
const unitData = {
  length: {
    units: ['mm', 'cm', 'm', 'km', 'inch', 'feet', 'yard', 'mile'],
    labels: ['Milimeter', 'Sentimeter', 'Meter', 'Kilometer', 'Inci', 'Kaki', 'Yard', 'Mil'],
    toBase: [0.001, 0.01, 1, 1000, 0.0254, 0.3048, 0.9144, 1609.344]
  },
  weight: {
    units: ['mg', 'g', 'kg', 'ton', 'oz', 'lb'],
    labels: ['Miligram', 'Gram', 'Kilogram', 'Ton', 'Ounce', 'Pound'],
    toBase: [0.001, 1, 1000, 1000000, 28.3495, 453.592]
  },
  temperature: {
    units: ['celsius', 'fahrenheit', 'kelvin'],
    labels: ['Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)'],
    toBase: null // special handling
  },
  area: {
    units: ['mm2', 'cm2', 'm2', 'km2', 'ha', 'acre'],
    labels: ['mm²', 'cm²', 'm²', 'km²', 'Hektar', 'Acre'],
    toBase: [0.000001, 0.0001, 1, 1000000, 10000, 4046.86]
  },
  volume: {
    units: ['ml', 'l', 'cm3', 'm3', 'gal'],
    labels: ['Mililiter', 'Liter', 'cm³', 'm³', 'Galon'],
    toBase: [0.001, 1, 0.001, 1000, 3.78541]
  },
  time: {
    units: ['ms', 's', 'min', 'hour', 'day', 'week', 'month', 'year'],
    labels: ['Milidetik', 'Detik', 'Menit', 'Jam', 'Hari', 'Minggu', 'Bulan', 'Tahun'],
    toBase: [0.001, 1, 60, 3600, 86400, 604800, 2592000, 31536000]
  }
};

function updateConvUnits() {
  const cat = document.getElementById('convCategory').value;
  const data = unitData[cat];
  const fromSelect = document.getElementById('convFrom');
  const toSelect = document.getElementById('convTo');

  fromSelect.innerHTML = data.units.map((u, i) =>
    `<option value="${u}">${data.labels[i]}</option>`
  ).join('');

  toSelect.innerHTML = data.units.map((u, i) =>
    `<option value="${u}">${data.labels[i]}</option>`
  ).join('');

  // Default: select different units
  if (data.units.length > 1) toSelect.selectedIndex = 1;

  convertUnit();
}

function convertUnit() {
  const cat = document.getElementById('convCategory').value;
  const val = parseFloat(document.getElementById('convInput').value);
  const from = document.getElementById('convFrom').value;
  const to = document.getElementById('convTo').value;
  const data = unitData[cat];

  if (isNaN(val)) {
    document.getElementById('convOutput').value = '';
    document.getElementById('convResultText').textContent = '';
    return;
  }

  let result;
  if (cat === 'temperature') {
    result = convertTemp(val, from, to);
  } else {
    const fromIdx = data.units.indexOf(from);
    const toIdx = data.units.indexOf(to);
    const baseVal = val * data.toBase[fromIdx];
    result = baseVal / data.toBase[toIdx];
  }

  const formatted = parseFloat(result.toPrecision(10));
  document.getElementById('convOutput').value = formatted;

  const fromLabel = data.labels[data.units.indexOf(from)];
  const toLabel = data.labels[data.units.indexOf(to)];
  document.getElementById('convResultText').textContent =
    `${val} ${fromLabel} = ${formatted} ${toLabel}`;
}

function convertTemp(val, from, to) {
  // Convert to Celsius first
  let celsius;
  if (from === 'celsius') celsius = val;
  else if (from === 'fahrenheit') celsius = (val - 32) * 5 / 9;
  else celsius = val - 273.15;

  // Convert from Celsius to target
  if (to === 'celsius') return celsius;
  if (to === 'fahrenheit') return celsius * 9 / 5 + 32;
  return celsius + 273.15;
}

// Initialize converter
updateConvUnits();
