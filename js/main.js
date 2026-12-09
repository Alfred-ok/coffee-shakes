(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => "$" + n.toFixed(2);

  /* ---------------- Data ---------------- */
  const heroDrinks = [
    { name: "Frappuccino Coffee Delight", img: "img/caramel-swirl.png", price: 8.6, rating: "4.9",
      desc: "Espresso, cold milk and ice, blended thick and streaked with caramel. The one people come back for twice in a week." },
    { name: "Double Mocha Cloud", img: "img/mocha-frapp.png", price: 7.4, rating: "4.8",
      desc: "Dark mocha sauce folded into blended coffee, then a tall swirl of whipped cream and a chocolate zig-zag on top." },
    { name: "Java Chip Over Ice", img: "img/java-chip.png", price: 6.9, rating: "4.7",
      desc: "Chunky ice, cold brew and crushed chocolate chips. Less sweet, more bite — for the afternoon slump." },
    { name: "Vanilla Bean Swirl", img: "img/vanilla-bean.png", price: 6.5, rating: "4.8",
      desc: "Madagascar vanilla, a light caramel ribbon and espresso that sinks slowly to the bottom. Stir it, or don't." },
  ];

  const menu = [
    { name: "Caramel Latte",   tag: "buttery, slow-drip caramel", img: "img/caramel-swirl.png", price: 5.6, cat: ["iced"] },
    { name: "Mocha Frapp",     tag: "dark cocoa, whipped crown",  img: "img/mocha-frapp.png",  price: 6.9, cat: ["blended"] },
    { name: "Vanilla Bean",    tag: "creamy, barely sweet",       img: "img/vanilla-bean.png", price: 5.8, cat: ["blended"] },
    { name: "Hazelnut Brew",   tag: "toasted nut, cold brew base", img: "img/java-chip.png",    price: 6.2, cat: ["iced"] },
    { name: "Toffee Nut Crunch", tag: "brown sugar, crunchy top", img: "img/caramel-swirl.png", price: 6.6, cat: ["seasonal", "blended"] },
    { name: "Java Chip",       tag: "chips blended right in",     img: "img/java-chip.png",    price: 6.4, cat: ["blended"] },
    { name: "Salted Cocoa",    tag: "sea salt, dark chocolate",   img: "img/mocha-frapp.png",  price: 6.8, cat: ["seasonal"] },
    { name: "Cold Brew Cream", tag: "20-hour steep, sweet foam",  img: "img/vanilla-bean.png", price: 5.4, cat: ["iced", "seasonal"] },
  ];

  const options = {
    Milk:     [["Whole", 0], ["Oat", .6], ["Almond", .6]],
    Cream:    [["Yes", 0], ["Light", 0], ["No", 0]],
    Toppings: [["Drizzle", 0], ["Chips", .5], ["None", 0]],
  };

  /* ---------------- Cart ---------------- */
  const cart = [];
  const cartList = $("#cartList");
  const toast = $("#toast");
  let toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function addToCart(item) {
    const key = item.name + "|" + (item.note || "");
    const found = cart.find(c => c.key === key);
    if (found) found.qty++;
    else cart.push({ ...item, key, qty: 1 });
    renderCart();
    const btn = $("#cartOpen");
    btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
    showToast(`${item.name} added — ${money(item.price)}`);
  }

  function renderCart() {
    const count = cart.reduce((a, c) => a + c.qty, 0);
    const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = money(total);
    if (!cart.length) { cartList.innerHTML = `<li class="empty">Nothing here yet.<br/>Go pick a cup.</li>`; return; }
    cartList.innerHTML = cart.map((c, i) => `
      <li class="cart-item">
        <img src="${c.img}" alt="">
        <div>
          <h4>${c.name}</h4>
          ${c.note ? `<small>${c.note}</small>` : ""}
          <div class="qty">
            <button data-i="${i}" data-d="-1" aria-label="Less">−</button>
            <span>${c.qty}</span>
            <button data-i="${i}" data-d="1" aria-label="More">+</button>
          </div>
        </div>
        <span class="ip">${money(c.price * c.qty)}</span>
      </li>`).join("");
  }

  cartList.addEventListener("click", e => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    const it = cart[+b.dataset.i];
    it.qty += +b.dataset.d;
    if (it.qty <= 0) cart.splice(+b.dataset.i, 1);
    renderCart();
  });

  const setCart = open => document.body.classList.toggle("cart-open", open);
  $("#cartOpen").addEventListener("click", () => setCart(true));
  $("#cartClose").addEventListener("click", () => setCart(false));
  $("#scrim").addEventListener("click", () => setCart(false));
  document.addEventListener("keydown", e => e.key === "Escape" && setCart(false));
  $("#checkout").addEventListener("click", () => {
    if (!cart.length) return showToast("Your cart is empty");
    cart.length = 0; renderCart(); setCart(false);
    showToast("Order placed — ready in about 8 minutes");
  });
  renderCart();

  /* ---------------- Nav ---------------- */
  const nav = $("#nav");
  $("#burger").addEventListener("click", () => document.body.classList.toggle("nav-open"));
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("nav-open")));

  /* ---------------- Hero ---------------- */
  let heroIdx = 0;
  const thumbs = $("#heroThumbs");
  thumbs.innerHTML = heroDrinks.map((d, i) =>
    `<button class="thumb${i === 0 ? " is-active" : ""}" role="tab" aria-label="${d.name}" data-i="${i}"><img src="${d.img}" alt=""></button>`
  ).join("");

  function setHero(i) {
    if (i === heroIdx) return;
    heroIdx = i;
    const d = heroDrinks[i];
    $$(".thumb", thumbs).forEach((t, j) => t.classList.toggle("is-active", j === i));
    const cup = $("#heroCup"), prod = $("#heroProduct");
    prod.classList.add("swap");
    cup.classList.remove("in"); cup.classList.add("out");
    setTimeout(() => {
      cup.src = d.img; cup.alt = d.name;
      $("#hpName").textContent = d.name;
      $("#hpDesc").textContent = d.desc;
      $("#hpPrice").textContent = money(d.price);
      $("#hpStars").textContent = d.rating;
      cup.classList.remove("out"); cup.classList.add("in");
      prod.classList.remove("swap");
      setTimeout(() => cup.classList.remove("in"), 650);
    }, 340);
  }
  thumbs.addEventListener("click", e => {
    const t = e.target.closest(".thumb");
    if (t) { setHero(+t.dataset.i); restartAuto(); }
  });
  let auto;
  const restartAuto = () => { clearInterval(auto); auto = setInterval(() => setHero((heroIdx + 1) % heroDrinks.length), 7000); };
  restartAuto();
  $("#heroAdd").addEventListener("click", () => {
    const d = heroDrinks[heroIdx];
    addToCart({ name: d.name, price: d.price, img: d.img });
  });

  /* ---------------- Menu carousel ---------------- */
  const track = $("#track");
  track.innerHTML = menu.map((m, i) => `
    <article class="card" data-i="${i}" data-base="${m.price}">
      <img src="${m.img}" alt="${m.name}" loading="lazy">
      <h3>${m.name}</h3>
      <p class="tagline">${m.tag}</p>
      ${Object.entries(options).map(([k, vals]) => `
        <div class="opt" data-opt="${k}"><span>${k}</span>
          <div class="chips">${vals.map(([v, p], j) => `<button class="chip${j === 0 ? " on" : ""}" data-p="${p}">${v}</button>`).join("")}</div>
        </div>`).join("")}
      <div class="card-foot">
        <span class="card-price">${money(m.price)}</span>
        <button class="btn btn-mini add">Add to cart</button>
      </div>
    </article>`).join("");

  const cards = $$(".card", track);
  let visible = cards.slice();
  let active = 1;

  function cardPrice(card) {
    return +card.dataset.base + $$(".chip.on", card).reduce((a, c) => a + +c.dataset.p, 0);
  }

  function layout() {
    visible.forEach((c, i) => {
      c.classList.toggle("is-active", i === active);
      c.classList.toggle("is-near", Math.abs(i - active) === 1);
    });
    const c = visible[active];
    if (!c) return;
    const vp = track.parentElement.clientWidth;
    track.style.transform = `translateX(${vp / 2 - (c.offsetLeft + c.offsetWidth / 2)}px)`;
  }
  const go = d => { active = (active + d + visible.length) % visible.length; layout(); };
  $("#prev").addEventListener("click", () => go(-1));
  $("#next").addEventListener("click", () => go(1));

  track.addEventListener("click", e => {
    const card = e.target.closest(".card");
    if (!card) return;
    const chip = e.target.closest(".chip");
    if (chip) {
      $$(".chip", chip.parentElement).forEach(c => c.classList.toggle("on", c === chip));
      $(".card-price", card).textContent = money(cardPrice(card));
    }
    if (e.target.closest(".add")) {
      const m = menu[+card.dataset.i];
      const note = $$(".opt", card).map(o => $(".chip.on", o).textContent).join(" · ");
      addToCart({ name: m.name, price: cardPrice(card), img: m.img, note });
    }
    const idx = visible.indexOf(card);
    if (idx !== active) { active = idx; layout(); }
  });

  // swipe on touch
  let sx = null;
  track.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true });
  track.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    sx = null;
  });

  // tabs
  const tabs = $$(".tab"), ink = $("#tabInk");
  function moveInk(t) { ink.style.left = t.offsetLeft + "px"; ink.style.width = t.offsetWidth + "px"; }
  tabs.forEach(t => t.addEventListener("click", () => {
    tabs.forEach(x => x.classList.toggle("is-active", x === t));
    moveInk(t);
    const f = t.dataset.filter;
    cards.forEach((c, i) => c.style.display = f === "all" || menu[i].cat.includes(f) ? "" : "none");
    visible = cards.filter(c => c.style.display !== "none");
    active = Math.min(1, visible.length - 1);
    layout();
  }));

  window.addEventListener("resize", () => { layout(); moveInk($(".tab.is-active")); });
  window.addEventListener("load", () => { layout(); moveInk($(".tab.is-active")); });
  layout(); moveInk($(".tab.is-active"));

  /* ---------------- Bands ---------------- */
  $$(".band-row").forEach(row => {
    const word = row.dataset.word;
    row.innerHTML = Array(16).fill(`<span>${word}</span>`).join("");
  });

  /* ---------------- Popular ---------------- */
  $$(".pop").forEach(p => {
    $$("button", p).forEach(b => b.addEventListener("click", () =>
      addToCart({ name: p.dataset.name, price: +p.dataset.price, img: p.dataset.img })));
  });

  /* ---------------- Branch maps (drawn, not stock) ---------------- */
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  $$(".map").forEach(m => {
    const r = rng(+m.dataset.seed * 997 + 13);
    let roads = "", blocks = "";
    for (let i = 0; i < 9; i++) {
      blocks += `<rect x="${r() * 120}" y="${r() * 120}" width="${10 + r() * 22}" height="${8 + r() * 18}" rx="2" fill="#d9d3c4"/>`;
    }
    for (let i = 0; i < 6; i++) {
      const y = r() * 120, y2 = y + (r() - .5) * 60;
      roads += `<path d="M-5 ${y} L125 ${y2}" stroke="#fff" stroke-width="${2 + r() * 3}"/>`;
      const x = r() * 120, x2 = x + (r() - .5) * 50;
      roads += `<path d="M${x} -5 L${x2} 125" stroke="#fff" stroke-width="${1.5 + r() * 2.5}"/>`;
    }
    const river = `<path d="M-10 ${30 + r() * 60} C 40 ${r() * 120}, 70 ${r() * 120}, 130 ${30 + r() * 60}" stroke="#bcd7cf" stroke-width="9" fill="none"/>`;
    const px = 45 + r() * 30, py = 40 + r() * 30;
    m.innerHTML = `<svg viewBox="0 0 120 120">${river}${blocks}<g fill="none">${roads}</g>
      <circle cx="${px}" cy="${py + 2}" r="12" fill="#00704a" opacity=".18"/>
      <path d="M${px} ${py + 4} c-6-7-9-10-9-14a9 9 0 0 1 18 0c0 4-3 7-9 14z" fill="#00704a"/>
      <circle cx="${px}" cy="${py - 10}" r="3.2" fill="#fff"/></svg>`;
  });

  // open / closed indicator, using visitor's local hour
  const hr = new Date().getHours();
  $$(".open").forEach(o => {
    const live = hr >= +o.dataset.open && hr < +o.dataset.close;
    o.classList.toggle("live", live);
    o.textContent = (live ? "Open now · " : "Closed · ") + o.textContent;
  });

  /* ---------------- Contact ---------------- */
  $("#cForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    const name = f.name.value.trim(), email = f.email;
    let ok = true;
    [f.name, email].forEach(i => i.classList.remove("bad"));
    if (!name) { f.name.classList.add("bad"); ok = false; }
    if (!email.checkValidity() || !email.value) { email.classList.add("bad"); ok = false; }
    if (!ok) return;
    const inner = $("#cReply .c-reply-inner");
    inner.classList.add("swap");
    setTimeout(() => {
      $("#replyTitle").textContent = "Thank you!";
      $("#replyText").textContent = `Hang tight, ${name.split(" ")[0]} — we're coming your way soon.`;
      inner.classList.remove("swap");
    }, 300);
    f.reset();
  });

  $("#subForm").addEventListener("submit", e => {
    e.preventDefault();
    e.target.reset();
    $("#subNote").textContent = "You're on the list. First email lands with the next seasonal drop.";
  });

  $("#year").textContent = new Date().getFullYear();

  /* ---------------- Scroll + pointer motion ---------------- */
  const qCup = $("#qCup"), quality = $("#quality");
  const statsEls = $$("[data-count]");
  let counted = false;

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 40);

    const r = quality.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, 1 - r.top / window.innerHeight));
    qCup.style.transform = `translateX(-50%) translateY(${(1 - p) * 80}px) rotate(${(1 - p) * -12}deg) scale(${.85 + p * .15})`;


    if (!counted) {
      const sr = statsEls[0].getBoundingClientRect();
      if (sr.top < window.innerHeight * .9) { counted = true; countUp(); }
    }
  }
  function countUp() {
    statsEls.forEach(el => {
      const end = +el.dataset.count, t0 = performance.now();
      const step = t => {
        const k = Math.min(1, (t - t0) / 1400);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  // beans drift with the pointer (desktop only)
  if (matchMedia("(pointer: fine)").matches) {
    const beans = $$(".bean[data-depth]");
    const base = beans.map(b => getComputedStyle(b).transform === "none" ? "" : getComputedStyle(b).transform);
    window.addEventListener("pointermove", e => {
      const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      beans.forEach((b, i) => {
        const d = +b.dataset.depth;
        b.style.transform = `translate(${dx * d}px, ${dy * d}px) ${base[i]}`;
      });
    });
  }
})();
