/* Mobile menu, budget calculator and copy button. The site works without JavaScript too. */
(() => {
  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  if (btn && nav) {
    const set = (open) => {
      nav.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? btn.dataset.close : btn.dataset.open;
    };
    btn.addEventListener("click", () => set(!nav.classList.contains("open")));
    nav.addEventListener("click", (e) => e.target.closest("a") && set(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); }
    });
    matchMedia("(min-width: 861px)").addEventListener("change", () => set(false));
  }

  const copy = document.querySelector("[data-copy]");
  if (copy) {
    copy.addEventListener("click", async () => {
      const src = document.querySelector(copy.dataset.copy);
      const text = [...src.querySelectorAll("dl > div")].map((d) => d.querySelector("dt").textContent.trim() + "\n(" + d.querySelector("dd").textContent.trim() + ")\n").join("\n\n");
      const label = copy.textContent;
      try { await navigator.clipboard.writeText(text); copy.textContent = copy.dataset.done; }
      catch (e) { copy.textContent = copy.dataset.fail; }
      setTimeout(() => (copy.textContent = label), 2500);
    });
  }

  const calc = document.getElementById("calc");
  if (calc) {
    const out = calc.querySelector("output");
    const eur = (n) => (Math.round(n / 100) * 100).toLocaleString("de-DE") + " €";
    const RENT = { regional: [150, 300], gross: [150, 400], leit: [400, 800] };
    const BUILD = { system: [250, 450], miete: [400, 800], individuell: [800, 1200] };
    const run = () => {
      const v = (id) => calc.querySelector("#" + id).value;
      const num = (id, lo, hi) => Math.min(hi, Math.max(lo, parseFloat(v(id)) || lo));
      const m2 = num("c-m2", 4, 500);
      const team = num("c-team", 1, 40) * num("c-tage", 1, 14) * num("c-reise", 0, 1000);
      const rent = RENT[v("c-messe")].map((x) => x * m2);
      const build = BUILD[v("c-stand")].map((x) => x * m2);
      const extra = [(rent[0] + build[0] + team) * 0.15, (rent[1] + build[1] + team) * 0.2];
      const parts = [["Standfläche", rent], ["Standbau", build], ["Reise und Unterkunft", [team, team]], ["Nebenkosten", extra]];
      const sum = [0, 1].map((i) => parts.reduce((s, p) => s + p[1][i], 0));
      const max = Math.max(...parts.map((p) => p[1][1]));
      out.querySelector(".sum").textContent = eur(sum[0]) + " bis " + eur(sum[1]);
      const bars = out.querySelector(".bars");
      bars.textContent = "";
      parts.sort((a, b) => b[1][1] - a[1][1]).forEach(([name, [lo, hi]]) => {
        const row = document.createElement("div");
        row.className = "bar";
        const a = document.createElement("span"), b = document.createElement("span"), c = document.createElement("span"), i = document.createElement("i");
        a.textContent = name; i.style.width = Math.max(1, (hi / max) * 100) + "%"; b.append(i);
        c.textContent = lo === hi ? eur(lo) : eur(lo) + " – " + eur(hi);
        row.append(a, b, c); bars.append(row);
      });
    };
    calc.addEventListener("input", run);
    calc.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
    run();
  }
})();
