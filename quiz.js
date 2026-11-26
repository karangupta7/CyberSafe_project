// quiz.js - cyber safety quiz with score and best score saved in localStorage
var QUESTIONS = [
  { q: "A caller says he is from your bank and asks for the OTP to 'stop a fraud'. What will you do?",
    o: ["Share the OTP quickly", "Cut the call and never share the OTP", "Share only the last 3 digits", "Ask him to send an SMS"], a: 1,
    e: "A bank never asks for an OTP. Sharing it gives the fraudster full access." },
  { q: "Which is the national cybercrime helpline number in India?",
    o: ["100", "112", "1930", "1098"], a: 2,
    e: "1930 is the National Cyber Crime Helpline; complaints can also be filed at cybercrime.gov.in." },
  { q: "Which section of the IT Act deals with identity theft?",
    o: ["Section 66C", "Section 43A", "Section 69", "Section 80"], a: 0,
    e: "Section 66C punishes fraudulent use of another person's password or identity feature." },
  { q: "Which link is most likely a phishing link?",
    o: ["https://www.sbi.co.in", "http://sbi-kyc-update.verify-login.xyz", "https://cybercrime.gov.in", "https://www.india.gov.in"], a: 1,
    e: "It uses HTTP, many hyphens, bait words (kyc, update, verify, login) and a risky .xyz domain." },
  { q: "Ransomware is a type of malware that…",
    o: ["Speeds up the computer", "Locks files and demands money", "Removes viruses", "Backs up the data"], a: 1,
    e: "Ransomware encrypts files and asks for a ransom. Offline backups are the best defence." },
  { q: "Which password is the strongest?",
    o: ["karan123", "Password@1", "Tr!ckyRiver#Lamp47", "qwerty"], a: 2,
    e: "It is long and mixes upper case, lower case, digits and symbols, and is not a common word." },
  { q: "You receive a message 'You won Rs. 25 lakh, pay Rs. 2,000 fee to claim'. This is…",
    o: ["A genuine lottery", "A lottery or prize scam", "A bank offer", "A government scheme"], a: 1,
    e: "Genuine prizes never need an advance fee." },
  { q: "What should you do first if someone threatens to leak your private photos for money?",
    o: ["Pay quickly", "Delete all the chats", "Do not pay, save the proof and call 1930", "Block and forget"], a: 2,
    e: "Paying encourages more demands. Evidence and an early report help the police." }
];

(function () {
  var box = document.getElementById("quizBox");
  if (!box) return;

  var index = 0, score = 0, locked = false;
  var BEST_KEY = "cybersafe_best";

  function best() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) { return 0; }
  }
  function setBest(v) {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* ignore */ }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function show() {
    locked = false;
    var item = QUESTIONS[index];
    box.innerHTML =
      '<div class="progress"><div style="width:' + (index / QUESTIONS.length * 100) + '%"></div></div>' +
      "<p>Question " + (index + 1) + " of " + QUESTIONS.length + "</p>" +
      "<h3>" + esc(item.q) + "</h3>" +
      '<div class="options">' + item.o.map(function (t, i) {
        return '<button class="option" data-i="' + i + '">' + esc(t) + "</button>";
      }).join("") + "</div>" +
      '<p class="explain" id="explain"></p>' +
      '<p style="margin-top:16px"><button class="btn brand" id="nextBtn" style="display:none">Next</button></p>';

    box.querySelectorAll(".option").forEach(function (b) {
      b.addEventListener("click", function () { choose(Number(b.dataset.i)); });
    });
    document.getElementById("nextBtn").addEventListener("click", next);
  }

  function choose(i) {
    if (locked) return;
    locked = true;
    var item = QUESTIONS[index];
    var buttons = box.querySelectorAll(".option");
    buttons.forEach(function (b, n) {
      b.disabled = true;
      if (n === item.a) b.classList.add("correct");
      else if (n === i) b.classList.add("wrong");
    });
    if (i === item.a) score += 1;
    document.getElementById("explain").textContent = (i === item.a ? "Correct. " : "Wrong. ") + item.e;
    var nb = document.getElementById("nextBtn");
    nb.style.display = "inline-block";
    nb.textContent = index === QUESTIONS.length - 1 ? "See result" : "Next";
  }

  function next() {
    index += 1;
    if (index >= QUESTIONS.length) return finish();
    show();
  }

  function finish() {
    if (score > best()) setBest(score);
    var pct = Math.round(score / QUESTIONS.length * 100);
    var msg = pct >= 75 ? "Excellent! You are cyber aware." : pct >= 50 ? "Good, but revise the awareness page." : "Please read the awareness page again.";
    box.innerHTML = '<div class="progress"><div style="width:100%"></div></div>' +
      "<h3>Your score: " + score + " / " + QUESTIONS.length + " (" + pct + "%)</h3>" +
      '<p class="explain">' + msg + " Best score on this browser: " + best() + " / " + QUESTIONS.length + ".</p>" +
      '<p style="margin-top:16px"><button class="btn brand" id="again">Try again</button></p>';
    document.getElementById("again").addEventListener("click", function () { index = 0; score = 0; show(); });
  }

  show();
})();
