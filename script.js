// Character pools equivalent to your Python lists
const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS  = "0123456789";
// Includes: !"#$%&'()*+,-./:;<=>?@[\]^_`{|}~
const SYMBOLS = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';

const $ = (sel) => document.querySelector(sel);

const form = $("#generatorForm");
const lettersInput = $("#letters");
const digitsInput  = $("#digits");
const symbolsInput = $("#symbols");
const out = $("#passwordOutput");
const copyBtn = $("#copyBtn");
const revealBtn = $("#revealBtn");
const strengthBar = $("#strengthBar");
const message = $("#message");

// Secure random integer [0, max)
function secureRand(max) {
  const array = new Uint32Array(1);
  let r;
  do {
    crypto.getRandomValues(array);
    r = array[0] & 0xfffffff;                   // keep it bounded
  } while (r >= Math.floor(0xfffffff / max) * max);
  return r % max;
}

function pick(set) {
  return set[secureRand(set.length)];
}

// Fisher–Yates shuffle using secure randomness
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRand(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Approximate entropy (bits) for strength meter
function entropyBits(countL, countD, countS) {
  const log2 = Math.log2;
  return countL * log2(LETTERS.length) +
         countD * log2(DIGITS.length)  +
         countS * log2(SYMBOLS.length);
}

function updateStrength(countL, countD, countS) {
  const e = entropyBits(countL, countD, countS);
  // Map ~0–128+ bits to 0–100%
  const pct = Math.max(0, Math.min(100, (e / 128) * 100));
  strengthBar.style.width = `${pct}%`;
}

function generatePassword(countL, countD, countS) {
  const pwd = [];

  for (let i = 0; i < countL; i++) pwd.push(pick(LETTERS));
  for (let i = 0; i < countD; i++) pwd.push(pick(DIGITS));
  for (let i = 0; i < countS; i++) pwd.push(pick(SYMBOLS));

  shuffle(pwd);
  return pwd.join("");
}

// Form submit -> generate
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const l = Math.max(0, parseInt(lettersInput.value || "0", 10));
  const d = Math.max(0, parseInt(digitsInput.value  || "0", 10));
  const s = Math.max(0, parseInt(symbolsInput.value || "0", 10));

  if (l + d + s === 0) {
    message.textContent = "Please choose at least one character.";
    out.value = "";
    updateStrength(0,0,0);
    out.classList.add("shake");
    setTimeout(() => out.classList.remove("shake"), 300);
    return;
  }

  const password = generatePassword(l, d, s);
  out.type = "password";               // hide by default
  out.value = password;
  message.textContent = `Length: ${password.length}`;
  updateStrength(l, d, s);
});

// Copy to clipboard
copyBtn.addEventListener("click", async () => {
  if (!out.value) return;
  try {
    await navigator.clipboard.writeText(out.value);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1000);
  } catch {
    copyBtn.textContent = "Copy failed";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
  }
});

// Show/Hide
revealBtn.addEventListener("click", () => {
  if (!out.value) return;
  const shown = out.type === "text";
  out.type = shown ? "password" : "text";
  revealBtn.textContent = shown ? "👁" : "🙈";
});
