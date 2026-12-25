// Two small things to try.
(() => {
  // Nutrition: a small version of the pasta-lunch activity.
  const plate = document.querySelector("[data-plate]");
  if (plate) {
    const foods = {
      chicken: { name: "Chicken", roles: ["Protein"], adds: "Chicken adds protein." },
      "black-beans": { name: "Black beans", roles: ["Protein", "Fiber"], adds: "Black beans add protein and fiber." },
      broccoli: { name: "Broccoli", roles: ["Fiber"], adds: "Broccoli adds fiber." },
      soda: { name: "Soda", roles: [], adds: "Soda adds sugar, and the pasta already covers carbohydrate." },
    };
    const buttons = [...plate.querySelectorAll("button")];
    const dish = plate.querySelector(".plate div");
    const say = plate.querySelector(".say");
    let picked = [];
    const update = () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", picked.includes(b.value)));
      dish.replaceChildren(...["pasta", ...picked].map((f) => Object.assign(new Image(), { src: `media/food/${f}.webp`, alt: "" })));
      const have = new Set(["Carbohydrate", ...picked.flatMap((f) => foods[f].roles)]);
      plate.querySelectorAll(".roles span").forEach((s) => s.classList.toggle("on", have.has(s.textContent)));
      const missing = ["Protein", "Fiber"].filter((x) => !have.has(x));
      const adds = picked.map((f) => foods[f].adds).join(" ");
      say.textContent = !picked.length ? "Pasta covers carbohydrate. What is this plate missing?"
        : missing.length ? `${adds} Still missing: ${missing.join(" and ").toLowerCase()}.`
        : `${adds} Now every role is covered.`;
    };
    buttons.forEach((b) => b.addEventListener("click", () => {
      picked = picked.includes(b.value) ? picked.filter((f) => f !== b.value) : [...picked, b.value].slice(-2);
      update();
    }));
  }

  // Research: code a student message with our codebook. The messages are made up.
  const coder = document.querySelector("[data-coder]");
  if (coder) {
    const messages = [
      { text: "What score would you give my introduction?", code: 0, why: "The student wants a judgment, not a rewrite. This was the most common kind of message." },
      { text: "Here’s my second paragraph. Can you make it flow better?", code: 1, why: "The words are the student’s own, and they’re asking the AI to rework them." },
      { text: "That’s not my point. Keep your first idea and drop the rest.", code: 6, also: 2, why: "The student is directing the AI. You could also argue for “Revise AI text,” and that’s exactly why we coded separately and then compared." },
      { text: "It’s a report for my client, who isn’t an engineer.", code: 5, why: "There’s no request here. The student is explaining the audience before asking for anything." },
    ];
    const question = coder.querySelector(".cq");
    const say = coder.querySelector(".say");
    const options = [...coder.querySelectorAll(".opts button")];
    let at = 0;
    const show = () => {
      question.textContent = `“${messages[at].text}”`;
      say.textContent = `Message ${at + 1} of ${messages.length}. Which code fits best?`;
      options.forEach((b) => { b.classList.remove("right"); b.setAttribute("aria-pressed", "false"); });
    };
    options.forEach((b, i) => b.addEventListener("click", () => {
      const m = messages[at];
      options.forEach((o, n) => { o.setAttribute("aria-pressed", String(o === b)); o.classList.toggle("right", n === m.code); });
      const lead = i === m.code ? "Yes, that’s the one." : i === m.also ? "Close, and a fair argument." : `The codebook would say “${options[m.code].textContent}.”`;
      say.textContent = `${lead} ${m.why}`;
    }));
    coder.querySelector("[data-next]").addEventListener("click", () => { at = (at + 1) % messages.length; show(); });
    show();
  }
})();

// Quiet by default. Things move only when someone hovers, focuses, taps or scrolls to them on a phone.
(() => {
  // The cup in the header fills as you read.
  const root = document.documentElement;
  let queued = false;
  const pour = () => {
    queued = false;
    const room = root.scrollHeight - innerHeight;
    root.style.setProperty("--fill", room > 0 ? Math.min(1, scrollY / room).toFixed(3) : 1);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(pour); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  pour();

  // The cup in the footer changes the invitation.
  const cup = document.querySelector(".sign .cup");
  const line = document.querySelector(".sign h2");
  cup.addEventListener("click", () => {
    const on = cup.getAttribute("aria-pressed") !== "true";
    cup.setAttribute("aria-pressed", String(on));
    cup.closest(".foot").classList.toggle("coffee", on);
    line.textContent = on ? "Let’s talk over coffee." : "Let’s work together.";
  });

  // Phones and tablets have no hover, so each piece plays once when it scrolls into view.
  if (matchMedia("(hover: none)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      seen.unobserve(target);
      target.classList.add("play");
      if (target.classList.contains("workcard")) setTimeout(() => target.classList.remove("play"), 5500);
    }), { threshold: .7 });
    document.querySelectorAll("[data-play]").forEach((el) => seen.observe(el));
  }
})();

// What I do: pick one on the left, read it on the right. Phones show all four.
(() => {
  const list = document.querySelector(".pick-list");
  if (!list) return;
  const tabs = [...list.children];
  const choose = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.dataset.pane).hidden = !on;
  });
  list.setAttribute("role", "tablist");
  tabs.forEach((t, i) => {
    const pane = document.getElementById(t.dataset.pane);
    t.setAttribute("role", "tab");
    t.setAttribute("aria-controls", pane.id);
    pane.setAttribute("role", "tabpanel");
    pane.setAttribute("aria-labelledby", t.id);
    t.addEventListener("click", () => choose(t));
    t.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      choose(next); next.focus();
    });
  });
  choose(tabs[0]);
})();
