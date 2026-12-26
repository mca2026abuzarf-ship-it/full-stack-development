# PatternLab – Vehicle number and PIN code validation

**Full Stack Development · MCA · Case Study 43**

PatternLab checks a vehicle registration as you type, formats it consistently and displays the four captured fields. It also checks six-digit PINs and highlights PIN candidates in an address.

## Requirements

- A modern web browser with JavaScript enabled.
- Keep the HTML, CSS and both JavaScript files together. No package installation, server, database or internet connection is required.

## Run and verify

1. Download and extract the repository. Open `index.html` in the browser.
2. Enter `mh-12-ab-1234`. The plate should display `MH 12 AB 1234`. Try `MH 12 1234` and check that the missing series clears the four fields.
3. Enter `400001` in the PIN field, then try `012345`. Only the first should pass.
4. Check the four highlights in the sample address. Scroll to the test table for the results of all 18 checks.

## Screenshots and output previews

The images below are rendered previews of the JavaScript results. Browser screenshots are pending.

### Vehicle and PIN validation

![Vehicle number, captured groups and extracted PINs](screenshots/tester.svg)

### Test results

![Expected and actual results for the 18 supplied tests](screenshots/tests.svg)

## Project files

| File | Purpose |
|---|---|
| `index.html` | Input fields, preview and results table |
| `patterns.js` | Regular expressions and validation functions |
| `app.js` | Input handling, highlighting and built-in tests |
| `style.css` | Responsive dark theme |
| `screenshots/` | README visuals |
| `README.md` | Requirements, examples and analysis |

## Task 1 – The expressions

### Vehicle number
```js
/^([A-Z]{2})[\s-]?(\d{1,2})[\s-]?([A-Z]{1,3})[\s-]?(\d{4})$/i
```
| Part | Meaning |
|---|---|
| `^` | Start of string – nothing may come before the value |
| `([A-Z]{2})` | Group 1: exactly two letters (state code), class `[A-Z]` with quantifier `{2}` |
| `[\s-]?` | Optional separator: one whitespace or hyphen, or none |
| `(\d{1,2})` | Group 2: one or two digits (RTO code) |
| `([A-Z]{1,3})` | Group 3: one to three letters (series) |
| `(\d{4})` | Group 4: exactly four digits (number) |
| `$` | End of string – nothing may follow |
| `i` flag | Case-insensitive, so `mh12ab1234` matches |

### PIN code
```js
/^[1-9]\d{5}$/
```
`^`/`$` force the whole string to match; `[1-9]` forbids a leading zero; `\d{5}` adds exactly five more digits.

### Scanning text (Task 4)
```js
/\b[1-9]\d{5}\b/g
```
`\b` word boundaries stop it matching inside longer digit runs (such as a 10-digit phone number). The `g` flag makes `text.match()` return **all** matches instead of only the first.

## Task 2 – Normalisation
```js
value.trim().replace(VEHICLE_RE, "$1 $2 $3 $4").toUpperCase();  // "mh-12-ab-1234" → "MH 12 AB 1234"
```
`$1`–`$4` refer to the capture groups. Outer whitespace is trimmed first; the regex itself still rejects any other extra characters.

## Task 3 – Test results
| # | Input | Expected | Actual |
|---|---|---|---|
| 1 | `MH12AB1234` | MH 12 AB 1234 | MH 12 AB 1234 |
| 2 | `mh 12 ab 1234` | MH 12 AB 1234 | MH 12 AB 1234 |
| 3 | `MH-12-AB-1234` | MH 12 AB 1234 | MH 12 AB 1234 |
| 4 | `mh4a9999` | MH 4 A 9999 | MH 4 A 9999 |
| 5 | `DL 1 CAB 1234` | DL 1 CAB 1234 | DL 1 CAB 1234 |
| 6 | `MH 12 1234` | Invalid | Invalid |
| 7 | `MH12ABC12345` | Invalid | Invalid |
| 8 | `MH12ABCD1234` | Invalid | Invalid |
| 9 | `M12AB1234` | Invalid | Invalid |
| 10 | `MH123AB1234` | Invalid | Invalid |
| 11 | `MH12AB123` | Invalid | Invalid |
| 12 | `xxMH12AB1234yy` | Invalid | Invalid |
| 13 | `22BH1234AA` | Invalid (limitation) | Invalid |
| 14 | `400001` | Valid | Valid |
| 15 | `012345` | Invalid | Invalid |
| 16 | `40001` | Invalid | Invalid |
| 17 | `4000012` | Invalid | Invalid |
| 18 | `40 0001` | Invalid | Invalid |

## Task 4 – Extracting PINs
`extractPins(text)` uses `text.match(/\b[1-9]\d{5}\b/g)`. For the sample address block it returns `400069, 411001, 400601, 400703`; it skips the phone number `9820012345` and the invalid `012345`.

## Analytical Questions

**Q1. What happens without `^` and `$`?**
The expression would match any *part* of the string, so `test()` would mean "contains a vehicle number" rather than "is a vehicle number". `xxMH12AB1234yy` would be valid, and `MH12ABC12345` would be accepted because `MH12ABC1234` matches inside it, leaving the stray `5` behind. `replace()` would also leave the surrounding junk in the "normalised" output.

**Q2. Greedy vs lazy quantifiers.**
A greedy quantifier (`*`, `+`, `{1,3}`) takes as many characters as possible and backs off only if the rest of the pattern fails. A lazy one (`*?`, `+?`, `{1,3}?`) takes as few as possible. Example on `"<b>a</b><b>b</b>"`:
- `/<b>.*<\/b>/` (greedy) matches the whole string `<b>a</b><b>b</b>`.
- `/<b>.*?<\/b>/` (lazy) matches only `<b>a</b>`.

In our pattern, `[A-Z]{1,3}` is greedy: for `MH12ABC1234` it grabs `ABC` and the following `\d{4}` still fits, so the series is `ABC`.

**Q3. Does it accept every real registration number?**
No. Limitations:
- **BH-series** (`22 BH 1234 AA`: year, `BH`, four digits, one or two letters) has a different layout and is rejected.
- Other registration layouts may be rejected.
- Shape only, not existence: `ZZ 99 ZZ 0000` is accepted without checking an official register. A lookup list of valid state codes would be needed.
- Ambiguous splits: `DL1CAB1234` could represent RTO `1C`, series `AB`, but the regex reads it as RTO `1`, series `CAB`. Real RTO codes with letters are not modelled.
- PIN: checks format only, not whether the PIN is actually allotted, and rejects spaced forms like `400 001`.
