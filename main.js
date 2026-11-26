// main.js - common behaviour for all pages: theme toggle, mobile menu, active link
(function () {
  var root = document.documentElement;

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ }
  }

  var savedTheme = safeGet("cybersafe_theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);

  var themeBtn = document.getElementById("themeBtn");
  function paintThemeBtn() {
    if (themeBtn) themeBtn.textContent = root.getAttribute("data-theme") === "dark" ? "☀" : "☾";
  }
  paintThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      safeSet("cybersafe_theme", next);
      paintThemeBtn();
    });
  }

  var menuBtn = document.getElementById("menuBtn");
  var links = document.getElementById("navLinks");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", function () { links.classList.toggle("open"); });
  }

  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("#navLinks a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
