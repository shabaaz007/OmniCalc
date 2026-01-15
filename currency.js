const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("from-currency");
const toCurrency = document.getElementById("to-currency");
const resultDisplay = document.getElementById("result");

// Using a free API (no key required for base functionality on some endpoints, or falling back to a known one)
// Using exchangerate-api.com standard endpoint which is often free for simple GETs or similar services.
const API_URL = "https://api.exchangerate-api.com/v4/latest/USD";

let rates = {};

async function initialize() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    rates = data.rates;

    const currencies = Object.keys(rates);
    populateSelect(fromCurrency, currencies);
    populateSelect(toCurrency, currencies);

    // Set defaults
    fromCurrency.value = "USD";
    toCurrency.value = "EUR"; // Defaulting to EUR if available, or just second in list
    if (!rates["EUR"]) toCurrency.value = currencies[1];

    convert();
  } catch (error) {
    console.error("Error fetching rates:", error);
    resultDisplay.innerText = "Error loading exchange rates.";
  }
}

function populateSelect(element, items) {
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item;
    option.text = item;
    element.appendChild(option);
  });
}

function convert() {
  const amount = parseFloat(amountInput.value);
  const from = fromCurrency.value;
  const to = toCurrency.value;

  if (isNaN(amount)) {
    resultDisplay.innerText = "";
    return;
  }

  if (!rates[from] || !rates[to]) {
    return;
  }

  // Convert via USD (base)
  // Rate is USD -> Currency.
  // To go From -> To: (Amount / Rate[From]) * Rate[To]
  const baseAmount = amount / rates[from];
  const finalAmount = baseAmount * rates[to];

  resultDisplay.innerText = `${amount} ${from} = ${finalAmount.toFixed(
    4
  )} ${to}`;
}

function swapCurrencies() {
  const temp = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = temp;
  convert();
}

initialize();
