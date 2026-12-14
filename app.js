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
