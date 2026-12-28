(() => {
  const saveData = navigator.connection?.saveData === true;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const safeDecode = (value) => {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };

  const header = document.getElementById("site-header");
  const updateHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const navToggle = $(".nav-toggle");
  const mainNav = document.getElementById("main-nav");
  if (navToggle && mainNav) {
    const setNavOpen = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
      mainNav.classList.toggle("is-open", open);
    };
    navToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });
    mainNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setNavOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (navToggle.getAttribute("aria-expanded") === "true" && !event.target.closest(".site-header")) {
        setNavOpen(false);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setNavOpen(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) setNavOpen(false);
    });
  }

  const navLinks = $$("#main-nav a[href^='#']");
  const navSections = navLinks
    .map((link) => ({ link, section: document.getElementById(link.getAttribute("href").slice(1)) }))
    .filter((item) => item.section);
  const pathNav = $$("[data-path-to]");
  const pathSteps = pathNav
    .map((button) => ({
      button,
      step: document.getElementById(button.getAttribute("data-path-to")),
    }))
    .filter((item) => item.step);
  const setPathActive = (id) => {
    pathNav.forEach((button) => {
      const active = button.getAttribute("data-path-to") === id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    pathSteps.forEach(({ step }) => {
      step.classList.toggle("is-active", step.id === id);
    });
  };
  pathNav.forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.getAttribute("data-path-to"));
      if (!target) return;
      setPathActive(target.id);
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
  if (pathSteps.length && "IntersectionObserver" in window) {
    const pathSpy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setPathActive(entry.target.id);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 },
    );
    pathSteps.forEach(({ step }) => pathSpy.observe(step));
  }

  const revealItems = $$("[data-reveal]");
  if (revealItems.length && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  if (navSections.length && "IntersectionObserver" in window) {
    let activeLink = null;
    const setActiveNav = (link) => {
      if (link === activeLink) return;
      if (activeLink) {
        activeLink.classList.remove("is-active");
        activeLink.removeAttribute("aria-current");
      }
      activeLink = link;
      if (activeLink) {
        activeLink.classList.add("is-active");
        activeLink.setAttribute("aria-current", "true");
      }
    };
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const item = navSections.find(({ section }) => section === entry.target);
          if (item) setActiveNav(item.link);
        }
      },
      { rootMargin: "-28% 0px -62% 0px", threshold: 0 },
    );
    navSections.forEach(({ section }) => spy.observe(section));
  }

  const heroFrame = $("[data-hero-frame]");
  const heroVideo = heroFrame?.querySelector("video");
  const heroPosterImg = $("[data-hero-poster-img]", heroFrame || undefined);
  const heroPosterTrigger = $("[data-hero-poster-trigger]", heroFrame || undefined);
  const heroVideoControls = $("[data-hero-video-controls]", heroFrame || undefined);
  const heroVideoToggle = heroVideoControls?.querySelector("[data-video-toggle]");
  const syncHeroVideoButton = () => {
    if (!heroVideo || !heroVideoToggle) return;
    const playing = !heroVideo.paused && !heroVideo.ended;
    heroVideoToggle.setAttribute("aria-label", playing ? "暂停演示" : "播放演示");
    heroVideoToggle.innerHTML = `<svg aria-hidden="true"><use href="#i-${playing ? "pause" : "play"}" /></svg><span>${playing ? "暂停" : "播放"}</span>`;
  };
  const startHeroDemo = () => {
    if (!heroVideo || !heroFrame) return;
    heroFrame.dataset.state = "video";
    if (heroPosterImg) heroPosterImg.hidden = true;
    if (heroPosterTrigger) heroPosterTrigger.hidden = true;
    heroVideo.hidden = false;
    if (heroVideoControls) heroVideoControls.hidden = false;
    const playing = heroVideo.play();
    if (playing && typeof playing.catch === "function") playing.catch(() => showHeroPoster());
    syncHeroVideoButton();
  };
  const showHeroPoster = () => {
    if (!heroVideo || !heroFrame) return;
    heroVideo.pause();
    heroFrame.dataset.state = "poster";
    heroVideo.hidden = true;
    if (heroVideoControls) heroVideoControls.hidden = true;
    if (heroPosterImg) heroPosterImg.hidden = false;
    if (heroPosterTrigger) heroPosterTrigger.hidden = false;
  };
  if (heroVideo && heroFrame) {
    heroVideo.addEventListener("play", syncHeroVideoButton);
    heroVideo.addEventListener("pause", syncHeroVideoButton);
    heroVideo.addEventListener("error", showHeroPoster);
    heroVideo.addEventListener("click", () => {
      if (heroVideo.paused) heroVideo.play().catch(() => {});
      else heroVideo.pause();
    });
    heroPosterTrigger?.addEventListener("click", startHeroDemo);
    heroVideoToggle?.addEventListener("click", () => {
      if (heroVideo.paused) heroVideo.play().catch(() => {});
      else heroVideo.pause();
    });
    $("[data-hero-video-close]", heroFrame)?.addEventListener("click", showHeroPoster);
    $$("[data-hero-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        startHeroDemo();
        heroFrame.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    syncHeroVideoButton();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting && heroFrame.dataset.state === "video") heroVideo.pause();
          }
        },
        { threshold: 0.2 },
      ).observe(heroFrame);
    }
  }

  const tabs = $$(".tour-tab");
  const image = document.getElementById("tour-image");
  const title = document.getElementById("tour-title");
  const description = document.getElementById("tour-description");
  const original = document.getElementById("tour-original");
  const panel = document.getElementById("tour-panel");
  const tourImageButton = $("[data-tour-image-button]");
  const TOUR_SIZES = "(max-width: 760px) calc(100vw - 32px), 1100px";

  const shotSources = (tab) => {
    const shot = tab.dataset.shot;
    const half = tab.dataset.half;
    const fullWidth = Number(tab.dataset.width) || 1800;
    const halfWidth = half ? 900 : fullWidth;
    return {
      full: `assets/${shot}.webp`,
      half: half ? `assets/${half}.webp` : `assets/${shot}.webp`,
      fullWidth,
      halfWidth,
    };
  };

  const preloadedShots = new Set();
  const preloadShot = (tab) => {
    if (!tab?.dataset.shot || preloadedShots.has(tab.dataset.shot)) return;
    preloadedShots.add(tab.dataset.shot);
    const source = shotSources(tab);
    const preload = new Image();
    preload.decoding = "async";
    preload.sizes = TOUR_SIZES;
    if (tab.dataset.half) {
      preload.srcset = `${source.half} ${source.halfWidth}w, ${source.full} ${source.fullWidth}w`;
    }
    preload.src = source.full;
  };

  const selectTab = (tab, focus = false) => {
    if (!image || !title || !description || !original || !panel) return;
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    const source = shotSources(tab);
    panel.setAttribute("aria-labelledby", tab.id);
    title.textContent = tab.dataset.title;
    description.textContent = tab.dataset.description;
    original.href = source.full;
    image.alt = `QNote ${tab.dataset.title}界面截图`;
    image.width = Number(tab.dataset.width) || source.fullWidth;
    image.height = Number(tab.dataset.height) || 1000;
    if (tourImageButton) tourImageButton.setAttribute("aria-label", `查看「${tab.dataset.title}」原图`);
    image.classList.add("is-changing");

    const reveal = () => {
      if (tab.dataset.half) {
        image.sizes = TOUR_SIZES;
        image.srcset = `${source.half} ${source.halfWidth}w, ${source.full} ${source.fullWidth}w`;
      } else {
        image.removeAttribute("srcset");
        image.removeAttribute("sizes");
      }
      image.src = source.full;
      image.classList.remove("is-changing");
    };

    if (image.complete && image.getAttribute("src") === source.full) {
      reveal();
    } else {
      const next = new Image();
      next.onload = reveal;
      next.onerror = reveal;
      if (tab.dataset.half) {
        next.srcset = `${source.half} ${source.halfWidth}w, ${source.full} ${source.fullWidth}w`;
        next.sizes = TOUR_SIZES;
      }
      next.src = source.full;
    }

    if (focus) {
      tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "center" });
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("pointerenter", () => preloadShot(tab));
    tab.addEventListener("focus", () => preloadShot(tab));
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

  const prefetchTourShots = () => {
    if (saveData) return;
    const queue = [...tabs];
    const next = () => {
      const tab = queue.shift();
      if (!tab) return;
      preloadShot(tab);
      window.setTimeout(next, 320);
    };
    window.setTimeout(next, 1100);
  };
  if (document.readyState === "complete") prefetchTourShots();
  else window.addEventListener("load", prefetchTourShots, { once: true });

  const themeShell = $("[data-theme-preview]");
  const themePills = $$("[data-theme-demo]");
  const themeCard = document.getElementById("theme-demo-card");
  const selectTheme = (pill) => {
    const nextTheme = pill.dataset.themeDemo;
    if (themeShell && nextTheme) themeShell.setAttribute("data-theme-preview", nextTheme);
    themePills.forEach((item) => {
      const active = item === pill;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });
    if (themeCard && pill.id) themeCard.setAttribute("aria-labelledby", pill.id);
  };
  themePills.forEach((pill, index) => {
    pill.tabIndex = pill.classList.contains("is-active") ? 0 : -1;
    pill.addEventListener("click", () => selectTheme(pill));
    pill.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % themePills.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + themePills.length) % themePills.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = themePills.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        themePills[nextIndex].focus();
        selectTheme(themePills[nextIndex]);
      }
    });
  });

  const tapes = $$("[data-tape-demo]");
  tapes.forEach((el) => {
    el.addEventListener("click", () => {
      const revealed = el.classList.toggle("is-revealed");
      el.setAttribute("aria-pressed", String(revealed));
    });
  });
  $("[data-tape-reset]")?.addEventListener("click", () => {
    tapes.forEach((el) => {
      el.classList.remove("is-revealed");
      el.setAttribute("aria-pressed", "false");
    });
    tapes[0]?.focus();
  });

  const taskItems = $$("[data-task-demo]");
  const taskStatus = $("[data-task-status]");
  const syncTaskStatus = () => {
    if (!taskStatus) return;
    const done = taskItems.filter((item) => item.classList.contains("is-done")).length;
    taskStatus.textContent =
      done === taskItems.length
        ? `${done} / ${taskItems.length} 已完成 · 原文复选框已全部同步勾选`
        : `${done} / ${taskItems.length} 已完成 · 勾选后已写回原文`;
  };
  taskItems.forEach((item) => {
    item.addEventListener("click", () => {
      const done = item.classList.toggle("is-done");
      item.setAttribute("aria-pressed", String(done));
      syncTaskStatus();
    });
  });
  $("[data-task-reset]")?.addEventListener("click", () => {
    taskItems.forEach((item) => {
      item.classList.remove("is-done");
      item.setAttribute("aria-pressed", "false");
    });
    syncTaskStatus();
    taskItems[0]?.focus();
  });
  syncTaskStatus();

  const studyPills = $$("[data-study-filter]");
  const studyRows = $$("[data-study-row]");
  const studyCount = $("[data-study-count]");
  studyPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.studyFilter || "all";
      studyPills.forEach((item) => {
        const active = item === pill;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      let visible = 0;
      studyRows.forEach((row) => {
        const show = filter === "all" || row.dataset.studyRow === filter;
        row.hidden = !show;
        if (show) visible += 1;
      });
      if (studyCount) studyCount.innerHTML = `${visible} <em>题</em>`;
    });
  });

  const qaToggle = $("[data-qa-demo]");
  const qaAnswer = $("[data-qa-answer]");
  qaToggle?.addEventListener("click", () => {
    if (!qaAnswer) return;
    const open = qaToggle.getAttribute("aria-expanded") !== "true";
    qaAnswer.hidden = !open;
    qaToggle.setAttribute("aria-expanded", String(open));
    qaToggle.textContent = open ? "收起答案" : "展开答案核对";
  });

  $$("details").forEach((details) => {
    const summary = details.querySelector("summary");
    if (summary) summary.setAttribute("aria-expanded", String(details.open));
    details.addEventListener("toggle", () => {
      if (summary) summary.setAttribute("aria-expanded", String(details.open));
    });
  });

  const HASH_ALIASES = {
    showcase: "highlights",
    innovations: "highlights",
    story: "why",
    engineering: "craft",
    "ai-engineering": "craft",
    capabilities: "features",
    updates: "download",
    tour: "tour",
  };
  const resolveHashTarget = (raw) => document.getElementById(HASH_ALIASES[raw] || raw);
  const openHashTarget = () => {
    const raw = safeDecode(window.location.hash.slice(1));
    if (!raw) return;
    const target = resolveHashTarget(raw);
    if (!target) return;
    if (HASH_ALIASES[raw] || target.tagName === "DETAILS") {
      if (target.tagName === "DETAILS") target.open = true;
      target.scrollIntoView({ block: "start" });
    }
  };
  window.addEventListener("hashchange", openHashTarget);
  openHashTarget();

  const androidVersion = (document.documentElement.dataset.androidVersion || "").replace(/^v/, "");
  const latest = "https://github.com/Qingstudio/qnote/releases/latest";
  const apk = androidVersion
    ? `${latest}/download/QNote-${androidVersion}-Android-arm64.apk`
    : latest;
  const isAndroid = /Android/i.test(navigator.userAgent || "");
  $$("[data-apk-link]").forEach((link) => {
    link.href = apk;
  });
  $$("[data-download-primary]").forEach((link) => {
    link.href = isAndroid ? apk : latest;
    if (isAndroid) link.setAttribute("aria-label", "下载 Android APK");
  });

  const dialog = $("[data-lightbox-dialog]");
  const dialogImage = $("[data-lightbox-image]");
  const closeButton = $("[data-lightbox-close]");
  const openOriginalLink = $("[data-lightbox-open]");
  let lastTrigger = null;

  const openLightbox = (src, alt, trigger) => {
    if (!dialog || !dialogImage || !src) return;
    lastTrigger = trigger || null;
    dialogImage.src = src;
    dialogImage.alt = alt || "QNote 界面原图";
    if (openOriginalLink) openOriginalLink.href = src;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  };

  $$("[data-lightbox]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const img = trigger.tagName === "IMG" ? trigger : trigger.querySelector("img");
      openLightbox(trigger.getAttribute("data-lightbox"), img?.alt || trigger.getAttribute("aria-label"), trigger);
    });
  });

  if (tourImageButton && image && original) {
    tourImageButton.addEventListener("click", () => {
      openLightbox(original.getAttribute("href"), image.alt, tourImageButton);
    });
  }

  const closeLightbox = () => {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  };
  closeButton?.addEventListener("click", closeLightbox);
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) closeLightbox();
  });
  dialog?.addEventListener("close", () => {
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  });

  const macCard = $('[data-platform="mac"]');
  const androidCard = $('[data-platform="android"]');
  const platformName = navigator.platform || "";
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (platformName === "MacIntel" && navigator.maxTouchPoints > 1);
  const isMac = !isAndroid && !isIOS && /Mac/i.test(`${platformName} ${ua}`);
  if (macCard) macCard.classList.toggle("is-recommended", isMac);
  if (androidCard) androidCard.classList.toggle("is-recommended", isAndroid);
})();