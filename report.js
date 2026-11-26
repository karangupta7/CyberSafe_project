// report.js - cybercrime complaint form: validation, localStorage storage, tracking
var STORE_KEY = "cybersafe_reports";

function validateReport(d) {
  var e = {};
  if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(d.name.trim())) e.name = "Enter a valid name (2 to 60 letters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = "Enter a valid e-mail address.";
  if (!/^[6-9]\d{9}$/.test(d.phone.trim())) e.phone = "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.";
  if (!d.category) e.category = "Select the type of cybercrime.";
  if (!d.date) e.date = "Select the date of the incident.";
  else if (new Date(d.date) > new Date()) e.date = "The incident date cannot be in the future.";
  if (d.loss !== "" && (isNaN(Number(d.loss)) || Number(d.loss) < 0)) e.loss = "Loss amount must be a positive number.";
  if (d.description.trim().length < 30) e.description = "Describe the incident in at least 30 characters.";
  return e;
}

function readReports() {
  try {
    var data = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (err) {
    return [];   // damaged value: treat as empty
  }
}

function saveReports(list) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (err) { /* blocked */ }
}

function makeComplaintId(date) {
  var ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
  var rand = Math.floor(1000 + Math.random() * 9000);
  return "CS-" + ymd + "-" + rand;
}

(function () {
  var form = document.getElementById("reportForm");
  if (!form) return;

  var notice = document.getElementById("notice");
  var tbody = document.getElementById("reportRows");
  var emptyMsg = document.getElementById("emptyMsg");
  document.getElementById("date").max = new Date().toISOString().slice(0, 10);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function showErrors(errors) {
    ["name", "email", "phone", "category", "date", "loss", "description"].forEach(function (f) {
      var box = document.getElementById("f-" + f);
      box.classList.toggle("invalid", !!errors[f]);
      box.querySelector(".err").textContent = errors[f] || "";
    });
  }

  function renderTable() {
    var list = readReports();
    emptyMsg.style.display = list.length ? "none" : "block";
    tbody.innerHTML = list.map(function (r) {
      return "<tr><td>" + esc(r.id) + "</td><td>" + esc(r.category) + "</td><td>" + esc(r.date) +
        '</td><td><span class="badge">' + esc(r.status) + "</span></td></tr>";
    }).join("");
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var d = {
      name: form.name.value, email: form.email.value, phone: form.phone.value,
      category: form.category.value, date: form.date.value, loss: form.loss.value,
      description: form.description.value
    };
    var errors = validateReport(d);
    showErrors(errors);
    if (Object.keys(errors).length) {
      notice.hidden = false;
    notice.className = "notice bad";
      notice.textContent = "Please correct the highlighted fields.";
      return;
    }
    var id = makeComplaintId(new Date());
    var list = readReports();
    list.unshift({
      id: id, name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim(),
      category: d.category, date: d.date, loss: d.loss === "" ? 0 : Number(d.loss),
      description: d.description.trim(), status: "Submitted"
    });
    saveReports(list);
    notice.hidden = false;
    notice.className = "notice ok";
    notice.textContent = "Complaint saved. Your reference number is " + id +
      ". This is a practice portal: also report real incidents on cybercrime.gov.in or call 1930.";
    form.reset();
    renderTable();
  });

  document.getElementById("clearBtn").addEventListener("click", function () {
    saveReports([]);
    renderTable();
    notice.hidden = false;
    notice.className = "notice ok";
    notice.textContent = "All saved complaints were removed from this browser.";
  });

  var trackBtn = document.getElementById("trackBtn");
  trackBtn.addEventListener("click", function () {
    var id = document.getElementById("trackId").value.trim().toUpperCase();
    var out = document.getElementById("trackOut");
    var found = readReports().filter(function (r) { return r.id === id; })[0];
    out.textContent = found
      ? "Status of " + found.id + ": " + found.status + " (" + found.category + ", " + found.date + ")"
      : "No complaint found with this reference number.";
  });

  renderTable();
})();
