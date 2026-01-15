// State Management
let currentMode = "COMP"; // COMP, CMPLX, STAT, BASE, EQN, TABLE, VECT
let expression = "";
let memory = 0;
let isShift = false;
let isAlpha = false;
let angleMode = "DEG"; // DEG, RAD

const expressionDisplay = document.getElementById("expression-display");

function handleShift() {
  isShift = !isShift;
  const btn = document.querySelector(".shift");
  if (btn) {
    btn.style.background = isShift ? "#db9c00" : "#222";
    btn.style.color = isShift ? "#000" : "#db9c00";
  }
}

function handleAlpha() {
  isAlpha = !isAlpha;
  const btn = document.querySelector(".alpha");
  if (btn) {
    btn.style.background = isAlpha ? "#e91e63" : "#222";
    btn.style.color = isAlpha ? "#fff" : "#e91e63";
  }
}

function cursorLeft() {}
function cursorRight() {}
const resultDisplay = document.getElementById("result-display");
const modeMenu = document.getElementById("mode-menu");
const calcModeInd = document.getElementById("calc-mode-ind");
const angleModeInd = document.getElementById("angle-mode");

// Initialize math.js config
math.config({
  number: "BigNumber",
  precision: 64,
});

// Mode Switching Logic
function toggleModeMenu() {
  modeMenu.style.display = modeMenu.style.display === "none" ? "flex" : "none";
}

function setMode(mode) {
  currentMode = mode;
  calcModeInd.innerText = mode;
  modeMenu.style.display = "none";
  clearAll();

  // Toggle UI elements based on mode
  document.getElementById("extra-keys-complex").classList.add("hidden");
  document.getElementById("extra-keys-base").classList.add("hidden");
  document.getElementById("overlay-panel").style.display = "none";

  if (mode === "CMPLX") {
    document.getElementById("extra-keys-complex").classList.remove("hidden");
  } else if (mode === "BASE") {
    document.getElementById("extra-keys-base").classList.remove("hidden");
    expression = "";
    updateDisplay();
  } else if (mode === "EQN") {
    showEquationSolver();
  } else if (mode === "STAT") {
    showStatMenu();
  }
}

// Input Handling
function insertToken(token) {
  if (currentMode === "BASE") {
    handleBaseInput(token);
    return;
  }

  // Handle Shift modifiers
  if (isShift) {
    if (token === "sin(") token = "asin(";
    if (token === "cos(") token = "acos(";
    if (token === "tan(") token = "atan(";
    if (token === "ln(") token = "exp(";
    if (token === "log10(") token = "10^";

    // Combinatorics and other advanced functions
    if (token === "*") token = " combinations("; // nCr
    if (token === "/") token = " permutations("; // nPr
    if (token === "7") token = "gcd(";
    if (token === "8") token = "lcm(";
    if (token === ".") token = "random()";
    // Pol/Rec
    if (token === "(") token = "polar("; // Pol
    if (token === ")") token = "rect("; // Rec

    handleShift();
  }

  // Handle Alpha modifiers
  if (isAlpha) {
    if (token === "integral(") token = "A";
    if (token === "derivative(") token = "B";
    if (token === "sum(") token = "C";
    if (token === "log10(") token = "D";
    if (token === "ln(") token = "E";
    if (token === "sin(") token = "F";
    if (token === "cos(") token = "X";
    if (token === "tan(") token = "Y";
    if (token === "^") token = "M";

    handleAlpha();
  }

  expression += token;
  updateDisplay();
}

function clearAll() {
  expression = "";
  resultDisplay.innerText = "0";
  updateDisplay();
}

function deleteChar() {
  expression = expression.slice(0, -1);
  updateDisplay();
}

function updateDisplay() {
  expressionDisplay.innerText = expression;
}

// Calculation Logic
function calculate() {
  try {
    if (currentMode === "COMP" || currentMode === "CMPLX") {
      let evalExpression = expression;

      // Pre-process for Angle Mode
      if (angleMode === "DEG") {
        // Replace sin(x) with sin(x deg), etc. if math.js supports unit suffix or convert manually
        // Simple regex replacement for basic trig functions to wrap arguments in unit conversion if needed
        // For simplicity with math.js, we can configure valid units, but easier is:
        // math.evaluate('sin(90 deg)') works.
        // We'll regex replace `sin(` with `sin(deg * ` is tricky.
        // Alternative: Use a scope with overridden trig functions.
      }

      // Evaluate
      const scope = {
        deg: math.unit("deg"), // useful for explicit usage
      };

      // Handle factorial ! syntax if needed (math.js supports 5!)

      let result = math.evaluate(evalExpression, scope);

      // Format Result
      if (
        currentMode === "CMPLX" &&
        typeof result === "object" &&
        "re" in result
      ) {
        resultDisplay.innerText = result.toString();
      } else {
        resultDisplay.innerText = math.format(result, { precision: 14 });
      }
    } else if (currentMode === "BASE") {
      // Base mode calculation handled separately
      try {
        // Convert logical ops to JS bitwise if needed, or use math.js bitwise
        // math.js supports bitwise: bitAnd, bitOr, bitXor, bitNot
        let convertedExp = expression
          .replace(/ and /g, " & ")
          .replace(/ or /g, " | ")
          .replace(/ xor /g, " ^ ") // JS ^ is XOR
          .replace(/ not /g, " ~ ");

        // Note: Standard math.js evaluate might handle integers.
        // But for Base-N, we usually work with integers.
        let result = math.evaluate(convertedExp);
        resultDisplay.innerText = result.toString(currentBase).toUpperCase();
      } catch (e) {
        resultDisplay.innerText = "Syntax Error";
      }
    }
  } catch (error) {
    resultDisplay.innerText = "Error";
    console.error(error);
  }
}

// --- Specific Mode Implementations ---

// 1. BASE-N
let currentBase = 10;
function setBase(base) {
  currentBase = base;
  // Clear result or convert current result?
  // Usually clears or converts last result. Let's just update indicator.
  calcModeInd.innerText = `BASE-${base}`;
  // If we have a result, try to convert it
  try {
    const currentVal = parseInt(resultDisplay.innerText, 10); // Assuming displayed is Dec? No.
    // It's complex to track displayed base vs internal.
    // Simple approach: Input is always treated as current base.
  } catch (e) {}
}

function handleBaseInput(token) {
  // Check if token is valid for current base
  // (Simplification: Allow all, fail on calc)
  expression += token;
  updateDisplay();
}

// 2. EQUATION SOLVER
function showEquationSolver() {
  const overlay = document.getElementById("overlay-panel");
  const content = document.getElementById("overlay-content");
  overlay.style.display = "flex";
  document.getElementById("overlay-title").innerText = "Equation Solver";

  content.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:10px;">
            <button onclick="setupQuadratic()">1. Quadratic (ax² + bx + c = 0)</button>
            <button onclick="setupSystem2()">2. Simultaneous (2 vars)</button>
        </div>
    `;
}

function setupQuadratic() {
  const content = document.getElementById("overlay-content");
  content.innerHTML = `
        <div class="eqn-input-group"><label>a</label><input type="number" id="qa"></div>
        <div class="eqn-input-group"><label>b</label><input type="number" id="qb"></div>
        <div class="eqn-input-group"><label>c</label><input type="number" id="qc"></div>
        <button onclick="solveQuadratic()">Solve</button>
        <div id="eqn-result" style="margin-top:10px; color:var(--primary-color);"></div>
    `;
}

function solveQuadratic() {
  const a = parseFloat(document.getElementById("qa").value);
  const b = parseFloat(document.getElementById("qb").value);
  const c = parseFloat(document.getElementById("qc").value);

  // x = (-b +/- sqrt(b^2 - 4ac)) / 2a
  const d = b * b - 4 * a * c;
  const resDiv = document.getElementById("eqn-result");

  if (d > 0) {
    const x1 = (-b + Math.sqrt(d)) / (2 * a);
    const x2 = (-b - Math.sqrt(d)) / (2 * a);
    resDiv.innerHTML = `x₁ = ${x1}<br>x₂ = ${x2}`;
  } else if (d === 0) {
    const x = -b / (2 * a);
    resDiv.innerHTML = `x = ${x}`;
  } else {
    resDiv.innerHTML = `Complex Roots`;
  }
}

function setupSystem2() {
  // a1x + b1y = c1
  // a2x + b2y = c2
  const content = document.getElementById("overlay-content");
  content.innerHTML = `
        <h3>a₁x + b₁y = c₁</h3>
        <div style="display:flex; gap:5px;">
            <input type="number" id="a1" placeholder="a1">
            <input type="number" id="b1" placeholder="b1">
            <input type="number" id="c1" placeholder="c1">
        </div>
        <h3>a₂x + b₂y = c₂</h3>
        <div style="display:flex; gap:5px;">
            <input type="number" id="a2" placeholder="a2">
            <input type="number" id="b2" placeholder="b2">
            <input type="number" id="c2" placeholder="c2">
        </div>
        <button onclick="solveSystem2()" style="margin-top:10px;">Solve</button>
        <div id="eqn-result" style="margin-top:10px; color:var(--primary-color);"></div>
    `;
}

function solveSystem2() {
  const a1 = parseFloat(document.getElementById("a1").value);
  const b1 = parseFloat(document.getElementById("b1").value);
  const c1 = parseFloat(document.getElementById("c1").value);
  const a2 = parseFloat(document.getElementById("a2").value);
  const b2 = parseFloat(document.getElementById("b2").value);
  const c2 = parseFloat(document.getElementById("c2").value);

  // Cramer's Rule or Substitution
  // Det = a1*b2 - a2*b1
  const det = a1 * b2 - a2 * b1;
  const resDiv = document.getElementById("eqn-result");

  if (det === 0) {
    resDiv.innerText = "No unique solution";
    return;
  }

  const x = (c1 * b2 - c2 * b1) / det;
  const y = (a1 * c2 - a2 * c1) / det;

  resDiv.innerHTML = `x = ${x}<br>y = ${y}`;
}

// 3. STATISTICS
function showStatMenu() {
  const overlay = document.getElementById("overlay-panel");
  const content = document.getElementById("overlay-content");
  overlay.style.display = "flex";
  document.getElementById("overlay-title").innerText = "Statistics";

  content.innerHTML = `
        <textarea id="stat-data" placeholder="Enter numbers separated by commas (e.g. 1, 2, 3, 4)" rows="5" style="width:100%; margin-bottom:10px;"></textarea>
        <button onclick="calcStats()">Calculate</button>
        <div id="stat-result" style="margin-top:10px; font-family:monospace; white-space:pre;"></div>
    `;
}

function calcStats() {
  const input = document.getElementById("stat-data").value;
  const nums = input
    .split(",")
    .map((n) => parseFloat(n))
    .filter((n) => !isNaN(n));

  if (nums.length === 0) return;

  const n = nums.length;
  const mean = math.mean(nums);
  const std = math.std(nums);
  const min = math.min(nums);
  const max = math.max(nums);
  const sum = math.sum(nums);

  document.getElementById("stat-result").innerHTML = `
Count (n): ${n}
Sum (Σx):  ${sum}
Mean (x̄):  ${mean.toFixed(4)}
StdDev (σ): ${std.toFixed(4)}
Min:       ${min}
Max:       ${max}
    `;
}

// Common UI
function closeOverlay() {
  document.getElementById("overlay-panel").style.display = "none";
  setMode("COMP"); // Return to default or keep mode but hide overlay? Return to default safer.
}

// Make functions global for HTML onclick access
window.insertToken = insertToken;
window.clearAll = clearAll;
window.deleteChar = deleteChar;
window.calculate = calculate;
window.toggleModeMenu = toggleModeMenu;
window.setMode = setMode;
window.setBase = setBase;
window.setupQuadratic = setupQuadratic;
window.solveQuadratic = solveQuadratic;
window.setupSystem2 = setupSystem2;
window.solveSystem2 = solveSystem2;
window.calcStats = calcStats;
window.closeOverlay = closeOverlay;
