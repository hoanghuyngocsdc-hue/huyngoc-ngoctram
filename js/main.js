(function () {
  const W = window.WEDDING;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);

  const pad = (n) => String(n).padStart(2, "0");
  const dots = (d) => `${pad(d.getDate())} . ${pad(d.getMonth() + 1)} . ${d.getFullYear()}`;
  const shortDate = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  const initial = (name) => name.trim().split(/\s+/).pop().charAt(0).toUpperCase();
  const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const normalize = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  // Link gọn: ?k=<base64url("<số thứ tự bên mời><tên khách>")>. Link cũ ?to=&side= vẫn dùng được.
  const decodeKey = (k) => {
    try {
      const bin = atob(k.replace(/-/g, "+").replace(/_/g, "/"));
      return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    } catch { return ""; }
  };
  const key = params.get("k") ? decodeKey(params.get("k")) : "";
  const keyFamily = /^\d/.test(key) ? W.families[+key[0]] : null;
  const keySide = keyFamily ? keyFamily.side : null;
  const guest = ((key ? key.replace(/^\d/, "") : params.get("to")) || "").trim() || W.defaultGuest;
  const mainDate = new Date(W.mainDate);

  // ---------- Nội dung tĩnh ----------
  function fillText() {
    document.title = guest === W.defaultGuest ? W.siteTitle : `Trân trọng kính mời ${guest} | ${W.siteTitle}`;
    const bind = {
      "[data-guest]": guest,
      "[data-groom]": W.groom.name,
      "[data-bride]": W.bride.name,
      "[data-groom-full]": W.groom.fullName,
      "[data-bride-full]": W.bride.fullName,
      "[data-groom-intro]": W.groom.intro,
      "[data-bride-intro]": W.bride.intro,
      "[data-quote]": W.quote,
      "[data-invitation]": W.invitation,
      "[data-main-date-dots]": dots(mainDate),
      "[data-main-date-short]": shortDate(mainDate),
      "[data-monogram]": W.monogram || `${initial(W.groom.name)}&${initial(W.bride.name)}`
    };
    for (const [sel, val] of Object.entries(bind)) $$(sel).forEach((e) => (e.textContent = val));
    if (!guest) $$("[data-guest]").forEach((e) => e.classList.add("guest-blank"));
    $$("[data-groom-intro], [data-bride-intro]").forEach((e) => (e.hidden = !e.textContent.trim()));
    $$("[data-cover]").forEach((e) => setPhoto(e, PHOTOS.cover, "assets/images/cover.svg"));
    setPhoto($("[data-groom-photo]"), PHOTOS.groom, "assets/images/groom.svg");
    setPhoto($("[data-bride-photo]"), PHOTOS.bride, "assets/images/bride.svg");
    if (guest !== W.defaultGuest) $("[data-guest-input]").value = guest;
  }

  // Danh sách ảnh do build_photos.py tạo ra (js/photos.js)
  const PHOTOS = window.PHOTOS || {};
  function setPhoto(img, src, fallback) {
    img.onerror = () => { img.onerror = null; img.src = fallback; };
    img.src = src || fallback;
  }

  function renderFamilies() {
    const box = $("#families");
    W.families.forEach((f) => {
      const d = el("div", "family");
      d.append(el("h3", "", f.side));
      f.members.forEach((m) => d.append(el("p", "", m)));
      if (f.address) d.append(el("p", "addr", f.address));
      box.append(d);
    });
  }

  // ---------- Lịch lễ & tiệc ----------
  function renderEvents() {
    const eventSides = new Set(W.events.map((e) => e.side));
    const sides = [...new Set([...W.families.map((f) => f.side).filter((s) => eventSides.has(s)), ...eventSides])];
    const wanted = keySide || params.get("side");
    let current = (wanted && sides.find((s) => normalize(s).includes(normalize(wanted)))) || sides[0];

    const tabs = $("#eventTabs");
    if (sides.length < 2) tabs.hidden = true;
    sides.forEach((s) => {
      const b = el("button", "", s);
      b.type = "button";
      b.onclick = () => { current = s; draw(); };
      tabs.append(b);
    });

    function draw() {
      $$("button", tabs).forEach((b) => b.classList.toggle("active", b.textContent === current));
      const box = $("#events");
      box.innerHTML = "";
      W.events.filter((e) => e.side === current).forEach((ev) => {
        const d = new Date(ev.time);
        const card = el("article", "card event");
        card.append(el("h3", "", ev.title));
        const t = el("div", "event-time");
        t.append(el("span", "weekday", WEEKDAYS[d.getDay()]), el("span", "clock", `${pad(d.getHours())}:${pad(d.getMinutes())}`), el("span", "date", `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`));
        card.append(t, el("p", "lunar", ev.lunar || window.lunarText(d)));
        if (ev.place) card.append(el("p", "place", ev.place));
        if (ev.address) card.append(el("p", "address", ev.address));
        const a = el("a", "map-link", "⚲ Xem bản đồ");
        a.href = ev.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.address || ev.place)}`;
        a.target = "_blank";
        a.rel = "noopener";
        card.append(a);
        box.append(card);
      });
    }
    draw();

    const sel = $("#rsvpSide");
    W.families.forEach((f) => sel.append(new Option(`Khách ${f.side.toLowerCase()}`, f.side)));
    sel.value = current;
  }

  // ---------- Đếm ngược & lịch ----------
  function renderCountdown() {
    const box = $("#countdown");
    const units = [["days", "Ngày"], ["hours", "Giờ"], ["mins", "Phút"], ["secs", "Giây"]];
    const nums = {};
    units.forEach(([k, label]) => {
      const u = el("div", "unit");
      nums[k] = el("span", "num", "00");
      u.append(nums[k], el("span", "lbl", label));
      box.append(u);
    });
    function tick() {
      const diff = mainDate - Date.now();
      if (diff <= 0) {
        box.innerHTML = "";
        box.append(el("p", "done", "Hôn lễ đã diễn ra ♥"));
        return clearInterval(timer);
      }
      const s = Math.floor(diff / 1000);
      nums.days.textContent = Math.floor(s / 86400);
      nums.hours.textContent = pad(Math.floor((s % 86400) / 3600));
      nums.mins.textContent = pad(Math.floor((s % 3600) / 60));
      nums.secs.textContent = pad(s % 60);
    }
    const timer = setInterval(tick, 1000);
    tick();
  }

  function renderCalendar() {
    const y = mainDate.getFullYear(), m = mainDate.getMonth();
    const box = $("#calendar");
    box.classList.add("card");
    box.append(el("div", "cal-head", `Tháng ${m + 1} · ${y}`));
    const grid = el("div", "cal-grid");
    ["CN", "T2", "T3", "T4", "T5", "T6", "T7"].forEach((d) => grid.append(el("span", "dow", d)));
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    for (let i = 0; i < first; i++) grid.append(el("span"));
    for (let d = 1; d <= total; d++) {
      grid.append(el("span", d === mainDate.getDate() ? "day wedding" : "day", d));
    }
    box.append(grid);
  }

  // ---------- Album + lightbox ----------
  function renderAlbum() {
    const box = $("#album");
    const lb = $("#lightbox"), img = $("img", lb);
    let idx = 0;
    const photos = () => $$("img", box);
    const show = (i) => {
      const list = photos();
      idx = (i + list.length) % list.length;
      img.src = list[idx].currentSrc || list[idx].src;
    };
    const add = (src) => {
      const im = el("img");
      im.src = src;
      im.loading = "lazy";
      im.alt = "Ảnh cưới";
      im.onclick = () => { show(photos().indexOf(im)); lb.hidden = false; };
      im.onerror = () => im.remove();
      box.append(im);
    };
    const album = PHOTOS.album && PHOTOS.album.length
      ? PHOTOS.album
      : Array.from({ length: 8 }, (_, i) => `assets/images/album-${i + 1}.svg`);
    album.forEach(add);
    $(".lb-prev", lb).onclick = () => show(idx - 1);
    $(".lb-next", lb).onclick = () => show(idx + 1);
    lb.onclick = (e) => { if (e.target === lb || e.target.hasAttribute("data-close")) lb.hidden = true; };
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") lb.hidden = true;
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
    let startX = 0;
    lb.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    });
  }

  // ---------- Lưu trữ (demo: localStorage) ----------
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } },
    add: (k, item) => { const list = store.get(k); list.unshift(item); localStorage.setItem(k, JSON.stringify(list)); return list; }
  };

  function renderWishes() {
    const box = $("#wishes");
    const draw = (list) => {
      box.innerHTML = "";
      if (!list.length) return box.append(el("p", "empty", "Chưa có lời chúc nào. Hãy là người đầu tiên!"));
      list.forEach((w) => {
        const c = el("div", "card wish");
        c.append(el("time", "", new Date(w.at).toLocaleDateString("vi-VN")), el("strong", "", w.name), el("p", "", w.message));
        box.append(c);
      });
    };
    draw(store.get("wedding-wishes"));

    const form = $("#wishForm");
    if (guest !== W.defaultGuest) form.name.value = guest;
    form.onsubmit = (e) => {
      e.preventDefault();
      const name = form.name.value.trim(), message = form.message.value.trim();
      if (!name || !message) return;
      draw(store.add("wedding-wishes", { name, message, at: Date.now() }));
      form.message.value = "";
      toast("Cảm ơn lời chúc của bạn ♥");
    };
  }

  function setupRsvp() {
    const form = $("#rsvpForm");
    const result = $("#rsvpResult");
    const extra = $("[data-attend-only]", form);
    form.addEventListener("change", () => (extra.hidden = form.attend.value !== "yes"));
    form.onsubmit = (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      data.name = data.name.trim();
      if (!data.name) return;
      store.add("wedding-rsvp", { ...data, at: Date.now() });
      result.hidden = false;
      result.textContent = data.attend === "yes"
        ? `Cảm ơn ${data.name}! Hẹn gặp bạn trong ngày vui nhé ♥`
        : `Thật tiếc khi thiếu ${data.name}, mong sẽ có dịp gặp nhau sớm!`;
    };
  }

  // ---------- Hộp mừng cưới ----------
  function setupGifts() {
    const modal = $("#giftModal"), box = $("#gifts");
    if (!W.gifts || !W.gifts.length) {
      $("#giftBtn").closest("section").hidden = true;
      return;
    }
    W.gifts.forEach((g) => {
      const c = el("div", "card gift");
      c.append(el("h4", "", g.label));
      const qr = el("img");
      qr.alt = `QR ${g.bankName}`;
      qr.loading = "lazy";
      qr.src = `https://img.vietqr.io/image/${g.bankId}-${g.account}-compact2.png?accountName=${encodeURIComponent(g.holder)}&addInfo=${encodeURIComponent("Mung cuoi " + W.groom.name + " " + W.bride.name)}`;
      c.append(qr, el("p", "", g.bankName), el("p", "acc", g.account), el("p", "muted", g.holder));
      const btn = el("button", "copy", "Sao chép số tài khoản");
      btn.type = "button";
      btn.onclick = () => navigator.clipboard.writeText(g.account).then(() => toast("Đã sao chép số tài khoản"));
      c.append(btn);
      box.append(c);
    });
    $("#giftBtn").onclick = () => (modal.hidden = false);
    modal.onclick = (e) => { if (e.target === modal || e.target.hasAttribute("data-close")) modal.hidden = true; };
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.hidden = true; });
  }

  // ---------- Nhạc nền ----------
  const audio = $("#bgm"), musicBtn = $("#musicBtn");
  const MUSIC = PHOTOS.music || W.music;
  function setupMusic() {
    if (!MUSIC) return;
    audio.src = MUSIC;
    audio.preload = "auto";
    musicBtn.hidden = false;
    const sync = () => musicBtn.classList.toggle("playing", !audio.paused);
    audio.onplay = audio.onpause = sync;
    audio.onerror = () => (musicBtn.hidden = true);
    musicBtn.onclick = () => (audio.paused ? audio.play().catch(() => {}) : audio.pause());
  }

  // ---------- Tim bay nền ----------
  function setupHearts() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const css = document.createElement("style");
    css.textContent = `
      .hearts{position:fixed;inset:0;pointer-events:none;z-index:105;overflow:hidden}
      .modal,.lightbox{z-index:110}
      .heart{position:absolute;bottom:-40px;will-change:transform,opacity;
        animation:heart-rise var(--d) linear forwards}
      .heart svg{display:block;width:100%;height:100%;animation:heart-sway var(--s) ease-in-out infinite alternate}
      @keyframes heart-rise{
        0%{transform:translateY(0) rotate(var(--r0));opacity:0}
        10%{opacity:var(--o)}
        85%{opacity:var(--o)}
        100%{transform:translateY(calc(-100vh - 80px)) rotate(var(--r1));opacity:0}}
      @keyframes heart-sway{from{transform:translateX(calc(var(--x) * -1))}to{transform:translateX(var(--x))}}`;
    document.head.append(css);

    const layer = el("div", "hearts");
    document.body.append(layer);
    const PATH = "M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.8 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.2 1.5-1.9 3.2-3.2 5.4-3.2 3.8 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z";
    const COLORS = ["#9B1C20", "#C4555A", "#D98A8E", "#B8925A"];
    const rand = (a, b) => a + Math.random() * (b - a);

    const spawn = () => {
      if (document.hidden || layer.childElementCount > 18) return;
      const h = el("span", "heart");
      const size = rand(9, 22);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const filled = Math.random() < 0.55;
      h.innerHTML = `<svg viewBox="0 0 24 24"><path d="${PATH}" fill="${filled ? color : "none"}" stroke="${color}" stroke-width="${filled ? 0 : 1.8}"/></svg>`;
      Object.assign(h.style, { left: rand(0, 100) + "vw", width: size + "px", height: size + "px" });
      h.style.setProperty("--d", rand(9, 16) + "s");
      h.style.setProperty("--s", rand(1.6, 3) + "s");
      h.style.setProperty("--x", rand(8, 22) + "px");
      h.style.setProperty("--o", rand(0.45, 0.9).toFixed(2));
      h.style.setProperty("--r0", rand(-25, 25) + "deg");
      h.style.setProperty("--r1", rand(-60, 60) + "deg");
      h.addEventListener("animationend", (e) => { if (e.target === h) h.remove(); });
      layer.append(h);
    };
    for (let i = 0; i < 6; i++) setTimeout(spawn, i * 400);
    setInterval(spawn, 900);
  }

  // ---------- Tự cuộn thiệp ----------
  const autoScroll = (() => {
    const SPEED = 45; // px mỗi giây
    const IDLE_RESUME = 5000; // ms không thao tác thì cuộn tiếp
    let enabled = false, running = false, last = 0, carry = 0, pausedUntil = 0, done = false;

    const css = document.createElement("style");
    css.textContent = `
      .auto-btn{position:fixed;right:max(1rem,calc(50% - 240px + 1rem));bottom:4.4rem;z-index:50;
        width:46px;height:46px;border-radius:50%;border:1px solid var(--red);background:var(--white);
        color:var(--red);font-size:1rem;cursor:pointer;box-shadow:var(--shadow);display:grid;place-items:center}
      .auto-btn[hidden]{display:none}`;
    document.head.append(css);
    const btn = el("button", "auto-btn");
    btn.type = "button";
    btn.hidden = true;
    document.body.append(btn);
    const paint = () => {
      btn.textContent = enabled ? "❚❚" : "▶";
      btn.setAttribute("aria-label", enabled ? "Tắt tự cuộn" : "Bật tự cuộn");
    };

    const overlayOpen = () => !$("#lightbox").hidden || !$("#giftModal").hidden;
    const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    const step = (t) => {
      if (!enabled) { running = false; return; }
      const dt = last ? Math.min(t - last, 100) / 1000 : 0;
      last = t;
      if (t >= pausedUntil && !overlayOpen() && !document.hidden) {
        carry += SPEED * dt;
        const px = Math.floor(carry);
        if (px >= 1) {
          carry -= px;
          window.scrollTo({ top: window.scrollY + px, behavior: "instant" });
        }
        if (atBottom()) { done = true; enabled = false; paint(); running = false; return; }
      }
      requestAnimationFrame(step);
    };
    const run = () => {
      if (running || !enabled) return;
      running = true;
      last = 0;
      requestAnimationFrame(step);
    };

    const userAction = () => { if (enabled) pausedUntil = performance.now() + IDLE_RESUME; };
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((ev) =>
      window.addEventListener(ev, (e) => { if (e.target !== btn) userAction(); }, { passive: true }));

    btn.onclick = () => {
      if (done && atBottom()) window.scrollTo({ top: 0, behavior: "instant" });
      done = false;
      enabled = !enabled;
      pausedUntil = 0;
      paint();
      run();
    };

    return {
      start(delay = 2000) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        btn.hidden = false;
        enabled = true;
        pausedUntil = performance.now() + delay;
        paint();
        run();
      }
    };
  })();

  // ---------- Hiệu ứng & mở thiệp ----------
  function setupReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    $$(".reveal").forEach((s) => io.observe(s));
  }

  function setupIntro() {
    const intro = $("#intro");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("#openBtn").onclick = () => {
      if (MUSIC) audio.play().catch(() => {});
      intro.classList.add("opening");
      setTimeout(() => {
        intro.classList.add("hide");
        document.body.classList.remove("locked");
        autoScroll.start(reduced ? 0 : 2500);
      }, reduced ? 0 : 2600);
    };
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  fillText();
  renderFamilies();
  renderEvents();
  renderCountdown();
  renderCalendar();
  renderAlbum();
  renderWishes();
  setupRsvp();
  setupGifts();
  setupMusic();
  setupReveal();
  setupHearts();
  setupIntro();
})();
