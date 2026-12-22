// Two small things to try, and a badge that swings.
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

  // Give the badge a nudge and it swings again.
  const lanyard = document.querySelector(".lanyard");
  if (lanyard) {
    let settled = false;
    lanyard.addEventListener("animationend", () => { settled = true; });
    lanyard.addEventListener("pointerenter", () => {
      if (!settled) return;
      settled = false;
      lanyard.classList.remove("again");
      void lanyard.offsetWidth;
      lanyard.classList.add("again");
    });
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
