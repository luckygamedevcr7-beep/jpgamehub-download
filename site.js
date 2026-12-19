(function () {
  var J = window.JP;
  // links from config
  document.querySelectorAll("[data-apk]").forEach(function (a) { a.href = J.APK_URL; });
  document.querySelectorAll("[data-app]").forEach(function (a) { a.href = J.APP_URL; });
  document.querySelectorAll("[data-ver]").forEach(function (e) { e.textContent = J.APK_VERSION; });
  document.querySelectorAll("[data-size]").forEach(function (e) { e.textContent = J.APK_SIZE; });
  document.querySelectorAll("[data-soc]").forEach(function (a) { var p = a.dataset.soc.split("."); var u = J.SOCIAL[p[0]] && J.SOCIAL[p[0]][p[1]]; if (u) a.href = u; });

  // splash (once per visit, tap to skip)
  var sp = document.getElementById("splash"), seen = false;
  try { seen = sessionStorage.getItem("jp_splash") === "1"; } catch (e) {}
  function endSplash() { if (!sp) return; sp.remove(); sp = null; document.body.classList.remove("lock"); try { sessionStorage.setItem("jp_splash", "1"); } catch (e) {} }
  if (sp) {
    if (seen) endSplash();
    else {
      document.body.classList.add("lock");
      sp.addEventListener("click", function () { sp.classList.add("skip"); setTimeout(endSplash, 300); });
      sp.addEventListener("animationend", function (e) { if (e.animationName === "splashOut") endSplash(); });
      setTimeout(endSplash, 5200);
    }
  }

  // nav shadow
  var nav = document.querySelector(".nav");
  function sc() { if (nav) nav.classList.toggle("scrolled", window.scrollY > 20); }
  sc(); window.addEventListener("scroll", sc, { passive: true });

  // reveal on scroll
  var rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 });
    rv.forEach(function (e) { io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add("in"); });

  // gold sparks
  var cv = document.getElementById("sparks");
  if (cv && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var c = cv.getContext("2d"), W, H, dots = [];
    function size() { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; }
    size(); window.addEventListener("resize", size);
    for (var i = 0; i < 46; i++) dots.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .0004 + .00015, a: Math.random() * .6 + .2 });
    (function loop() {
      c.clearRect(0, 0, W, H);
      dots.forEach(function (d) { d.y -= d.v * 16; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); } c.beginPath(); c.fillStyle = "rgba(230,195,106," + d.a + ")"; c.arc(d.x * W, d.y * H, d.r, 0, 6.3); c.fill(); });
      requestAnimationFrame(loop);
    })();
  }

  // phone tilt on pointer move
  document.querySelectorAll("[data-tilt]").forEach(function (box) {
    var ph = box.querySelector(".phone"); if (!ph) return;
    box.addEventListener("pointermove", function (e) { var r = box.getBoundingClientRect(); var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; ph.style.transform = "rotateY(" + x * 16 + "deg) rotateX(" + -y * 12 + "deg)"; });
    box.addEventListener("pointerleave", function () { ph.style.transform = ""; });
  });
})();
