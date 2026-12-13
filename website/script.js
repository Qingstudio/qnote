(() => {
  const header = document.getElementById("site-header");
  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // 移动端导航菜单
  const navToggle = document.querySelector(".nav-toggle");
  const mainNav = document.getElementById("main-nav");
  if (navToggle && mainNav) {
    const setNavOpen = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
      mainNav.classList.toggle("is-open", open);
    };
    navToggle.addEventListener("click", () => {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });
    mainNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setNavOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setNavOpen(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) setNavOpen(false);
    });
  }

  // 实拍录屏：进入视口才播放，离开即暂停
  const demoVideos = Array.from(document.querySelectorAll(".tour-demos video"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (demoVideos.length && !reduceMotion) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const video = entry.target;
            if (entry.isIntersecting) {
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          }
        },
        { threshold: 0.35 },
      );
      demoVideos.forEach((video) => observer.observe(video));
    } else {
      demoVideos.forEach((video) => {
        video.play().catch(() => {});
      });
    }
  }

  const tabs = Array.from(document.querySelectorAll(".tour-tab"));
  const image = document.getElementById("tour-image");
  const title = document.getElementById("tour-title");
  const description = document.getElementById("tour-description");
  const original = document.getElementById("tour-original");
  const panel = document.getElementById("tour-panel");
  const shots = ["tape", "highlights", "mindmap", "qa", "calendar"];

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

  const capTabs = Array.from(document.querySelectorAll(".cap-tab"));
  const capPanels = Array.from(document.querySelectorAll(".cap-panel"));
  capTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.cap;
      capTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      capPanels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.dataset.capPanel === target);
      });
    });
  });

  // Hero 悬浮快捷面板微交互
  const trayTabs = Array.from(document.querySelectorAll(".tray-mock-tab"));
  const trayBodies = Array.from(document.querySelectorAll("[data-tray-panel]"));
  trayTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.trayTab;
      trayTabs.forEach((b) => b.classList.toggle("is-active", b === btn));
      trayBodies.forEach((body) => {
        body.classList.toggle("is-hidden", body.dataset.trayPanel !== target);
      });
    });
  });

  // 在线记忆胶带点击揭晓
  document.querySelectorAll("[data-tape-demo]").forEach((el) => {
    el.addEventListener("click", () => {
      el.classList.toggle("is-revealed");
    });
  });

  // 在线主题与版式切换预览
  const themeShell = document.querySelector("[data-theme-preview]");
  const themePills = Array.from(document.querySelectorAll("[data-theme-demo]"));
  themePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const nextTheme = pill.dataset.themeDemo;
      if (themeShell && nextTheme) {
        themeShell.setAttribute("data-theme-preview", nextTheme);
      }
      themePills.forEach((p) => p.classList.toggle("is-active", p === pill));
    });
  });

  // 滚动渐显（遵循 prefers-reduced-motion，并在锚点跳转/首屏时兜底立即显示）
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = Array.from(document.querySelectorAll(".reveal-up"));
  const revealInView = () => {
    const cutoff = window.innerHeight + 120;
    revealEls.forEach((el) => {
      if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top <= cutoff) {
        el.classList.add("is-visible");
      }
    });
  };
  if (!reducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 80px 0px" },
    );
    revealEls.forEach((el) => io.observe(el));
    window.addEventListener("load", revealInView, { once: true });
    window.addEventListener("hashchange", () => setTimeout(revealInView, 60));
    requestAnimationFrame(revealInView);
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Hero 舞台桌面端轻度 3D 视差
  const heroStage = document.getElementById("hero-stage");
  if (heroStage && !reducedMotion && window.innerWidth > 960) {
    heroStage.addEventListener("mousemove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroStage.style.setProperty("--rx", `${(-ny * 3.2).toFixed(2)}deg`);
      heroStage.style.setProperty("--ry", `${(nx * 4).toFixed(2)}deg`);
    });
    heroStage.addEventListener("mouseleave", () => {
      heroStage.style.setProperty("--rx", "0deg");
      heroStage.style.setProperty("--ry", "0deg");
    });
  }
})();
