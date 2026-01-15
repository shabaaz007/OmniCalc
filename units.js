const units = {
  length: {
    meters: 1,
    kilometers: 0.001,
    centimeters: 100,
    millimeters: 1000,
    miles: 0.000621371,
    yards: 1.09361,
    feet: 3.28084,
    inches: 39.3701,
  },
  mass: {
    kilograms: 1,
    grams: 1000,
    milligrams: 1000000,
    pounds: 2.20462,
    ounces: 35.274,
    tonnes: 0.001,
  },
  time: {
    seconds: 1,
    minutes: 1 / 60,
    hours: 1 / 3600,
    days: 1 / 86400,
    weeks: 1 / 604800,
    years: 1 / 31536000,
  },
  data: {
    bytes: 1,
    kilobytes: 1 / 1024,
    megabytes: 1 / 1048576,
    gigabytes: 1 / 1073741824,
    terabytes: 1 / 1099511627776,
  },
  // Temperature handled separately due to offset logic
  temperature: ["celsius", "fahrenheit", "kelvin"],
};

const categorySelect = document.getElementById("category");
const amountInput = document.getElementById("amount");
const fromUnit = document.getElementById("from-unit");
const toUnit = document.getElementById("to-unit");
const resultDisplay = document.getElementById("result");

function updateUnits() {
  const category = categorySelect.value;
  const unitList =
    category === "temperature"
      ? units.temperature
      : Object.keys(units[category]);

  // Clear and populate selects
  populateSelect(fromUnit, unitList);
  populateSelect(toUnit, unitList);

  // Set meaningful defaults
  if (unitList.length > 1) {
    toUnit.value = unitList[1];
  }

  convert();
}

function populateSelect(element, items) {
  element.innerHTML = "";
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item;
    // Capitalize first letter
    option.text = item.charAt(0).toUpperCase() + item.slice(1);
    element.appendChild(option);
  });
}

function convert() {
  const amount = parseFloat(amountInput.value);
  const category = categorySelect.value;
  const from = fromUnit.value;
  const to = toUnit.value;

  if (isNaN(amount)) {
    resultDisplay.innerText = "";
    return;
  }

  let result;

  if (category === "temperature") {
    result = convertTemperature(amount, from, to);
  } else {
    // Use base unit for intermediate conversion
    // Factor is "units per base".
    // To get base: Amount / Factor(From)
    // To get target: Base * Factor(To)
    // Wait, definition above is Base * Factor = Unit.
    // e.g. 1 meter * 100 = 100 cm.
    // So: Meters = Amount / Factor(From).
    // Target = Meters * Factor(To).

    const factorFrom = units[category][from];
    const factorTo = units[category][to];

    const baseValue = amount / factorFrom;
    result = baseValue * factorTo;
  }

  resultDisplay.innerText = `${amount} ${from} = ${formatResult(result)} ${to}`;
}

function convertTemperature(amount, from, to) {
  if (from === to) return amount;

  let celsius;
  // Convert to Celsius
  if (from === "celsius") celsius = amount;
  else if (from === "fahrenheit") celsius = ((amount - 32) * 5) / 9;
  else if (from === "kelvin") celsius = amount - 273.15;

  // Convert from Celsius
  if (to === "celsius") return celsius;
  else if (to === "fahrenheit") return (celsius * 9) / 5 + 32;
  else if (to === "kelvin") return celsius + 273.15;
}

function formatResult(num) {
  // Avoid floating point errors like 3.000000000004
  if (Math.abs(num) < 0.000001) return num.toExponential(4);
  return parseFloat(num.toFixed(6));
}

function swapUnits() {
  const temp = fromUnit.value;
  fromUnit.value = toUnit.value;
  toUnit.value = temp;
  convert();
}

// Initialize
updateUnits();
