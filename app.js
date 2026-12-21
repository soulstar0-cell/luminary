// Art thumbnails open the full project image in a modal dialog.
(() => {
  const dialog = document.getElementById("lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const closeButton = dialog.querySelector(".lightbox-close");
  const triggers = document.querySelectorAll("[data-full]");
  let image = null;
  let opener = null;

  function open(trigger) {
    opener = trigger;

    image = document.createElement("img");
    image.className = "lightbox-img";
    image.decoding = "async";
    image.src = trigger.dataset.full;
    image.alt = trigger.dataset.alt || "";
    dialog.insertBefore(image, closeButton);

    document.documentElement.classList.add("is-locked");
    dialog.showModal();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => open(trigger));
  });

  closeButton.addEventListener("click", close);

  // A click on the backdrop lands on the dialog element itself.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });

  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("is-locked");

    if (image) {
      image.remove();
      image = null;
    }

    if (opener) {
      opener.focus({ preventScroll: true });
      opener = null;
    }
  });
})();

// Project estimate: base price x complexity x timeline, plus extra revisions.
(() => {
  const calc = document.querySelector(".calc");
  if (!calc) return;

  const priceOut = calc.querySelector("#calc-price");
  const revOut = calc.querySelector("#revisions");
  const stepButtons = calc.querySelectorAll("[data-step]");
  const cta = calc.querySelector(".calc-cta");

  const MIN = 1;
  const MAX = 8;
  const INCLUDED = 3;
  const PER_REVISION = 30;
  let revisions = INCLUDED;

  const checked = (name) => calc.querySelector(`input[name="${name}"]:checked`);

  // "Medium" for option rows, the visible text for the plain type tiles.
  function labelOf(input) {
    const face = input.closest(".opt").querySelector(".opt-face");
    return (face.querySelector(".opt-t") || face).textContent.trim();
  }

  function update() {
    const type = checked("project-type");
    const complexity = checked("complexity");
    const timeline = checked("timeline");
    if (!type || !complexity || !timeline) return;

    const base = Number(type.dataset.price);
    const mult = Number(complexity.dataset.mult) * Number(timeline.dataset.mult);
    const extra = (revisions - INCLUDED) * PER_REVISION;
    const total = Math.max(120, Math.round((base * mult + extra) / 5) * 5);

    priceOut.textContent = String(total);
    revOut.textContent = String(revisions);

    stepButtons.forEach((button) => {
      button.disabled = Number(button.dataset.step) < 0 ? revisions <= MIN : revisions >= MAX;
    });

    if (cta) {
      const body = [
        `Project type: ${labelOf(type)}`,
        `Complexity: ${labelOf(complexity)}`,
        `Timeline: ${labelOf(timeline)}`,
        `Revisions: ${revisions}`,
      ].join("\n");

      cta.href =
        "https://mail.google.com/mail/?view=cm&fs=1" +
        `&to=${encodeURIComponent("adrianpascanu30@gmail.com")}` +
        `&su=${encodeURIComponent("Project estimate")}` +
        `&body=${encodeURIComponent(body)}`;
    }
  }

  calc.addEventListener("change", update);

  calc.addEventListener("submit", (event) => event.preventDefault());

  stepButtons.forEach((button) => {
    button.addEventListener("click", () => {
      revisions = Math.min(MAX, Math.max(MIN, revisions + Number(button.dataset.step)));
      update();
    });
  });

  update();
})();
