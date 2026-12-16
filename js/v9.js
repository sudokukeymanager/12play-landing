// 12play v9 — 메뉴, 시설 슬라이더, 스크롤 등장, 배경 곡선. 라이브러리 없음.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 메뉴
const hd = $("#hd"), btn = $(".menu-btn");
const setMenu = (on) => { hd.classList.toggle("menu-on", on); btn.setAttribute("aria-expanded", on); };
btn.addEventListener("click", () => setMenu(!hd.classList.contains("menu-on")));
document.addEventListener("click", (e) => { if (!hd.contains(e.target)) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// 시설 슬라이더 — 사진과 오른쪽 목록이 함께 움직인다. 움직임 줄이기 설정이면 자동 넘김 없음.
const imgs = $$(".special-img"), items = $$(".special-item");
let cur = 0, timer;
const go = (n) => {
  cur = (n + imgs.length) % imgs.length;
  imgs.forEach((el, k) => el.classList.toggle("on", k === cur));
  items.forEach((el, k) => {
    el.classList.toggle("on", k === cur);
    el.querySelector(".special-tab").setAttribute("aria-pressed", k === cur);
  });
  clearInterval(timer);
  if (!still) timer = setInterval(() => go(cur + 1), 6500);
};
items.forEach((el, k) => el.querySelector(".special-tab").addEventListener("click", () => go(k)));
$(".special-prev").addEventListener("click", () => go(cur - 1));
$(".special-next").addEventListener("click", () => go(cur + 1));
go(0);

// 스크롤 등장
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$("[data-reveal]").forEach((el) => io.observe(el));
} else document.documentElement.classList.add("no-io");

// 배경 곡선 — 스크롤만큼 그려진다
const path = $(".scroll-line"), area = $(".line-area");
if (path && !still) {
  const len = path.getTotalLength();
  path.style.strokeDasharray = len;
  const draw = () => {
    const r = area.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight)));
    path.style.strokeDashoffset = len * (1 - p);
  };
  draw();
  addEventListener("scroll", draw, { passive: true });
} else if (path) path.style.strokeDasharray = "none";
