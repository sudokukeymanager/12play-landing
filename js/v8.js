// 12play v8 — 메뉴, 스크롤 등장. 라이브러리 없음.
document.documentElement.classList.add("js");
const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 메뉴
const hd = $("#topbar"), btn = $(".nav-toggle");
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
$(".sitenav").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

// 스크롤 등장
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

// 상세 페이지 전체 화면 슬라이드 — 5초마다 넘김, 화살표로도 넘김
const slides = document.querySelectorAll(".rm-slide");
if (slides.length > 1) {
  const dots = $(".rm-dots").children;
  let now = 0, timer;
  const go = (n) => {
    slides[now].classList.remove("is-now");
    dots[now].classList.remove("is-now");
    now = (n + slides.length) % slides.length;
    slides[now].classList.add("is-now");
    if (slides[now].loading === "lazy") slides[now].loading = "eager";
    $(".rm-now").textContent = String(now + 1).padStart(2, "0");
    dots[now].classList.add("is-now");
  };
  const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(now + 1), 5000); };
  $(".rm-prev").addEventListener("click", () => { go(now - 1); auto(); });
  $(".rm-next").addEventListener("click", () => { go(now + 1); auto(); });
  auto();
}

// 방문자 리뷰 — 높이가 제각각인 카드를 가장 짧은 줄 밑에 차례로 쌓는다. 24개씩 더 보기(스크립트가 없으면 모두 보인다)
const more = $(".rv-more");
if (more) {
  const grid = $(".rv-grid"), cards = [...grid.children];
  const wide = matchMedia("(min-width: 1025px)"), mid = matchMedia("(min-width: 641px)");
  let n = 0, cols = [];
  const add = (to) => {
    for (; n < Math.min(to, cards.length); n++) cols.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a)).append(cards[n]);
    more.hidden = n >= cards.length;
  };
  const layout = () => {
    const shown = Math.max(n, 24);
    cols = Array.from({ length: wide.matches ? 3 : mid.matches ? 2 : 1 }, () => Object.assign(document.createElement("div"), { className: "rv-col" }));
    grid.replaceChildren(...cols);
    n = 0;
    add(shown);
  };
  more.addEventListener("click", () => add(n + 24));
  wide.addEventListener("change", layout);
  mid.addEventListener("change", layout);
  layout();
}

// 짧은 영상 — 화면에 보일 때만 소리 없이 재생, 누르면 멈춤/재생. 저절로 재생이 막히면 재생 단추를 보여 준다
document.querySelectorAll(".clip").forEach((v) => {
  if (reduce) { v.controls = true; return; }
  let held = false;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) v.pause();
    else if (!held) v.play().catch((err) => { if (err.name === "NotAllowedError") v.controls = true; });
  }, { threshold: 0.2 }).observe(v);
  v.addEventListener("click", () => { if (v.controls) return; held = !v.paused; held ? v.pause() : v.play(); });
});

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

// 추천 여행 코스: 테마 버튼을 누르면 그 코스만 보이기
document.querySelectorAll(".crs").forEach((c) => {
  const tabs = [...c.querySelectorAll(".crs-tabs button")], panels = c.querySelectorAll(".crs-theme");
  tabs.forEach((b, i) => b.addEventListener("click", () => {
    tabs.forEach((t, n) => { t.setAttribute("aria-pressed", n === i); panels[n].hidden = n !== i; });
  }));
});
