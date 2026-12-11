// "Hello" loader (home page only; html.loading is set by the inline head script).
(function () {
  var root = document.documentElement, box = document.querySelector(".loader");
  if (!box || !root.classList.contains("loading")) return;
  var words = [["Hello","en"],["नमस्ते","hi"],["Bonjour","fr"],["你好","zh"],["Ciao","it"],["こんにちは","ja"],["Olá","pt"],["안녕하세요","ko"],
    ["Hallå","sv"],["ನಮಸ್ಕಾರ","kn"],["Guten tag","de"],["வணக்கம்","ta"],["Hallo","nl"],["నమస్కారం","te"],["السلام علیکم","ur"],["नमस्कार","mr"]];
  var word = box.querySelector(".loader-word"), bar = box.querySelector(".loader-bar"), i = 0, done = false;
  var timer = setInterval(function () {
    i++;
    bar.style.width = Math.round(i / words.length * 100) + "%";
    if (i >= words.length) finish(360);
    else { word.textContent = words[i][0]; word.lang = words[i][1]; }
  }, 450);
  function finish(delay) {
    if (done) return;
    done = true;
    clearInterval(timer);
    removeEventListener("keydown", skip);
    removeEventListener("pointerdown", skip);
    setTimeout(function () {
      box.classList.add("out");
      setTimeout(function () { root.classList.remove("loading"); }, 1000);
    }, delay);
  }
  function skip() { bar.style.width = "100%"; finish(0); }
  addEventListener("keydown", skip);
  addEventListener("pointerdown", skip);
})();

// Contact form: open the visitor's email app with a tidy message. Without JS the form's
// own mailto action still works, just with a rawer body.
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    var services = [].map.call(form.querySelectorAll("input[name=services]:checked"),
      function (c) { return c.value; }).join(", ");
    var body = "Name: " + f.name.value + "\nEmail: " + f.email.value +
      (f.organization.value ? "\nOrganization: " + f.organization.value : "") +
      (services ? "\nLooking for: " + services : "") + "\n\n" + f.message.value;
    location.href = form.action + "?subject=" + encodeURIComponent("Portfolio contact from " + f.name.value) +
      "&body=" + encodeURIComponent(body);
    document.getElementById("form-note").hidden = false;
  });
})();
