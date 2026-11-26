// tools.js - Password Strength Checker and Phishing URL Checker (rule based, runs in the browser)

var COMMON_PASSWORDS = ["password", "123456", "12345678", "qwerty", "abc123", "111111",
  "iloveyou", "admin", "welcome", "letmein", "india123", "password1", "123456789", "qwerty123"];

function checkPassword(pw) {
  var rules = [
    { label: "At least 8 characters", ok: pw.length >= 8 },
    { label: "At least 12 characters (recommended)", ok: pw.length >= 12 },
    { label: "Has a lowercase letter", ok: /[a-z]/.test(pw) },
    { label: "Has an uppercase letter", ok: /[A-Z]/.test(pw) },
    { label: "Has a digit", ok: /\d/.test(pw) },
    { label: "Has a special character", ok: /[^A-Za-z0-9]/.test(pw) },
    { label: "Not a commonly used password", ok: pw.length > 0 && COMMON_PASSWORDS.indexOf(pw.toLowerCase()) === -1 },
    { label: "No character repeated 3 times in a row", ok: pw.length > 0 && !/(.)\1\1/.test(pw) }
  ];
  var score = 0;
  rules.forEach(function (r) { if (r.ok) score += 1; });
  if (!pw) score = 0;

  var common = COMMON_PASSWORDS.indexOf(pw.toLowerCase()) !== -1;
  var level;
  if (!pw) level = "Empty";
  else if (common || score <= 3) level = "Weak";
  else if (score <= 5) level = "Fair";
  else if (score <= 7) level = "Good";
  else level = "Strong";

  // rough crack-time estimate: 10 billion guesses per second
  var pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  var seconds = pw ? Math.pow(Math.max(pool, 1), pw.length) / 1e10 : 0;
  if (common) seconds = 0;

  return { score: score, max: rules.length, level: level, rules: rules, crackTime: formatTime(seconds), pw: pw };
}

function formatTime(sec) {
  if (sec < 1) return "instantly";
  if (sec < 60) return Math.round(sec) + " seconds";
  if (sec < 3600) return Math.round(sec / 60) + " minutes";
  if (sec < 86400) return Math.round(sec / 3600) + " hours";
  if (sec < 31536000) return Math.round(sec / 86400) + " days";
  var years = sec / 31536000;
  if (years > 1e9) return "more than a billion years";
  if (years > 1e6) return "millions of years";
  return Math.round(years).toLocaleString("en-IN") + " years";
}

var SHORTENERS = ["bit.ly", "tinyurl.com", "goo.gl", "t.co", "is.gd", "cutt.ly", "rb.gy", "shorturl.at"];
var BAIT_WORDS = ["login", "verify", "update", "secure", "account", "bank", "kyc", "otp", "prize",
  "lottery", "free", "reward", "suspend", "confirm", "wallet", "refund"];

function checkUrl(raw) {
  var input = (raw || "").trim();
  if (!input) return { error: "Please enter a URL." };
  var withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : "http://" + input;
  var u;
  try { u = new URL(withScheme); } catch (e) { return { error: "This is not a valid URL." }; }
  if (u.hostname.indexOf(".") === -1 && !/^\[/.test(u.hostname)) return { error: "This is not a valid URL." };

  var points = 0;
  var reasons = [];
  function flag(p, text) { points += p; reasons.push(text); }

  var host = u.hostname.toLowerCase();
  if (u.protocol !== "https:") flag(1, "The link does not use HTTPS, so the connection is not encrypted.");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) flag(3, "The address is a raw IP number instead of a domain name.");
  if (input.indexOf("@") !== -1) flag(3, "The link contains '@', which can hide the real destination.");
  if (host.indexOf("xn--") !== -1) flag(3, "The domain uses punycode (xn--), often used for look-alike letters.");
  if (SHORTENERS.indexOf(host) !== -1) flag(2, "A URL shortener hides the real destination.");
  if (host.split(".").length > 4) flag(2, "The domain has too many sub-domains.");
  var hyphens = (host.match(/-/g) || []).length;
  if (hyphens >= 2) flag(2, "The domain has many hyphens, which is common in fake sites.");
  if (input.length > 90) flag(1, "The link is unusually long.");
  var found = BAIT_WORDS.filter(function (w) { return (host + u.pathname).toLowerCase().indexOf(w) !== -1; });
  if (found.length >= 2) flag(2, "Contains several bait words: " + found.slice(0, 4).join(", ") + ".");
  else if (found.length === 1) flag(1, "Contains the bait word '" + found[0] + "'.");
  if (/\.(tk|ml|ga|cf|gq|xyz|top|zip)$/.test(host)) flag(1, "The domain ends with an extension often used in scams.");

  var level, cls;
  if (points >= 5) { level = "Dangerous"; cls = "bad"; }
  else if (points >= 2) { level = "Suspicious"; cls = "warn"; }
  else { level = "Looks Safe"; cls = "safe"; }
  if (!reasons.length) reasons.push("No common phishing sign was found. Still, always check the sender before you log in.");
  return { level: level, cls: cls, points: points, reasons: reasons, host: host };
}

(function () {
  var pwInput = document.getElementById("pwInput");
  if (!pwInput) return;

  var bar = document.getElementById("pwBar");
  var label = document.getElementById("pwLabel");
  var list = document.getElementById("pwRules");
  var crack = document.getElementById("pwCrack");
  var COLORS = { Empty: "#d9e2ee", Weak: "#c92a2a", Fair: "#c77d00", Good: "#2f9e6e", Strong: "#1b8a4b" };

  function renderPw() {
    var r = checkPassword(pwInput.value);
    bar.style.width = (r.score / r.max * 100) + "%";
    bar.style.background = COLORS[r.level];
    label.textContent = r.level === "Empty" ? "Type a password to test" : "Strength: " + r.level;
    crack.textContent = r.level === "Empty" ? "" : "Estimated time to guess: " + r.crackTime;
    list.innerHTML = r.rules.map(function (x) {
      return '<li class="' + (x.ok ? "pass" : "fail") + '">' + x.label + "</li>";
    }).join("");
  }
  pwInput.addEventListener("input", renderPw);
  document.getElementById("pwToggle").addEventListener("click", function () {
    pwInput.type = pwInput.type === "password" ? "text" : "password";
  });
  renderPw();

  var urlInput = document.getElementById("urlInput");
  var urlOut = document.getElementById("urlResult");
  function runUrl() {
    var r = checkUrl(urlInput.value);
    if (r.error) {
      urlOut.innerHTML = '<p class="result-label risk-bad">' + r.error + "</p>";
      return;
    }
    urlOut.innerHTML = '<p class="result-label risk-' + r.cls + '">' + r.level + " (score " + r.points + ")</p>" +
      '<ul class="reasons">' + r.reasons.map(function (t) { return "<li>" + t.replace(/</g, "&lt;") + "</li>"; }).join("") + "</ul>";
  }
  document.getElementById("urlBtn").addEventListener("click", runUrl);
  urlInput.addEventListener("keydown", function (e) { if (e.key === "Enter") runUrl(); });
})();
