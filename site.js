(() => {
  const overlay = document.getElementById("menu-overlay");
  const openers = document.querySelectorAll("[data-menu-open]");
  const closers = document.querySelectorAll("[data-menu-close]");
  if (!overlay) return;
  let lastFocus = null;

  const focusables = () =>
    [...overlay.querySelectorAll("a[href], button:not([disabled])")].filter((el) => el.offsetParent !== null);

  const setOpen = (open) => {
    overlay.hidden = !open;
    overlay.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("menu-open", open);
    openers.forEach((el) => el.setAttribute("aria-expanded", open ? "true" : "false"));
    if (open) {
      lastFocus = document.activeElement;
      const first = overlay.querySelector(".menu-link") || focusables()[0];
      if (first) first.focus();
    } else if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  };

  openers.forEach((el) =>
    el.addEventListener("click", (e) => {
      e.preventDefault();
      setOpen(true);
    })
  );
  closers.forEach((el) =>
    el.addEventListener("click", (e) => {
      // Only the close button stays on the page; real links (e.g. "Work") navigate.
      const href = el.getAttribute("href");
      if (!href || href === "#") e.preventDefault();
      setOpen(false);
    })
  );
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (overlay.hidden) return;
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "Tab") {
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
