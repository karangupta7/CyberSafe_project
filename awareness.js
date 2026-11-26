// awareness.js - cybercrime types list with search and category filter
var CRIMES = [
  { id: 1, title: "Phishing", cat: "Financial", law: "IT Act 66C, 66D; IPC 419, 420",
    text: "Fake e-mails, SMS or websites that look genuine and trick the user into giving passwords, OTP or card details.",
    tip: "Never click unknown links; check the sender address and the URL." },
  { id: 2, title: "Online Banking / UPI Fraud", cat: "Financial", law: "IT Act 66D; IPC 420",
    text: "Cheating through fake payment requests, QR-code scams or false bank-officer calls to take money from the account.",
    tip: "Never share OTP, UPI PIN or CVV. Money is never received by entering a PIN." },
  { id: 3, title: "Identity Theft", cat: "Financial", law: "IT Act 66C",
    text: "Fraudulent use of another person's password, digital signature or other identification feature.",
    tip: "Use unique passwords and keep Aadhaar and PAN copies safe." },
  { id: 4, title: "Hacking", cat: "Technical", law: "IT Act 43, 66",
    text: "Unauthorised access to a computer, network or account, or damage to the data stored in it.",
    tip: "Keep software updated and enable two-factor authentication." },
  { id: 5, title: "Ransomware", cat: "Technical", law: "IT Act 43, 66, 66F (if critical)",
    text: "Malware that locks files or the system and demands money to give the access back.",
    tip: "Take regular offline backups and do not open unknown attachments." },
  { id: 6, title: "Malware and Virus Attacks", cat: "Technical", law: "IT Act 43(c), 66",
    text: "Harmful programs such as viruses, worms, trojans and spyware that damage or steal data.",
    tip: "Install software only from trusted sources and use an antivirus." },
  { id: 7, title: "Cyber Stalking", cat: "Personal", law: "IPC 354D; IT Act 66E",
    text: "Repeated following, monitoring or contacting a person online in a way that causes fear or distress.",
    tip: "Keep social profiles private, block the person and save the evidence." },
  { id: 8, title: "Cyber Bullying", cat: "Personal", law: "IPC 507, 509; IT Act 67",
    text: "Using messages, posts or images to insult, threaten or harass a person, common among students.",
    tip: "Do not reply, take screenshots and report to the platform and the police." },
  { id: 9, title: "Sextortion and Privacy Violation", cat: "Personal", law: "IT Act 66E, 67, 67A",
    text: "Capturing or publishing private images and threatening to share them unless money is paid.",
    tip: "Do not pay. Stop the chat, save proof and call 1930 immediately." },
  { id: 10, title: "Online Job and Lottery Scams", cat: "Financial", law: "IT Act 66D; IPC 420",
    text: "False job offers, prizes or investment schemes that ask for a registration fee first.",
    tip: "A genuine employer never asks money for a job. Verify on the official website." },
  { id: 11, title: "Fake News and Misinformation", cat: "Social", law: "IPC 153A, 505; IT Act 69A",
    text: "Spreading false or misleading information, including deepfakes, to create panic or hatred.",
    tip: "Check the source before forwarding any message." },
  { id: 12, title: "Software Piracy and Copyright Theft", cat: "Social", law: "Copyright Act 1957, Sec 63; IT Act 66",
    text: "Illegal copying, sharing or selling of software, films and e-books without the owner's permission.",
    tip: "Use licensed or open-source software." }
];

(function () {
  var list = document.getElementById("crimeList");
  var search = document.getElementById("crimeSearch");
  var cat = document.getElementById("crimeCat");
  var counter = document.getElementById("crimeCount");
  if (!list) return;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render() {
    var q = search.value.trim().toLowerCase();
    var c = cat.value;
    var shown = CRIMES.filter(function (x) {
      var matchCat = c === "all" || x.cat === c;
      var matchText = !q || (x.title + " " + x.text).toLowerCase().indexOf(q) !== -1;
      return matchCat && matchText;
    });
    counter.textContent = shown.length + " of " + CRIMES.length + " types shown";
    if (!shown.length) {
      list.innerHTML = '<p class="card">No cybercrime type matches your search.</p>';
      return;
    }
    list.innerHTML = shown.map(function (x) {
      return '<article class="card" data-cat="' + esc(x.cat) + '">' +
        '<span class="tag">' + esc(x.cat) + '</span>' +
        '<h3>' + esc(x.title) + '</h3>' +
        '<p>' + esc(x.text) + '</p>' +
        '<p class="law">Law: ' + esc(x.law) + '</p>' +
        '<p><b>Safety tip:</b> ' + esc(x.tip) + '</p></article>';
    }).join("");
  }

  search.addEventListener("input", render);
  cat.addEventListener("change", render);
  render();
})();
