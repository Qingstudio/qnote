(() => {
  const header = document.getElementById("site-header");
  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const tabs = Array.from(document.querySelectorAll(".tour-tab"));
  const image = document.getElementById("tour-image");
  const title = document.getElementById("tour-title");
  const description = document.getElementById("tour-description");
  const original = document.getElementById("tour-original");
  const panel = document.getElementById("tour-panel");
  const shots = ["library", "editor", "highlights", "qa", "calendar"];

  for (const shot of shots) {
    const preload = new Image();
    preload.src = `assets/${shot}.webp`;
  }

  const selectTab = (tab, focus = false) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    panel.setAttribute("aria-labelledby", tab.id);
    title.textContent = tab.dataset.title;
    description.textContent = tab.dataset.description;
    original.href = `assets/${tab.dataset.shot}.webp`;
    image.alt = `QNote ${tab.dataset.title}界面截图`;
    image.classList.add("is-changing");

    const nextSource = `assets/${tab.dataset.shot}.webp`;
    const reveal = () => {
      image.src = nextSource;
      image.classList.remove("is-changing");
    };

    if (image.complete && image.src.endsWith(nextSource)) {
      image.classList.remove("is-changing");
    } else {
      const next = new Image();
      next.onload = reveal;
      next.onerror = reveal;
      next.src = nextSource;
    }

    if (focus) tab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        selectTab(tabs[nextIndex], true);
      }
    });
  });

  const macCard = document.querySelector('[data-platform="mac"]');
  if (macCard) {
    const ua = navigator.userAgent || "";
    const platformName = navigator.platform || "";
    const isMac = /Mac/.test(platformName + ua) && !/iPhone|iPad|iPod/.test(platformName + ua);
    macCard.classList.toggle("is-recommended", isMac || !macCard.classList.contains("is-recommended"));
  }
})();
