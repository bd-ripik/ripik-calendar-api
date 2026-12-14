"use strict";

// Last-line checks applied to every number the backend dials (callbacks,
// retries, demo recovery). Batch campaigns run inside Retell and are not
// affected by this file.

const { normalizePhone } = require("./phone");

// Only US/Canada numbers (+1 and 10 digits) may be dialled automatically.
// This stops test calls or bad data from reaching people abroad.
function isAllowedDestination(e164) {
  return typeof e164 === "string" && /^\+1\d{10}$/.test(e164);
}

// DO_NOT_DIAL="+13125551234,+14155550000" -> Set of E.164 numbers.
// Used for internal numbers that must never be called.
function doNotDialFromEnv(value = process.env.DO_NOT_DIAL) {
  const set = new Set();
  for (const part of String(value || "").split(/[,;\n\r\t]+/)) {
    const phone = normalizePhone(part);
    if (phone) set.add(phone);
  }
  return set;
}

// Accepts an array of numbers or one string with numbers separated by commas,
// spaces or new lines. Returns unique valid E.164 numbers and the rejects.
function parsePhoneList(input) {
  const items = Array.isArray(input) ? input : String(input || "").split(/[,;\n\r\t]+/);
  const phones = new Set();
  const rejected = [];
  for (const item of items) {
    const text = String(item || "").trim();
    if (!text) continue;
    const phone = normalizePhone(text);
    if (phone) phones.add(phone);
    else rejected.push(text);
  }
  return { phones: [...phones], rejected };
}

module.exports = { isAllowedDestination, doNotDialFromEnv, parsePhoneList };
