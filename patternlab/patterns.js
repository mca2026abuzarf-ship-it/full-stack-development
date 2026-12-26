/* ===== PatternLab – regular expressions and helper functions ===== */

/* Vehicle number: STATE(2 letters) RTO(1-2 digits) SERIES(1-3 letters) NUMBER(4 digits)
   ^ $        anchors: the whole string must match, no extra characters
   ([A-Z]{2}) group 1 = state code
   [\s-]?     optional separator: one space or hyphen, or nothing
   (\d{1,2})  group 2 = RTO code
   ([A-Z]{1,3}) group 3 = series letters
   (\d{4})    group 4 = four-digit number
   i flag     case-insensitive (mh12ab1234 is accepted)                          */
const VEHICLE_RE = /^([A-Z]{2})[\s-]?(\d{1,2})[\s-]?([A-Z]{1,3})[\s-]?(\d{4})$/i;

/* PIN code: first digit 1-9, then exactly 5 more digits (6 in total). */
const PIN_RE = /^[1-9]\d{5}$/;

/* Global version for scanning free text. \b stops matches inside longer numbers
   (e.g. a 10-digit phone number). The g flag returns every match, not just the first. */
const PIN_FIND_RE = /\b[1-9]\d{5}\b/g;

/* Returns "MH 12 AB 1234" for valid input, or null for invalid input. */
function normalizeVehicle(input) {
  const value = input.trim();                       // ignore accidental outer spaces from the guard
  if (!VEHICLE_RE.test(value)) return null;         // test(): validity check
  return value.replace(VEHICLE_RE, "$1 $2 $3 $4")   // replace(): rebuild using the capture groups
              .toUpperCase();
}

/* Returns {state, rto, series, number} using exec(), or null. */
function parseVehicle(input) {
  const m = VEHICLE_RE.exec(input.trim());
  return m ? { state: m[1].toUpperCase(), rto: m[2], series: m[3].toUpperCase(), number: m[4] } : null;
}

function isValidPin(input) { return PIN_RE.test(input.trim()); }

/* Task 4: all PIN codes in a block of text, via match() with the g flag. */
function extractPins(text) { return text.match(PIN_FIND_RE) || []; }
