// app.js

// DOM
const len = document.getElementById('len');
const lenVal = document.getElementById('lenVal');
const lower = document.getElementById('lower');
const upper = document.getElementById('upper');
const numbers = document.getElementById('numbers');
const symbols = document.getElementById('symbols');
const generate = document.getElementById('generate');
const result = document.getElementById('result');
const copyBtn = document.getElementById('copy');
const strengthEl = document.getElementById('strength');
const historyList = document.getElementById('history');
const clearHistory = document.getElementById('clearHistory');

const KEY_HISTORY = 'pw_gen_history_v1';

// update length label
len.addEventListener('input', () => lenVal.textContent = len.value);

// character sets
const CHAR = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>/?'
};

// generate password
function generatePassword() {
  const L = Number(len.value);
  let charPool = '';
  if (lower.checked) charPool += CHAR.lower;
  if (upper.checked) charPool += CHAR.upper;
  if (numbers.checked) charPool += CHAR.numbers;
  if (symbols.checked) charPool += CHAR.symbols;

  if (!charPool) {
    alert('අවම එක ක්ෂේත්‍රයක් හෝ තේරන්න (lower/upper/numbers/symbols).');
    return '';
  }

  // ensure at least one char from each selected set is present
  const selectedSets = [];
  if (lower.checked) selectedSets.push(CHAR.lower);
  if (upper.checked) selectedSets.push(CHAR.upper);
  if (numbers.checked) selectedSets.push(CHAR.numbers);
  if (symbols.checked) selectedSets.push(CHAR.symbols);

  const pw = [];
  // add one from each set first
  selectedSets.forEach(set => pw.push(randomChar(set)));

  // fill rest
  for (let i = pw.length; i < L; i++) {
    pw.push(randomChar(charPool));
  }

  // shuffle
  for (let i = pw.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pw[i], pw[j]] = [pw[j], pw[i]];
  }

  return pw.join('');
}

function randomChar(str) {
  return str.charAt(Math.floor(Math.random() * str.length));
}

// strength estimator
function estimateStrength(pw) {
  if (!pw) return {label:'—', cls:''};
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw)) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 2) return {label:'Weak', cls:'weak'};
  if (score <= 4) return {label:'OK', cls:'ok'};
  return {label:'Strong', cls:'good'};
}

// history utils
function saveHistory(pw) {
  if (!pw) return;
  const raw = localStorage.getItem(KEY_HISTORY);
  const arr = raw ? JSON.parse(raw) : [];
  arr.unshift({pw, t: Date.now()});
  // keep latest 50
  localStorage.setItem(KEY_HISTORY, JSON.stringify(arr.slice(0,50)));
  renderHistory();
}

function renderHistory() {
  const raw = localStorage.getItem(KEY_HISTORY);
  const arr = raw ? JSON.parse(raw) : [];
  historyList.innerHTML = '';
  arr.forEach((it, idx) => {
    const li = document.createElement('li');
    const left = document.createElement('div');
    left.textContent = it.pw;
    left.style.flex = '1';
    left.style.marginRight = '8px';
    const right = document.createElement('div');

    const copy = document.createElement('button');
    copy.textContent = 'Copy';
    copy.className = 'small-btn';
    copy.addEventListener('click', () => {
      navigator.clipboard.writeText(it.pw).then(()=> alert('Copied!'));
    });

    const del = document.createElement('button');
    del.textContent = 'Del';
    del.className = 'small-btn';
    del.style.marginLeft = '6px';
    del.addEventListener('click', () => {
      arr.splice(idx,1);
      localStorage.setItem(KEY_HISTORY, JSON.stringify(arr));
      renderHistory();
    });

    right.appendChild(copy);
    right.appendChild(del);

    li.appendChild(left);
    li.appendChild(right);
    historyList.appendChild(li);
  });
}

// events
generate.addEventListener('click', () => {
  const pw = generatePassword();
  if (!pw) return;
  result.value = pw;
  const st = estimateStrength(pw);
  strengthEl.textContent = `Strength: ${st.label}`;
  strengthEl.className = `strength ${st.cls}`;
  saveHistory(pw);
});

copyBtn.addEventListener('click', () => {
  if (!result.value) return alert('පළමුව password එක generate කරන්න.');
  navigator.clipboard.writeText(result.value).then(() => {
    alert('Password copied to clipboard!');
  }).catch(() => {
    alert('Copy failed — please copy manually.');
  });
});

clearHistory.addEventListener('click', () => {
  if (confirm('History ඉවත් කරන්නද?')) {
    localStorage.removeItem(KEY_HISTORY);
    renderHistory();
  }
});

// init
lenVal.textContent = len.value;
renderHistory();
