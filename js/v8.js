// 12play v8 — 메뉴, 스크롤 등장, 하루 선 그리기. 라이브러리 없음.
document.documentElement.classList.add("js");
const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 메뉴
const hd = $("#hd"), btn = $(".menu-btn");
const setMenu = (on) => {
  hd.classList.toggle("menu-on", on);
  document.body.classList.toggle("lock", on);
  btn.setAttribute("aria-expanded", on);
  btn.textContent = on ? "CLOSE" : "MENU";
};
// 첫 화면 사진을 지나면 흰 로고를 숨긴다 (밝은 바탕에서 안 보이므로)
const onScroll = () => hd.classList.toggle("down", scrollY > 80);
onScroll();
addEventListener("scroll", onScroll, { passive: true });
btn.addEventListener("click", () => setMenu(!hd.classList.contains("menu-on")));
document.addEventListener("click", (e) => { if (!hd.contains(e.target)) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
$(".gnb").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

// 스크롤 등장
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

// 아이의 하루 — 스크롤한 만큼 선이 이어진다 (마야스테이 배경 라인)
const day = $(".day"), path = $(".day-line path");
if (!reduce && day) {
  const draw = () => {
    const r = day.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    path.style.setProperty("--draw", 1 - p);
  };
  draw();
  addEventListener("scroll", draw, { passive: true });
}

// 상세 페이지 전체 화면 슬라이드 — 5초마다 넘김, 화살표로도 넘김
const slides = document.querySelectorAll(".rm-slide");
if (slides.length) {
  let now = 0, timer;
  const go = (n) => {
    slides[now].classList.remove("on");
    now = (n + slides.length) % slides.length;
    slides[now].classList.add("on");
    if (slides[now].loading === "lazy") slides[now].loading = "eager";
    $(".rm-now").textContent = String(now + 1).padStart(2, "0");
  };
  const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(now + 1), 5000); };
  $(".rm-prev").addEventListener("click", () => { go(now - 1); auto(); });
  $(".rm-next").addEventListener("click", () => { go(now + 1); auto(); });
  auto();
}

// 다른 페이지에서 #앵커로 들어오면(메뉴의 1층 화장실 등) 그 자리로 이동
if (location.hash) addEventListener("load", () => document.querySelector(location.hash)?.scrollIntoView());

// 작은 사진: 화면에 들어오면 아래에서 올라온다
const riseIo = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("up"); riseIo.unobserve(e.target); }
}), { rootMargin: "0px 0px -20% 0px" }); // 화면 아래 20% 지점까지 올라와야 시작 — 스크롤 움직임과 섞이지 않게
document.querySelectorAll(".rise").forEach((el) => riseIo.observe(el));

// 큰 사진: 시차 이동 — 틀이 화면을 지나는 동안 사진이 틀 높이의 -20% → +20%
const pxs = [...document.querySelectorAll(".px")];
if (pxs.length && !reduce) {
  let ticking = false;
  const move = () => {
    ticking = false;
    for (const box of pxs) {
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const p = (innerHeight - r.top) / (innerHeight + r.height);
      box.firstElementChild.style.transform = `translateY(${(p - 0.5) * 0.4 * r.height}px)`;
    }
  };
  move();
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
  addEventListener("resize", move);
}
