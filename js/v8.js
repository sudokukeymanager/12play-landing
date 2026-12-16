// 12play v8 — 메뉴, 스크롤 등장, 하루 선 그리기. 라이브러리 없음.
document.documentElement.classList.add("js");
const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 메뉴
const hd = $("#hd"), btn = $(".menu-btn");
const setMenu = (on) => { hd.classList.toggle("menu-on", on); btn.setAttribute("aria-expanded", on); };
btn.addEventListener("click", () => setMenu(!hd.classList.contains("menu-on")));
document.addEventListener("click", (e) => { if (!hd.contains(e.target)) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
$(".gnb").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

// 스크롤 등장
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

// 아이의 하루 — 스크롤한 만큼 선이 이어진다 (마야스테이 배경 라인)
const day = $(".day"), path = $(".day-line path");
if (!reduce) {
  const draw = () => {
    const r = day.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    path.style.setProperty("--draw", 1 - p);
  };
  draw();
  addEventListener("scroll", draw, { passive: true });
}
