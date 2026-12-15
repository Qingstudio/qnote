(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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

  /* ---------------- 顶栏 ---------------- */
  const header = document.getElementById("site-header");
  const updateHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ---------------- 移动端导航 ---------------- */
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

  /* ---------------- 导航滚动高亮 ---------------- */
  const navLinks = $$("#main-nav a[href^='#']");
  const navSections = navLinks
    .map((link) => ({ link, section: document.getElementById(link.getAttribute("href").slice(1)) }))
    .filter((item) => item.section);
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
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 },
    );
    navSections.forEach(({ section }) => spy.observe(section));
    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY < 240) setActiveNav(null);
      },
      { passive: true },
    );
  }

  /* ---------------- 录屏控制 ---------------- */
  const videoWraps = $$(".hero-demo");
  const videos = [];

  const syncVideoButton = (video, wrap) => {
    const button = wrap.querySelector("[data-video-toggle]");
    if (!button) return;
    const playing = !video.paused && !video.ended;
    button.setAttribute("aria-label", playing ? "暂停演示" : "播放演示");
    button.innerHTML = `<svg aria-hidden="true"><use href="#i-${playing ? "pause" : "play"}" /></svg><span>${playing ? "暂停" : "播放"}</span>`;
  };

  for (const wrap of videoWraps) {
    const video = wrap.querySelector("video");
    if (!video) continue;
    videos.push({ video, wrap });
    video.addEventListener("play", () => syncVideoButton(video, wrap));
    video.addEventListener("pause", () => syncVideoButton(video, wrap));
    const button = wrap.querySelector("[data-video-toggle]");
    if (button) {
      button.addEventListener("click", () => {
        if (video.paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }
    syncVideoButton(video, wrap);
  }

  // 省流量模式或用户偏好减少动态效果时，不自动播放，保留手动播放按钮
  if (videos.length && !reduceMotion.matches && !saveData && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const item = videos.find(({ video }) => video === entry.target);
          if (!item) continue;
          if (entry.isIntersecting) {
            item.video.play().catch(() => {});
          } else {
            item.video.pause();
          }
        }
      },
      { threshold: 0.3 },
    );
    videos.forEach(({ video }) => observer.observe(video));
  }

  /* ---------------- 界面预览 tab ---------------- */
  const tabs = $$(".tour-tab");
  const image = document.getElementById("tour-image");
  const title = document.getElementById("tour-title");
  const description = document.getElementById("tour-description");
  const original = document.getElementById("tour-original");
  const panel = document.getElementById("tour-panel");
  const tourImageButton = $("[data-tour-image-button]");
  const TOUR_SIZES = "(max-width: 760px) calc(100vw - 32px), 1178px";
  // 每个场景同时提供半宽与全宽两张图，由 srcset 让浏览器按视口挑选
  const TOUR_WIDTHS = {
    tape: { full: 1600, half: 800 },
    highlights: { full: 1600, half: 800 },
    "mindmap-focus": { full: 1080, half: 720 },
    qa: { full: 1600, half: 800 },
    calendar: { full: 1600, half: 800 },
  };
  const shotSources = (shot) => {
    const widths = TOUR_WIDTHS[shot] || { full: 1600, half: 800 };
    return {
      full: `assets/${shot}.webp`,
      half: `assets/${shot}-${widths.half}.webp`,
      fullWidth: widths.full,
      halfWidth: widths.half,
    };
  };
  const preloadedShots = new Set();
  const preloadShot = (shot) => {
    if (!shot || preloadedShots.has(shot)) return;
    preloadedShots.add(shot);
    const source = shotSources(shot);
    const preload = new Image();
    preload.decoding = "async";
    preload.sizes = TOUR_SIZES;
    preload.srcset = `${source.half} ${source.halfWidth}w, ${source.full} ${source.fullWidth}w`;
    preload.src = source.full;
  };

  const selectTab = (tab, focus = false) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    const shot = tab.dataset.shot;
    const source = shotSources(shot);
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
      image.sizes = TOUR_SIZES;
      image.srcset = `${source.half} ${source.halfWidth}w, ${source.full} ${source.fullWidth}w`;
      image.src = source.full;
      image.classList.remove("is-changing");
    };

    if (image.complete && image.getAttribute("src") === source.full) {
      image.classList.remove("is-changing");
    } else {
      const next = new Image();
      next.onload = reveal;
      next.onerror = reveal;
      next.srcset = `${source.half} ${source.halfWidth}w, ${source.full} ${source.fullWidth}w`;
      next.sizes = TOUR_SIZES;
      next.src = source.full;
    }

    if (focus) {
      tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "center" });
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("pointerenter", () => preloadShot(tab.dataset.shot));
    tab.addEventListener("focus", () => preloadShot(tab.dataset.shot));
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

  // 首屏不再一次性拉取全部场景图：等页面空闲后按顺序低优先级预热
  const prefetchTourShots = () => {
    if (saveData) return;
    const queue = tabs.map((tab) => tab.dataset.shot).filter(Boolean);
    const next = () => {
      const shot = queue.shift();
      if (!shot) return;
      preloadShot(shot);
      window.setTimeout(next, 320);
    };
    window.setTimeout(next, 1100);
  };
  if (document.readyState === "complete") prefetchTourShots();
  else window.addEventListener("load", prefetchTourShots, { once: true });

  /* ---------------- 功能矩阵 tab ---------------- */
  const capTabs = $$(".cap-tab");
  const capPanels = $$(".cap-panel");
  capTabs.forEach((tab) => {
    tab.tabIndex = tab.classList.contains("is-active") ? 0 : -1;
  });
  const selectCap = (tab) => {
    const target = tab.dataset.cap;
    capTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });
    capPanels.forEach((item) => {
      item.classList.toggle("is-active", item.dataset.capPanel === target);
    });
  };
  capTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectCap(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % capTabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + capTabs.length) % capTabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = capTabs.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        capTabs[nextIndex].focus();
        selectCap(capTabs[nextIndex]);
      }
    });
  });

  /* ---------------- 在线记忆胶带 ---------------- */
  const tapes = $$("[data-tape-demo]");
  const tapeBox = $(".tape-demo-box");
  tapes.forEach((el) => {
    el.addEventListener("click", () => {
      const revealed = el.classList.toggle("is-revealed");
      el.setAttribute("aria-pressed", String(revealed));
      if (tapeBox) tapeBox.classList.add("is-touched");
    });
  });
  const tapeReset = $("[data-tape-reset]");
  if (tapeReset) {
    tapeReset.addEventListener("click", () => {
      tapes.forEach((el) => {
        el.classList.remove("is-revealed");
        el.setAttribute("aria-pressed", "false");
      });
      if (tapeBox) tapeBox.classList.remove("is-touched");
      tapes[0]?.focus();
    });
  }

  /* ---------------- 在线主题预览 ---------------- */
  const themeShell = $("[data-theme-preview]");
  const themePills = $$("[data-theme-demo]");
  const themeCard = document.getElementById("theme-demo-card");
  const selectTheme = (pill) => {
    const nextTheme = pill.dataset.themeDemo;
    if (themeShell && nextTheme) {
      themeShell.setAttribute("data-theme-preview", nextTheme);
    }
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

  /* ---------------- 折叠状态文案 ---------------- */
  const detailsList = $$("details");
  const syncDetails = (details) => {
    const summary = details.querySelector("summary");
    if (!summary) return;
    summary.setAttribute("aria-expanded", String(details.open));
    const state = details.querySelector(".drawer-state");
    if (state) state.textContent = details.open ? "收起" : "展开";
  };
  detailsList.forEach((details) => {
    syncDetails(details);
    details.addEventListener("toggle", () => syncDetails(details));
  });

  // 兼容旧版页面锚点（#capabilities / #updates / #innovations）
  const HASH_ALIASES = {
    capabilities: "capabilities-drawer",
    updates: "updates-drawer",
    innovations: "showcase",
  };
  const resolveHashTarget = (raw) => document.getElementById(HASH_ALIASES[raw] || raw);
  const openHashTarget = (raw) => {
    if (!raw) return false;
    const target = resolveHashTarget(raw);
    if (!target) return false;
    if (target.tagName === "DETAILS" && !target.open) target.open = true;
    target.scrollIntoView({ block: "start" });
    return true;
  };
  const openHashDrawer = () => {
    const raw = safeDecode(window.location.hash.slice(1));
    if (!raw) return;
    const target = resolveHashTarget(raw);
    if (target && (target.tagName === "DETAILS" || HASH_ALIASES[raw])) openHashTarget(raw);
  };
  window.addEventListener("hashchange", openHashDrawer);
  openHashDrawer();

  // 再次点击指向已展开抽屉的链接时，浏览器不会重复滚动，这里补一次
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const raw = safeDecode(link.getAttribute("href").slice(1));
    if (!raw) return;
    const target = resolveHashTarget(raw);
    if (!target) return;
    if (HASH_ALIASES[raw]) {
      event.preventDefault();
      window.location.hash = raw;
      openHashTarget(raw);
      return;
    }
    if (target.tagName === "DETAILS" && window.location.hash.slice(1) === raw) {
      event.preventDefault();
      if (!target.open) target.open = true;
      target.scrollIntoView({ block: "start" });
    }
  });

  /* ---------------- 下载链接 ---------------- */
  const androidVersion = (document.documentElement.dataset.androidVersion || "").replace(/^v/, "");
  const latest = "https://github.com/Qingstudio/qnote/releases/latest";
  // Android 端与桌面端不一定同版本发布，APK 链接按实际最新 Android 构建生成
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

  /* ---------------- 复制代码 ---------------- */
  $$("[data-copy-code]").forEach((button) => {
    const label = button.querySelector("[data-copy-label]") || button;
    const initialLabel = label.textContent;
    button.addEventListener("click", async () => {
      const code = button.closest(".code-block")?.querySelector("code");
      if (!code) return;
      const text = code.innerText;
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch {
        copied = false;
      }
      if (!copied) {
        try {
          const area = document.createElement("textarea");
          area.value = text;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          copied = document.execCommand("copy");
          area.remove();
        } catch {
          copied = false;
        }
      }
      label.textContent = copied ? "已复制" : "复制失败";
      button.classList.toggle("is-copied", copied);
      window.setTimeout(() => {
        label.textContent = initialLabel;
        button.classList.remove("is-copied");
      }, 1800);
    });
  });

  /* ---------------- 原图灯箱 ---------------- */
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
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };

  $$("[data-lightbox]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const img = trigger.querySelector("img");
      openLightbox(
        trigger.getAttribute("data-lightbox"),
        img?.alt || trigger.getAttribute("aria-label"),
        trigger,
      );
    });
  });

  if (tourImageButton && image && original) {
    tourImageButton.addEventListener("click", () => {
      openLightbox(original.getAttribute("href"), image.alt, tourImageButton);
    });
  }

  const closeLightbox = () => {
    if (!dialog) return;
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  };
  closeButton?.addEventListener("click", closeLightbox);
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) closeLightbox();
  });
  dialog?.addEventListener("close", () => {
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  });

  /* ---------------- 设备推荐 ---------------- */
  const macCard = $('[data-platform="mac"]');
  const androidCard = $('[data-platform="android"]');
  const platformName = navigator.platform || "";
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (platformName === "MacIntel" && navigator.maxTouchPoints > 1);
  const isMac = !isAndroid && !isIOS && /Mac/i.test(`${platformName} ${ua}`);
  if (macCard) macCard.classList.toggle("is-recommended", isMac);
  if (androidCard) androidCard.classList.toggle("is-recommended", isAndroid);
})();
