/* ===== UI wiring for PatternLab ===== */
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

$("vehicleRe").textContent = String(VEHICLE_RE);
$("pinRe").textContent = String(PIN_RE);
$("findRe").textContent = "scan: " + String(PIN_FIND_RE);

function setStatus(el, state, text) { el.className = "status " + state; el.textContent = text; }

/* ---- Vehicle tester: updates plate, status and captured groups ---- */
function setParts(p) {
  $("pState").textContent = p ? p.state : "–";
  $("pRto").textContent = p ? p.rto : "–";
  $("pSeries").textContent = p ? p.series : "–";
  $("pNumber").textContent = p ? p.number : "–";
}

$("vehicleInput").addEventListener("input", e => {
  const raw = e.target.value, plate = $("plate");
  if (!raw.trim()) {
    plate.className = "plate empty"; $("plateText").textContent = "MH 12 AB 1234";
    setStatus($("vehicleOut"), "", ""); setParts(null); return;
  }
  const n = normalizeVehicle(raw);
  if (n) {
    plate.className = "plate good"; $("plateText").textContent = n;
    setStatus($("vehicleOut"), "valid", "Valid. Formatted as " + n); setParts(parseVehicle(raw));
  } else {
    plate.className = "plate bad"; $("plateText").textContent = raw.trim().toUpperCase().slice(0, 16);
    setStatus($("vehicleOut"), "invalid", "Invalid. Use 2 letters, 1–2 digits, 1–3 letters and 4 digits."); setParts(null);
  }
});

/* ---- PIN tester ---- */
$("pinInput").addEventListener("input", e => {
  const v = e.target.value.trim();
  if (!v) return setStatus($("pinOut"), "", "");
  isValidPin(v) ? setStatus($("pinOut"), "valid", "Valid PIN code: " + v)
                : setStatus($("pinOut"), "invalid", "Invalid. A PIN has 6 digits and cannot start with 0.");
});

/* ---- Extractor: match() lists the PINs, replace() with the g flag highlights them ---- */
$("addrText").value =
`Flat 4B, Green Heights, Andheri East, Mumbai 400069.
Call 9820012345 for entry. Old address: Pune 411001, PIN 012345 is wrong.
Courier to Thane - 400601 or Navi Mumbai 400703.`;

function renderExtract() {
  const text = $("addrText").value, pins = extractPins(text);
  const marked = esc(text).replace(PIN_FIND_RE, m => `<mark>${m}</mark>`);
  $("extractOut").innerHTML =
    `<span class="count">${pins.length ? `Found ${pins.length}: ${pins.join(", ")}` : "No PIN codes found"}</span>${marked}`;
}
$("addrText").addEventListener("input", renderExtract);

/* ---- Test table: [type, input, expected] ---- */
const TESTS = [
  ["Vehicle", "MH12AB1234",      "MH 12 AB 1234"],
  ["Vehicle", "mh 12 ab 1234",   "MH 12 AB 1234"],
  ["Vehicle", "MH-12-AB-1234",   "MH 12 AB 1234"],
  ["Vehicle", "mh4a9999",        "MH 4 A 9999"],
  ["Vehicle", "DL 1 CAB 1234",   "DL 1 CAB 1234"],
  ["Vehicle", "MH 12 1234",      "Invalid"],   // series missing
  ["Vehicle", "MH12ABC12345",    "Invalid"],   // 5-digit number
  ["Vehicle", "MH12ABCD1234",    "Invalid"],   // 4 series letters
  ["Vehicle", "M12AB1234",       "Invalid"],   // 1 state letter
  ["Vehicle", "MH123AB1234",     "Invalid"],   // 3-digit RTO
  ["Vehicle", "MH12AB123",       "Invalid"],   // 3-digit number
  ["Vehicle", "xxMH12AB1234yy",  "Invalid"],   // extra characters around value
  ["Vehicle", "22BH1234AA",      "Invalid"],   // BH series: known limitation
  ["PIN",     "400001",          "Valid"],
  ["PIN",     "012345",          "Invalid"],   // starts with 0
  ["PIN",     "40001",           "Invalid"],   // 5 digits
  ["PIN",     "4000012",         "Invalid"],   // 7 digits
  ["PIN",     "40 0001",         "Invalid"]    // embedded space
];

function runTests() {
  const body = document.querySelector("#testTable tbody");
  let passed = 0;
  TESTS.forEach(([type, input, expected], i) => {
    const actual = type === "Vehicle" ? (normalizeVehicle(input) || "Invalid") : (isValidPin(input) ? "Valid" : "Invalid");
    const ok = actual === expected; if (ok) passed++;
    const tr = document.createElement("tr");
    [i + 1, type, input, expected, actual].forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
    const td = document.createElement("td");
    td.innerHTML = `<span class="tag ${ok ? "pass" : "fail"}">${ok ? "Pass" : "Fail"}</span>`;
    tr.appendChild(td); body.appendChild(tr);
  });
  $("summary").textContent = `${passed} of ${TESTS.length} passed`;
  $("meterBar").style.width = (100 * passed / TESTS.length) + "%";
}

renderExtract();
runTests();
