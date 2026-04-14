const Currency = require("../models/Currency");

/**
 * Convert a numeric value based on the primary exchange rate currency
 * relative to the primary store currency.
 * @param {number} value - The numeric value to be converted (e.g., price or old price).
 * @returns {Promise<{ convertedValue: number, symbol: string }>}
 */
const convertExchangeValue = async (value) => {
  try {
    if (typeof value !== "number" || isNaN(value)) {
      throw new Error("Invalid value provided. A numeric value is required.");
    }

    // Fetch the primary store currency
    const primaryStoreCurrency = await Currency.findOne({ primaryStoreCurrency: true });
    if (!primaryStoreCurrency) {
      throw new Error("No primary store currency found.");
    }

    // Fetch the primary exchange rate currency
    const primaryExchangeRateCurrency = await Currency.findOne({ primaryExchangeRateCurrency: true });
    if (!primaryExchangeRateCurrency) {
      throw new Error("No primary exchange rate currency found.");
    }

    const rate = primaryExchangeRateCurrency.rate / (primaryStoreCurrency.rate || 1);

    const convertedValue = value * rate;

    return {
      convertedValue: parseFloat(convertedValue.toFixed(2)),
      symbol: primaryExchangeRateCurrency.displayLocale || "$", 
    };
  } catch (err) {
    throw new Error(`Error converting value: ${err.message}`);
  }
};

module.exports = {
    convertExchangeValue,
};
