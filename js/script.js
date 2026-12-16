const themeButton = document.querySelector(".theme-toggle");
const themeIcon = themeButton?.querySelector("img");
const themeRoot = document.documentElement;
const languageButton = document.querySelector(".language-toggle");
const THEME_KEY = "mirage-theme";
const LANGUAGE_KEY = "mirage-language";
const VOLUME_KEY = "mirage-music-volume";
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = window.matchMedia("(pointer: fine)").matches;

const TRANSLATIONS = {
  uk: {
    themeAltLight: "Світла тема",
    themeAltDark: "Темна тема",
    themeLabelLight: "Увімкнути світлу тему",
    themeLabelDark: "Увімкнути темну тему",
    spoilerTitle: "Увага: спойлери!",
    spoilerText: "На цій сторінці є сюжетні деталі та секрети гри. Продовжити перегляд?",
    spoilerConfirm: "Так, показати огляд",
    spoilerBack: "Повернутися назад",
    playLabel: "Увімкнути музику",
    pauseLabel: "Поставити на паузу",
    progressLabel: "Позиція відтворення",
    muteLabel: "Вимкнути звук",
    unmuteLabel: "Увімкнути звук",
    volumeLabel: "Гучність"
  },
  en: {
    themeAltLight: "Light theme",
    themeAltDark: "Dark theme",
    themeLabelLight: "Switch to light theme",
    themeLabelDark: "Switch to dark theme",
    spoilerTitle: "Warning: spoilers!",
    spoilerText: "This page contains story details and game secrets. Do you want to continue?",
    spoilerConfirm: "Yes, show review",
    spoilerBack: "Go back",
    playLabel: "Play music",
    pauseLabel: "Pause music",
    progressLabel: "Playback position",
    muteLabel: "Mute",
    unmuteLabel: "Unmute",
    volumeLabel: "Volume"
  }
};

function getLanguage() {
  return localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "uk";
}

function getCopy() {
  return TRANSLATIONS[getLanguage()];
}

function preloadAlternateThemeAssets() {
  const isLight = themeRoot.classList.contains("light-theme");
  const assets = [isLight ? "icons/sun.png" : "icons/moon.png"];
  const page = document.body.dataset.page;

  if (page === "hamster") {
    assets.push(isLight ? "images/hamster/bgnight.png" : "images/hamster/bgday.png");
  } else if (page === "polterguy") {
    assets.push(isLight ? "images/pixelnight.jpg" : "images/pixelday.png");
  } else if (page === "namelesscat") {
    assets.push(isLight ? "images/namelesscat/dark.webp" : "images/namelesscat/lite.jpg");
  }

  assets.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

function updateThemeButton(isLight) {
  if (!themeButton || !themeIcon) return;
  const copy = getCopy();
  themeIcon.src = isLight ? "icons/moon.png" : "icons/sun.png";
  themeIcon.alt = isLight ? copy.themeAltDark : copy.themeAltLight;
  themeButton.setAttribute("aria-label", isLight ? copy.themeLabelDark : copy.themeLabelLight);
}

function applyTheme(theme) {
  const isLight = theme === "light";
  themeRoot.classList.toggle("light-theme", isLight);
  document.body.classList.toggle("light-theme", isLight);
  updateThemeButton(isLight);
  preloadAlternateThemeAssets();
}

function applyLanguage(language) {
  const isEnglish = language === "en";
  document.documentElement.lang = isEnglish ? "en" : "uk";

  document.querySelectorAll("[data-uk][data-en]").forEach((el) => {
    el.textContent = el.dataset[language];
  });

  document.querySelectorAll("[data-uk-content][data-en-content]").forEach((el) => {
    el.setAttribute("content", el.dataset[`${language}Content`]);
  });

  document.querySelectorAll("[data-uk-alt][data-en-alt]").forEach((el) => {
    el.alt = el.dataset[`${language}Alt`];
  });

  document.querySelectorAll("[data-uk-aria-label][data-en-aria-label]").forEach((el) => {
    el.setAttribute("aria-label", el.dataset[`${language}AriaLabel`]);
  });

  const titleEl = document.querySelector("title[data-uk][data-en]");
  if (titleEl) {
    document.title = titleEl.dataset[language];
  }

  if (languageButton) {
    languageButton.textContent = isEnglish ? "UK" : "EN";
  }

  updateThemeButton(themeRoot.classList.contains("light-theme"));
}

applyTheme(localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark");
applyLanguage(getLanguage());

themeButton?.addEventListener("click", () => {
  const next = themeRoot.classList.contains("light-theme") ? "dark" : "light";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
  document.dispatchEvent(new CustomEvent("mirage:achievement", { detail: { id: "theme" } }));
});

languageButton?.addEventListener("click", () => {
  const next = getLanguage() === "uk" ? "en" : "uk";
  localStorage.setItem(LANGUAGE_KEY, next);
  applyLanguage(next);
  document.dispatchEvent(new CustomEvent("mirage:languagechange", { detail: { language: next } }));
  document.dispatchEvent(new CustomEvent("mirage:achievement", { detail: { id: "lang" } }));
});

// 1. Floating Ambient Pixel Particles Canvas
if (!REDUCED_MOTION) {
  const canvas = document.createElement("canvas");
  canvas.className = "mirage-particles";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");

  if (ctx) {
    let width = 0;
    let height = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;
    const count = window.innerWidth < 720 ? 22 : 42;
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      size: 2 + (idx % 4) * 1.4,
      speedY: -0.00018 - Math.random() * 0.00035,
      speedX: (Math.random() - 0.5) * 0.0002,
      phase: Math.random() * Math.PI * 2,
      accent: idx % 3 === 0
    }));

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    if (FINE_POINTER) {
      window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX / Math.max(1, width);
        mouseY = e.clientY / Math.max(1, height);
      }, { passive: true });
    }

    const tick = (now) => {
      ctx.clearRect(0, 0, width, height);
      const isLight = themeRoot.classList.contains("light-theme");

      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(now * 0.001 + p.phase) * 0.0001;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        const px = p.x * width + (mouseX - 0.5) * (p.size * 6);
        const py = p.y * height + (mouseY - 0.5) * (p.size * 6);
        const alpha = 0.16 + 0.18 * (0.5 + 0.5 * Math.sin(now * 0.002 + p.phase));

        ctx.fillStyle = p.accent
          ? `rgba(255, 99, 99, ${alpha})`
          : isLight
            ? `rgba(110, 132, 56, ${alpha})`
            : `rgba(216, 212, 165, ${alpha})`;

        ctx.fillRect(Math.round(px), Math.round(py), p.size, p.size);
      });

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// 2. Smooth Cursor Aura + Click Pixel Sparks
if (!REDUCED_MOTION && FINE_POINTER) {
  const aura = document.createElement("div");
  aura.className = "cursor-aura";
  aura.setAttribute("aria-hidden", "true");
  document.body.appendChild(aura);

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;

  window.addEventListener("mousemove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    aura.classList.add("is-active");

    const hoveringInteractive = Boolean(
      e.target.closest("a, button, .music-screenshot, .ghost-mascot, .game-card")
    );
    aura.classList.toggle("is-hovering", hoveringInteractive);
  }, { passive: true });

  document.addEventListener("mouseleave", () => {
    aura.classList.remove("is-active");
  });

  const renderAura = () => {
    currentX += (targetX - currentX) * 0.2;
    currentY += (targetY - currentY) * 0.2;
    aura.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(renderAura);
  };
  requestAnimationFrame(renderAura);

  // Pixel burst on interactive clicks
  document.addEventListener("click", (e) => {
    if (!e.target.closest("a, button, .cat-character, .ghost-mascot, .music-screenshot")) return;
    const colors = ["#ff6363", "#d8d4a5", "#ffffff", "#93a759"];
    for (let i = 0; i < 8; i += 1) {
      const spark = document.createElement("span");
      spark.className = "click-spark";
      spark.style.left = `${e.clientX}px`;
      spark.style.top = `${e.clientY}px`;
      spark.style.background = colors[i % colors.length];
      document.body.appendChild(spark);

      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
      const dist = 24 + Math.random() * 28;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;

      spark.animate(
        [
          { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.2) rotate(180deg)`, opacity: 0 }
        ],
        { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      ).onfinish = () => spark.remove();
    }
  });
}

// 3. Magnetic Buttons
if (!REDUCED_MOTION && FINE_POINTER) {
  document.querySelectorAll(".btn-primary, .btn-secondary, .theme-toggle, .language-toggle, .back-to-top").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

// 4. Hero 3D Parallax
const heroBanner = document.querySelector(".hero-banner");
if (heroBanner && !REDUCED_MOTION && FINE_POINTER) {
  heroBanner.addEventListener("mousemove", (e) => {
    const rect = heroBanner.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    heroBanner.style.setProperty("--hero-rx", `${(-ny * 5).toFixed(2)}deg`);
    heroBanner.style.setProperty("--hero-ry", `${(nx * 6).toFixed(2)}deg`);
    heroBanner.style.setProperty("--hero-px", `${(-nx * 16).toFixed(1)}px`);
    heroBanner.style.setProperty("--hero-py", `${(-ny * 12).toFixed(1)}px`);
  });

  heroBanner.addEventListener("mouseleave", () => {
    heroBanner.style.setProperty("--hero-rx", "0deg");
    heroBanner.style.setProperty("--hero-ry", "0deg");
    heroBanner.style.setProperty("--hero-px", "0px");
    heroBanner.style.setProperty("--hero-py", "0px");
  });
}

// 5. Scroll progress bar & back-to-top button
const scrollProgress = document.getElementById("scroll-progress");
const backToTopButton = document.getElementById("back-to-top");

function updateScrollUI() {
  const doc = document.documentElement;
  const maxScroll = doc.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;

  if (scrollProgress) {
    scrollProgress.style.width = `${progress}%`;
  }

  if (backToTopButton) {
    backToTopButton.classList.toggle("is-visible", window.scrollY > 340);
  }
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

backToTopButton?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// 6. Staggered 3D Scroll Reveal (also auto-applies to cards & rows)
document.querySelectorAll(".stat-chip, .feature-card, .highlight-card, .game-card").forEach((el, idx) => {
  el.classList.add("reveal");
  el.style.setProperty("--stagger-i", String(idx % 4));
});

document.querySelectorAll(".meta-card").forEach((el, idx) => {
  el.style.setProperty("--stagger-i", String(idx));
});

document.querySelectorAll(".cat-content-row, .gameplay-row").forEach((row, idx) => {
  row.classList.add("reveal", idx % 2 === 0 ? "reveal-left" : "reveal-right");
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
  );
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-visible"));
}

// 7. Home page: Genre Filter, Random Game Picker & Deep 3D Card Tilt
const filterButtons = document.querySelectorAll(".filter-btn");
const gameCards = document.querySelectorAll(".game-card");

if (filterButtons.length && gameCards.length) {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      gameCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.genre === filter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.remove("is-filter-enter");
          void card.offsetWidth;
          card.classList.add("is-filter-enter");
          card.classList.add("is-visible");
        }
      });
    });
  });
}

const randomGameBtn = document.querySelector(".random-game-btn");
if (randomGameBtn && gameCards.length) {
  randomGameBtn.addEventListener("click", () => {
    const visibleCards = Array.from(gameCards).filter((c) => !c.classList.contains("is-hidden"));
    const pool = visibleCards.length ? visibleCards : Array.from(gameCards);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;

    pick.classList.add("is-spotlight", "is-visible");
    pick.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      window.location.href = pick.getAttribute("href");
    }, 560);
  });
}

if (FINE_POINTER && !REDUCED_MOTION) {
  gameCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rx = ((0.5 - y) * 11).toFixed(2);
      const ry = ((x - 0.5) * 11).toFixed(2);
      card.style.setProperty("--rx", `${rx}deg`);
      card.style.setProperty("--ry", `${ry}deg`);
      card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

// 8. Spoiler Overlay on game pages
const spoilerSection = document.querySelector(".spoiler-warning");
if (spoilerSection) {
  const copy = getCopy();
  const overlay = document.createElement("div");
  overlay.className = "spoiler-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.innerHTML = `
    <div class="spoiler-dialog">
      <h2>${copy.spoilerTitle}</h2>
      <p>${copy.spoilerText}</p>
      <div class="spoiler-actions">
        <button type="button" class="spoiler-confirm">${copy.spoilerConfirm}</button>
        <button type="button" class="spoiler-back">${copy.spoilerBack}</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  const confirmBtn = overlay.querySelector(".spoiler-confirm");
  const backBtn = overlay.querySelector(".spoiler-back");

  const closeOverlay = () => {
    overlay.classList.add("overlay-leave");
    setTimeout(() => overlay.remove(), 280);
  };

  confirmBtn?.addEventListener("click", closeOverlay);
  backBtn?.addEventListener("click", () => {
    window.location.href = "index.html";
  });

  document.addEventListener("mirage:languagechange", () => {
    if (!document.body.contains(overlay)) return;
    const nextCopy = getCopy();
    overlay.querySelector("h2").textContent = nextCopy.spoilerTitle;
    overlay.querySelector("p").textContent = nextCopy.spoilerText;
    confirmBtn.textContent = nextCopy.spoilerConfirm;
    backBtn.textContent = nextCopy.spoilerBack;
  });
}

// 9. Polterguy Ghost Mascot
const ghostMascot = document.querySelector(".ghost-mascot");
const polterguyLaugh = document.getElementById("polterguy-laugh");
if (ghostMascot) {
  let dodgeIndex = 0;
  const offsets = [
    [-28, -16, -10],
    [24, -18, 11],
    [-20, 18, -8],
    [26, 14, 9]
  ];

  const triggerGhost = () => {
    const [x, y, rot] = offsets[dodgeIndex % offsets.length];
    dodgeIndex += 1;
    ghostMascot.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(1.1)`;
    if (polterguyLaugh) {
      polterguyLaugh.currentTime = 0;
      polterguyLaugh.play().catch(() => {});
    }
  };

  ghostMascot.addEventListener("mouseenter", triggerGhost);
  ghostMascot.addEventListener("click", () => {
    triggerGhost();
    document.dispatchEvent(new CustomEvent("mirage:achievement", { detail: { id: "ghost" } }));
  });
  ghostMascot.addEventListener("mouseleave", () => {
    ghostMascot.style.transform = "";
  });
}

// 10. Nameless Cat Interactive Character
const catCharacter = document.querySelector(".cat-character");
const catMeow = document.getElementById("cat-meow");
if (catCharacter) {
  let moveTimer;
  let blinkTimer;
  let meowTimer;

  catCharacter.addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("mirage:achievement", { detail: { id: "cat" } }));
    catCharacter.classList.remove("is-moving", "is-blinking", "is-meowing");
    void catCharacter.offsetWidth;
    catCharacter.classList.add("is-moving", "is-blinking", "is-meowing");

    clearTimeout(moveTimer);
    clearTimeout(blinkTimer);
    clearTimeout(meowTimer);

    moveTimer = setTimeout(() => catCharacter.classList.remove("is-moving"), 1150);
    blinkTimer = setTimeout(() => catCharacter.classList.remove("is-blinking"), 360);
    meowTimer = setTimeout(() => catCharacter.classList.remove("is-meowing"), 560);

    if (catMeow) {
      catMeow.currentTime = 0;
      catMeow.play().catch(() => {});
    }
  });
}

// 11. Nameless Cat Screenshot Music Players
const musicAudio = document.getElementById("cat-music");
const musicScreenshots = document.querySelectorAll(".music-screenshot[data-track]");

if (musicAudio && musicScreenshots.length) {
  const players = [];
  let activePlayer = null;
  let savedVolume = Number(localStorage.getItem(VOLUME_KEY));
  if (Number.isNaN(savedVolume) || savedVolume < 0 || savedVolume > 1) {
    savedVolume = 0.85;
  }
  musicAudio.volume = savedVolume;

  const updateVolumeVisuals = () => {
    const pct = musicAudio.muted ? 0 : Math.round(musicAudio.volume * 100);
    players.forEach(({ volumeSlider, muteBtn }) => {
      volumeSlider.value = String(pct);
      volumeSlider.style.setProperty("--volume-percent", `${pct}%`);
      muteBtn.textContent = musicAudio.muted || pct === 0 ? "🔇" : "🔊";
    });
  };

  const syncPlayers = () => {
    const copy = getCopy();
    const isPlaying = !musicAudio.paused;
    players.forEach((p) => {
      const isCurrent = p === activePlayer;
      p.wrapper.classList.toggle("is-active", isCurrent);
      p.wrapper.classList.toggle("is-playing", isCurrent && isPlaying);
      p.controlBtn.textContent = isCurrent && isPlaying ? "❚❚" : "▶";
      p.controlBtn.setAttribute("aria-label", isCurrent && isPlaying ? copy.pauseLabel : copy.playLabel);
    });
  };

  musicScreenshots.forEach((img) => {
    const track = img.dataset.track;
    const wrapper = document.createElement("div");
    wrapper.className = "music-player";
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);

    const wave = document.createElement("div");
    wave.className = "music-wave";
    for (let i = 0; i < 18; i += 1) {
      const bar = document.createElement("span");
      bar.style.setProperty("--bar-height", `${12 + ((i * 7) % 18)}px`);
      bar.style.setProperty("--bar-delay", `${(i % 6) * 0.09}s`);
      wave.appendChild(bar);
    }

    const progress = document.createElement("input");
    progress.type = "range";
    progress.min = "0";
    progress.max = "100";
    progress.value = "0";
    progress.className = "music-progress";

    const controlBtn = document.createElement("button");
    controlBtn.type = "button";
    controlBtn.className = "music-control";
    controlBtn.textContent = "▶";

    const volumeBox = document.createElement("div");
    volumeBox.className = "music-volume";

    const muteBtn = document.createElement("button");
    muteBtn.type = "button";
    muteBtn.className = "music-mute";

    const volumeSlider = document.createElement("input");
    volumeSlider.type = "range";
    volumeSlider.min = "0";
    volumeSlider.max = "100";
    volumeSlider.className = "music-volume-slider";

    volumeBox.append(muteBtn, volumeSlider);
    wrapper.append(wave, progress, controlBtn, volumeBox);

    const playerObj = { track, wrapper, progress, controlBtn, muteBtn, volumeSlider };
    players.push(playerObj);

    const toggleTrack = () => {
      if (activePlayer === playerObj) {
        if (musicAudio.paused) {
          musicAudio.play().catch(() => {});
        } else {
          musicAudio.pause();
        }
      } else {
        activePlayer = playerObj;
        musicAudio.src = `music/music${track}.mp3`;
        musicAudio.play().catch(() => {});
      }
      syncPlayers();
    };

    img.addEventListener("click", toggleTrack);
    controlBtn.addEventListener("click", toggleTrack);

    progress.addEventListener("input", () => {
      if (activePlayer === playerObj && Number.isFinite(musicAudio.duration) && musicAudio.duration > 0) {
        const pct = Number(progress.value);
        musicAudio.currentTime = (pct / 100) * musicAudio.duration;
        progress.style.setProperty("--progress-percent", `${pct}%`);
      }
    });

    muteBtn.addEventListener("click", () => {
      musicAudio.muted = !musicAudio.muted;
      updateVolumeVisuals();
    });

    volumeSlider.addEventListener("input", () => {
      const val = Number(volumeSlider.value) / 100;
      musicAudio.volume = val;
      musicAudio.muted = val === 0;
      localStorage.setItem(VOLUME_KEY, String(val));
      updateVolumeVisuals();
    });
  });

  musicAudio.addEventListener("timeupdate", () => {
    if (!activePlayer || !Number.isFinite(musicAudio.duration) || musicAudio.duration <= 0) return;
    const pct = (musicAudio.currentTime / musicAudio.duration) * 100;
    activePlayer.progress.value = String(pct);
    activePlayer.progress.style.setProperty("--progress-percent", `${pct.toFixed(1)}%`);
  });

  musicAudio.addEventListener("play", () => {
    syncPlayers();
    document.dispatchEvent(new CustomEvent("mirage:achievement", { detail: { id: "dj" } }));
  });
  musicAudio.addEventListener("pause", syncPlayers);
  musicAudio.addEventListener("ended", () => {
    if (activePlayer) {
      activePlayer.progress.value = "0";
      activePlayer.progress.style.setProperty("--progress-percent", "0%");
    }
    syncPlayers();
  });

  // Floating Now-Playing Mini Bar
  const ostBar = document.createElement("div");
  ostBar.className = "floating-ost-bar";
  ostBar.innerHTML = `
    <button class="ost-bar-btn ost-prev" type="button" aria-label="Previous track">◀</button>
    <span class="ost-bar-title">Track 1</span>
    <button class="ost-bar-btn ost-toggle" type="button" aria-label="Play or pause">▶</button>
    <button class="ost-bar-btn ost-next" type="button" aria-label="Next track">▶▶</button>
  `;
  document.body.appendChild(ostBar);

  const ostTitle = ostBar.querySelector(".ost-bar-title");
  const ostToggle = ostBar.querySelector(".ost-toggle");
  const ostPrev = ostBar.querySelector(".ost-prev");
  const ostNext = ostBar.querySelector(".ost-next");

  const syncOstBar = () => {
    if (!activePlayer) {
      ostBar.classList.remove("is-visible");
      return;
    }
    const isEn = getLanguage() === "en";
    ostBar.classList.add("is-visible");
    ostTitle.textContent = isEn
      ? `Nameless Cat OST #${activePlayer.track}`
      : `Nameless Cat OST • Трек #${activePlayer.track}`;
    ostToggle.textContent = musicAudio.paused ? "▶" : "❚❚";
  };

  const playByOffset = (delta) => {
    const currentIdx = activePlayer ? players.indexOf(activePlayer) : 0;
    const nextIdx = (currentIdx + delta + players.length) % players.length;
    const target = players[nextIdx];
    activePlayer = target;
    musicAudio.src = `music/music${target.track}.mp3`;
    musicAudio.play().catch(() => {});
    syncPlayers();
    syncOstBar();
  };

  ostToggle.addEventListener("click", () => {
    if (!activePlayer) return;
    if (musicAudio.paused) musicAudio.play().catch(() => {});
    else musicAudio.pause();
    syncPlayers();
    syncOstBar();
  });
  ostPrev.addEventListener("click", () => playByOffset(-1));
  ostNext.addEventListener("click", () => playByOffset(1));
  musicAudio.addEventListener("play", syncOstBar);
  musicAudio.addEventListener("pause", syncOstBar);

  document.addEventListener("mirage:languagechange", () => {
    syncPlayers();
    syncOstBar();
  });
  updateVolumeVisuals();
  syncPlayers();
}

// 12. Hamster Characters 3D Slider + Bio Toggle
const slider = document.querySelector(".characters-slider");
if (slider) {
  const track = slider.querySelector(".slider-track");
  const slides = Array.from(slider.querySelectorAll(".character-slide"));
  const prevBtn = slider.querySelector(".slider-btn.prev");
  const nextBtn = slider.querySelector(".slider-btn.next");
  const dotsWrap = slider.querySelector(".slider-dots");
  const counter = slider.querySelector(".slider-counter");
  let index = 0;
  let startX = null;

  const dots = slides.map((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slider-dot";
    dot.addEventListener("click", () => goTo(idx));
    dotsWrap?.appendChild(dot);
    return dot;
  });

  function goTo(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    if (track) {
      track.style.transform = `translateX(-${index * 100}%)`;
    }
    slides.forEach((s, idx) => {
      s.classList.toggle("is-current", idx === index);
      if (idx !== index) s.classList.remove("show-bio");
    });
    dots.forEach((d, idx) => d.classList.toggle("is-active", idx === index));
    if (counter) {
      counter.textContent = `${index + 1} / ${slides.length}`;
    }
  }

  slides.forEach((slide, idx) => {
    slide.addEventListener("click", () => {
      if (idx === index) {
        slide.classList.toggle("show-bio");
      }
    });
    slide.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && idx === index) {
        e.preventDefault();
        slide.classList.toggle("show-bio");
      }
    });
  });

  prevBtn?.addEventListener("click", () => goTo(index - 1));
  nextBtn?.addEventListener("click", () => goTo(index + 1));

  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") goTo(index - 1);
    if (event.key === "ArrowRight") goTo(index + 1);
  });

  slider.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
  });

  slider.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const diff = event.clientX - startX;
    if (Math.abs(diff) > 40) {
      goTo(diff > 0 ? index - 1 : index + 1);
    }
    startX = null;
  });

  goTo(0);
}


// 13. 8-Bit Web Audio SFX, CRT Mode & Konami Arcade Party
const CRT_KEY = "mirage-crt";
const SFX_KEY = "mirage-sfx";
let sfxEnabled = localStorage.getItem(SFX_KEY) === "1";
let audioCtx = null;

function playRetroTone(freq = 520, duration = 0.06, type = "square", gainPeak = 0.05) {
  if (!sfxEnabled) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainPeak, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio context blocks
  }
}

const crtBtn = document.querySelector(".crt-toggle");
const sfxBtn = document.querySelector(".sfx-toggle");

function applyCrt(enabled) {
  document.body.classList.toggle("crt-mode", enabled);
  if (crtBtn) {
    crtBtn.setAttribute("aria-pressed", String(enabled));
    crtBtn.classList.toggle("is-on", enabled);
  }
}

function applySfx(enabled) {
  sfxEnabled = enabled;
  if (sfxBtn) {
    sfxBtn.setAttribute("aria-pressed", String(enabled));
    sfxBtn.classList.toggle("is-on", enabled);
  }
}

applyCrt(localStorage.getItem(CRT_KEY) === "1");
applySfx(sfxEnabled);

crtBtn?.addEventListener("click", () => {
  const next = !document.body.classList.contains("crt-mode");
  localStorage.setItem(CRT_KEY, next ? "1" : "0");
  applyCrt(next);
  playRetroTone(next ? 660 : 330, 0.08);
});

sfxBtn?.addEventListener("click", () => {
  const next = !sfxEnabled;
  localStorage.setItem(SFX_KEY, next ? "1" : "0");
  applySfx(next);
  if (next) playRetroTone(740, 0.09);
});

// Konami Code & Logo 5-Click Easter Egg
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let konamiPos = 0;
let logoClicks = 0;
let logoResetTimer;

function triggerArcadeParty() {
  document.body.classList.toggle("arcade-party");
  playRetroTone(523, 0.08);
  setTimeout(() => playRetroTone(659, 0.08), 80);
  setTimeout(() => playRetroTone(784, 0.14), 160);
  if (!REDUCED_MOTION) {
    for (let i = 0; i < 28; i += 1) {
      const sq = document.createElement("span");
      sq.className = "click-spark";
      sq.style.left = `${Math.random() * 100}vw`;
      sq.style.top = `${20 + Math.random() * 50}vh`;
      sq.style.background = ["#ff6363", "#72d6ff", "#ffd166", "#27d980"][i % 4];
      document.body.appendChild(sq);
      const anim = sq.animate(
        [
          { transform: "translate(0,0) scale(1.2)", opacity: 1 },
          { transform: `translate(${(Math.random() - 0.5) * 160}px, ${60 + Math.random() * 140}px) scale(0)`, opacity: 0 }
        ],
        { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      anim.onfinish = () => sq.remove();
    }
  }
}

document.addEventListener("keydown", (e) => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === KONAMI[konamiPos]) {
    konamiPos += 1;
    if (konamiPos === KONAMI.length) {
      konamiPos = 0;
      triggerArcadeParty();
    }
  } else {
    konamiPos = 0;
  }
});

document.querySelector(".brand")?.addEventListener("click", (e) => {
  logoClicks += 1;
  clearTimeout(logoResetTimer);
  logoResetTimer = setTimeout(() => { logoClicks = 0; }, 1200);
  if (logoClicks >= 5) {
    e.preventDefault();
    logoClicks = 0;
    triggerArcadeParty();
  }
});

// 14. Pixel Achievement HUD & Toasts
const ACH_KEY = "mirage-achievements";
const VISITED_KEY = "mirage-visited-pages";
const ACHIEVEMENTS = [
  { id: "theme", icon: "🌗", uk: "Володар тем", en: "Theme Shifter", ukDesc: "Перемкнути тему оформлення", enDesc: "Switch between Dark & Light" },
  { id: "lang", icon: "🌐", uk: "Поліглот", en: "Polyglot", ukDesc: "Змінити мову сайту", enDesc: "Switch site language" },
  { id: "ghost", icon: "👻", uk: "Мисливець на привидів", en: "Ghostbuster", ukDesc: "Упіймати Полтергая", enDesc: "Catch & click Polterguy" },
  { id: "cat", icon: "🐱", uk: "Кошачий шептун", en: "Cat Whisperer", ukDesc: "Погладити Безіменного кота", enDesc: "Pet the Nameless Cat" },
  { id: "dj", icon: "🎵", uk: "Саундтрек-DJ", en: "Soundtrack DJ", ukDesc: "Увімкнути OST Nameless Cat", enDesc: "Play a Nameless Cat OST track" },
  { id: "explorer", icon: "🧭", uk: "Дослідник Mirage", en: "Mirage Explorer", ukDesc: "Відвідати всі 3 сторінки ігор", enDesc: "Visit all 3 game pages" }
];

const toastStack = document.createElement("div");
toastStack.className = "ach-toast-stack";
document.body.appendChild(toastStack);

function getUnlockedAchievements() {
  try {
    return JSON.parse(localStorage.getItem(ACH_KEY) || "[]");
  } catch {
    return [];
  }
}

function updateTrophyCount() {
  const unlocked = getUnlockedAchievements();
  document.querySelectorAll(".trophy-count").forEach((el) => {
    el.textContent = `${unlocked.length}/${ACHIEVEMENTS.length}`;
  });
}

function showAchievementToast(ach) {
  const isEn = getLanguage() === "en";
  const toast = document.createElement("div");
  toast.className = "ach-toast";
  toast.innerHTML = `<span class="ach-icon">${ach.icon}</span><div><strong>${isEn ? "Unlocked:" : "Відкрито:"} ${isEn ? ach.en : ach.uk}</strong><div>${isEn ? ach.enDesc : ach.ukDesc}</div></div>`;
  toastStack.appendChild(toast);
  setTimeout(() => toast.remove(), 3400);
}

function unlockAchievement(id) {
  const ach = ACHIEVEMENTS.find((item) => item.id === id);
  if (!ach) return;
  const unlocked = getUnlockedAchievements();
  if (unlocked.includes(id)) return;
  unlocked.push(id);
  localStorage.setItem(ACH_KEY, JSON.stringify(unlocked));
  updateTrophyCount();
  showAchievementToast(ach);
  playRetroTone(587, 0.08);
  setTimeout(() => playRetroTone(880, 0.14), 90);
}

document.addEventListener("mirage:achievement", (e) => {
  if (e.detail?.id) unlockAchievement(e.detail.id);
});

const currentPage = document.body.dataset.page;
if (currentPage) {
  try {
    const visited = JSON.parse(localStorage.getItem(VISITED_KEY) || "[]");
    if (!visited.includes(currentPage)) {
      visited.push(currentPage);
      localStorage.setItem(VISITED_KEY, JSON.stringify(visited));
    }
    if (["hamster", "polterguy", "namelesscat"].every((p) => visited.includes(p))) {
      unlockAchievement("explorer");
    }
  } catch {
    // Ignore storage issues
  }
}

updateTrophyCount();

// Achievement Drawer Modal
const achBackdrop = document.createElement("div");
achBackdrop.className = "mirage-modal-backdrop";
achBackdrop.hidden = true;
achBackdrop.innerHTML = `
  <div class="ach-drawer" role="dialog" aria-modal="true">
    <div class="ach-drawer-head">
      <h2 class="ach-drawer-title"></h2>
      <button class="icon-pill ach-close" type="button">✕</button>
    </div>
    <div class="ach-grid"></div>
  </div>
`;
document.body.appendChild(achBackdrop);

function renderAchievementDrawer() {
  const isEn = getLanguage() === "en";
  const unlocked = getUnlockedAchievements();
  achBackdrop.querySelector(".ach-drawer-title").textContent = isEn
    ? `Achievements (${unlocked.length}/${ACHIEVEMENTS.length})`
    : `Досягнення (${unlocked.length}/${ACHIEVEMENTS.length})`;
  const grid = achBackdrop.querySelector(".ach-grid");
  grid.innerHTML = ACHIEVEMENTS.map((ach) => {
    const ok = unlocked.includes(ach.id);
    return `
      <div class="ach-card ${ok ? "is-unlocked" : "is-locked"}">
        <span class="ach-icon">${ach.icon}</span>
        <div>
          <strong>${isEn ? ach.en : ach.uk}</strong>
          <div style="font-size:12px;color:var(--text-muted)">${isEn ? ach.enDesc : ach.ukDesc}</div>
        </div>
      </div>
    `;
  }).join("");
}

document.querySelectorAll(".trophy-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    renderAchievementDrawer();
    achBackdrop.hidden = false;
    playRetroTone(520, 0.05);
  });
});

achBackdrop.querySelector(".ach-close").addEventListener("click", () => {
  achBackdrop.hidden = true;
});
achBackdrop.addEventListener("click", (e) => {
  if (e.target === achBackdrop) achBackdrop.hidden = true;
});

// 15. Command Palette (Ctrl+K)
const cmdBackdrop = document.createElement("div");
cmdBackdrop.className = "mirage-modal-backdrop";
cmdBackdrop.hidden = true;
cmdBackdrop.innerHTML = `
  <div class="cmd-palette" role="dialog" aria-modal="true">
    <input class="cmd-input" type="text" autocomplete="off">
    <div class="cmd-list"></div>
  </div>
`;
document.body.appendChild(cmdBackdrop);

const cmdInput = cmdBackdrop.querySelector(".cmd-input");
const cmdList = cmdBackdrop.querySelector(".cmd-list");
let cmdSelectedIndex = 0;

function getCommands() {
  const isEn = getLanguage() === "en";
  return [
    { label: isEn ? "Home — Catalog" : "Головна — Каталог", hint: "index.html", run: () => { window.location.href = "index.html"; } },
    { label: "Go! Go! Hamster Chief!", hint: "hamster.html", run: () => { window.location.href = "hamster.html"; } },
    { label: "Haunting Starring Polterguy", hint: "polterguy.html", run: () => { window.location.href = "polterguy.html"; } },
    { label: "Nameless Cat", hint: "namelesscat.html", run: () => { window.location.href = "namelesscat.html"; } },
    { label: isEn ? "Toggle Dark / Light Theme" : "Перемкнути тему (День / Ніч)", hint: "Theme", run: () => themeButton?.click() },
    { label: isEn ? "Switch Language (UK / EN)" : "Змінити мову (UK / EN)", hint: "Lang", run: () => languageButton?.click() },
    { label: isEn ? "Toggle CRT Scanlines" : "Увімкнути / вимкнути CRT-ефект", hint: "CRT", run: () => crtBtn?.click() },
    { label: isEn ? "Toggle 8-bit Sound FX" : "Увімкнути / вимкнути 8-біт звуки", hint: "SFX", run: () => sfxBtn?.click() },
    { label: isEn ? "Open Achievements" : "Відкрити досягнення", hint: "Trophy", run: () => { renderAchievementDrawer(); achBackdrop.hidden = false; } }
  ];
}

function renderCommands() {
  const q = cmdInput.value.trim().toLowerCase();
  const items = getCommands().filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  if (cmdSelectedIndex >= items.length) cmdSelectedIndex = Math.max(0, items.length - 1);
  cmdList.innerHTML = "";
  items.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cmd-item${idx === cmdSelectedIndex ? " is-selected" : ""}`;
    btn.innerHTML = `<span>${item.label}</span><small>${item.hint}</small>`;
    btn.addEventListener("click", () => {
      cmdBackdrop.hidden = true;
      item.run();
    });
    cmdList.appendChild(btn);
  });
  return items;
}

function openCmdPalette() {
  const isEn = getLanguage() === "en";
  cmdInput.placeholder = isEn ? "Type a command or game name..." : "Введіть команду або назву гри...";
  cmdInput.value = "";
  cmdSelectedIndex = 0;
  renderCommands();
  cmdBackdrop.hidden = false;
  cmdInput.focus();
  playRetroTone(620, 0.05);
}

document.querySelectorAll(".cmd-toggle").forEach((btn) => btn.addEventListener("click", openCmdPalette));
cmdBackdrop.addEventListener("click", (e) => {
  if (e.target === cmdBackdrop) cmdBackdrop.hidden = true;
});
cmdInput.addEventListener("input", () => {
  cmdSelectedIndex = 0;
  renderCommands();
});
cmdInput.addEventListener("keydown", (e) => {
  const items = renderCommands();
  if (e.key === "ArrowDown" && items.length) {
    e.preventDefault();
    cmdSelectedIndex = (cmdSelectedIndex + 1) % items.length;
    renderCommands();
  } else if (e.key === "ArrowUp" && items.length) {
    e.preventDefault();
    cmdSelectedIndex = (cmdSelectedIndex - 1 + items.length) % items.length;
    renderCommands();
  } else if (e.key === "Enter" && items[cmdSelectedIndex]) {
    e.preventDefault();
    cmdBackdrop.hidden = true;
    items[cmdSelectedIndex].run();
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdBackdrop.hidden) openCmdPalette();
    else cmdBackdrop.hidden = true;
  } else if (e.key === "Escape") {
    cmdBackdrop.hidden = true;
    achBackdrop.hidden = true;
  }
});

// 16. 3D Flip Cards + Hero Subtitle Scramble + Vibe Matcher Quiz
document.querySelectorAll(".card-flip-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    btn.closest(".game-card")?.classList.toggle("is-flipped");
    playRetroTone(480, 0.06);
  });
});

const heroSub = document.querySelector(".hero-subtitle");
if (heroSub && !REDUCED_MOTION) {
  const taglines = {
    uk: [
      "Авторські історії, інтерактивні маскоти, саундтреки та атмосфера незвичайних інді й ретро-ігор.",
      "Піксельний портал: 3 культові гри, 5 треків OST, таємні досягнення й живі герої.",
      "Відкривай приховані перлини — від 16-бітних примар до затишного бістро хом'яка."
    ],
    en: [
      "Curated stories, interactive mascots, soundtracks, and the atmosphere of unforgettable indie & retro games.",
      "Pixel portal: 3 cult games, 5 OST tracks, secret achievements, and living mascots.",
      "Discover hidden gems — from 16-bit ghosts to a cozy hamster bistro."
    ]
  };
  let lineIdx = 0;
  setInterval(() => {
    if (document.hidden) return;
    lineIdx = (lineIdx + 1) % taglines.uk.length;
    const lang = getLanguage();
    heroSub.style.opacity = "0";
    setTimeout(() => {
      heroSub.textContent = taglines[lang][lineIdx];
      heroSub.style.opacity = "1";
    }, 220);
  }, 6000);
}

const quizBody = document.getElementById("vibe-quiz-body");
if (quizBody) {
  const questionEl = document.getElementById("vibe-question");
  const optionsEl = document.getElementById("vibe-options");
  const stepBadge = document.getElementById("vibe-step-badge");
  const resultBox = document.getElementById("vibe-result");
  const resultTitle = document.getElementById("vibe-result-title");
  const resultDesc = document.getElementById("vibe-result-desc");
  const resultLink = document.getElementById("vibe-result-link");
  const retryBtn = document.getElementById("vibe-retry-btn");

  const QUESTIONS = [
    {
      uk: "1. Яку атмосферу хочеться відчути просто зараз?",
      en: "1. What atmosphere do you crave right now?",
      options: [
        { game: "hamster", uk: "🔪 Кулінарний симулятор із моторошним горор-твістом", en: "🔪 A cooking sim with a creepy horror twist" },
        { game: "polterguy", uk: "👻 Веселий 16-бітний хаос і пранки", en: "👻 Mischievous 16-bit chaos & pranks" },
        { game: "namelesscat", uk: "🌙 Тиха меланхолія, тіні й музика", en: "🌙 Quiet melancholy, shadows & music" }
      ]
    },
    {
      uk: "2. Який темп геймплею тобі ближчий?",
      en: "2. Which gameplay pace fits you best?",
      options: [
        { game: "hamster", uk: "🍳 Готувати дивні замовлення й розкривати жахи", en: "🍳 Cooking strange orders & uncovering horror" },
        { game: "polterguy", uk: "⚡ Швидкі пастки та реакції", en: "⚡ Fast traps & slapstick scares" },
        { game: "namelesscat", uk: "🎯 Точні стрибки й ритм-боси", en: "🎯 Precision jumps & rhythm bosses" }
      ]
    },
    {
      uk: "3. Який супутник здається найкрутішим?",
      en: "3. Pick your favorite companion:",
      options: [
        { game: "hamster", uk: "🐹 Хом'як-шеф із кухарським ковпаком", en: "🐹 A hamster chef in a tall hat" },
        { game: "polterguy", uk: "💚 Привид Полтергай на скейті", en: "💚 Polterguy the rebellious ghost" },
        { game: "namelesscat", uk: "🐾 Безіменний котик у руїнах", en: "🐾 A nameless cat in glowing ruins" }
      ]
    }
  ];

  const RESULTS = {
    hamster: {
      title: "Go! Go! Hamster Chief!",
      href: "hamster.html",
      uk: "Твій вибір — кулінарний симулятор із горором від Loafsoft, де за милими спрайтами ховаються моторошні рецепти!",
      en: "Your match is Loafsoft's horror cooking simulator, hiding disturbing recipes behind cute sprites!"
    },
    polterguy: {
      title: "Haunting Starring Polterguy",
      href: "polterguy.html",
      uk: "Час налякати родину Сардіні в культовій класиці Sega Genesis 1993 року!",
      en: "Time to scare the Sardini family in the 1993 Sega Genesis cult classic!"
    },
    namelesscat: {
      title: "Nameless Cat",
      href: "namelesscat.html",
      uk: "На тебе чекає зворушливий піксельний платформер із чудовим фортепіанним OST.",
      en: "A touching pixel platformer with haunting piano OST awaits you."
    }
  };

  let step = 0;
  let scores = { hamster: 0, polterguy: 0, namelesscat: 0 };

  function renderQuiz() {
    const isEn = getLanguage() === "en";
    if (step >= QUESTIONS.length) {
      const winner = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
      const res = RESULTS[winner];
      quizBody.hidden = true;
      resultBox.hidden = false;
      stepBadge.textContent = "✓";
      resultTitle.textContent = res.title;
      resultDesc.textContent = isEn ? res.en : res.uk;
      resultLink.href = res.href;
      return;
    }

    const q = QUESTIONS[step];
    quizBody.hidden = false;
    resultBox.hidden = true;
    stepBadge.textContent = `${step + 1} / ${QUESTIONS.length}`;
    questionEl.textContent = isEn ? q.en : q.uk;
    optionsEl.innerHTML = "";
    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vibe-option-btn";
      btn.textContent = isEn ? opt.en : opt.uk;
      btn.addEventListener("click", () => {
        scores[opt.game] += 1;
        step += 1;
        playRetroTone(540 + step * 70, 0.07);
        renderQuiz();
      });
      optionsEl.appendChild(btn);
    });
  }

  retryBtn?.addEventListener("click", () => {
    step = 0;
    scores = { hamster: 0, polterguy: 0, namelesscat: 0 };
    renderQuiz();
  });

  document.addEventListener("mirage:languagechange", renderQuiz);
  renderQuiz();
}

// 17. Hamster Bistro Order Simulator
const kitchenReply = document.getElementById("kitchen-reply");
const kitchenDialogue = document.getElementById("kitchen-dialogue");
const kitchenCountEl = document.getElementById("kitchen-orders-count");
if (kitchenReply && kitchenDialogue) {
  let orderCount = 0;
  let lastDish = null;
  const DISH_LINES = {
    cheese: {
      uk: "«Сирний суп? Обережно, він настільки гострий, що вчора змусив тостер плакати!» — Хрум!",
      en: "“Cheese soup? Careful, it's so sharp it made the toaster cry yesterday!” — Crunch!"
    },
    latte: {
      uk: "«Горіховий лате! Секретний інгредієнт — 100% щоденного білкового оптимізму в щоках!»",
      en: "“Acorn latte! Secret ingredient: 100% cheek-stuffed optimism!”"
    },
    toast: {
      uk: "«Таємний тост подано! Якщо запитають, з чого він — просто усміхайтесь і жуйте.»",
      en: "“Mystery toast served! If anyone asks what's in it — just smile and chew.”"
    }
  };

  function updateKitchenCount() {
    if (!kitchenCountEl) return;
    kitchenCountEl.textContent = getLanguage() === "en" ? `Orders: ${orderCount}` : `Замовлень: ${orderCount}`;
  }

  document.querySelectorAll(".kitchen-dish-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dish = btn.dataset.dish;
      if (!DISH_LINES[dish]) return;
      lastDish = dish;
      orderCount += 1;
      updateKitchenCount();
      kitchenReply.textContent = DISH_LINES[dish][getLanguage()];
      kitchenDialogue.classList.remove("is-pop");
      void kitchenDialogue.offsetWidth;
      kitchenDialogue.classList.add("is-pop");
      playRetroTone(660, 0.07);
    });
  });

  document.addEventListener("mirage:languagechange", () => {
    updateKitchenCount();
    if (lastDish && DISH_LINES[lastDish]) {
      kitchenReply.textContent = DISH_LINES[lastDish][getLanguage()];
    }
  });
}

// 18. Polterguy Ectoplasm Haunt Simulator
const ectoFill = document.getElementById("ecto-bar-fill");
const ectoVal = document.getElementById("ecto-value");
const hauntLog = document.getElementById("haunt-log");
const hauntRefillBtn = document.getElementById("haunt-refill-btn");
if (ectoFill && ectoVal && hauntLog) {
  let ectoplasm = 100;
  let lastHauntKey = null;
  const HAUNT_REACTIONS = {
    chandelier: {
      uk: "Люстра загойдалася й засипала Віто іскрами! Сардіні в паніці!",
      en: "The chandelier swung wildly and showered Vito in sparks! Pure panic!"
    },
    tv: {
      uk: "Із телевізора вилізли зелені щупальця! Усі в кімнаті закричали!",
      en: "Green tentacles burst out of the retro TV! Everyone screamed!"
    },
    toaster: {
      uk: "Тостер вистрілив примарними тостами прямо в стелю!",
      en: "The toaster launched possessed toast straight into the ceiling!"
    },
    painting: {
      uk: "Очі на портреті закрутилися спіраллю — ідеальний переляк!",
      en: "The portrait's eyes spun in eerie spirals — a textbook fright!"
    },
    empty: {
      uk: "Ектоплазма на нулі! Натисніть «Зібрати краплі», щоб повернутися з підземелля!",
      en: "Out of ectoplasm! Click “Collect Drops” to return from the underworld!"
    },
    refill: {
      uk: "Зібрано зелені краплі ектоплазми! Привид готовий до нових витівок.",
      en: "Collected green ectoplasm drops! Polterguy is ready to haunt again."
    }
  };

  function renderEcto() {
    ectoFill.style.width = `${ectoplasm}%`;
    ectoVal.textContent = `${ectoplasm}%`;
  }

  document.querySelectorAll(".haunt-obj-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (ectoplasm < 20) {
        lastHauntKey = "empty";
        hauntLog.textContent = HAUNT_REACTIONS.empty[getLanguage()];
        playRetroTone(210, 0.14, "sawtooth");
        return;
      }
      ectoplasm -= 20;
      renderEcto();
      lastHauntKey = btn.dataset.haunt;
      hauntLog.textContent = HAUNT_REACTIONS[lastHauntKey][getLanguage()];
      btn.classList.remove("is-haunted");
      void btn.offsetWidth;
      btn.classList.add("is-haunted");
      playRetroTone(320, 0.1, "sawtooth");
    });
  });

  hauntRefillBtn?.addEventListener("click", () => {
    ectoplasm = Math.min(100, ectoplasm + 40);
    renderEcto();
    lastHauntKey = "refill";
    hauntLog.textContent = HAUNT_REACTIONS.refill[getLanguage()];
    playRetroTone(720, 0.09);
  });

  document.addEventListener("mirage:languagechange", () => {
    if (lastHauntKey && HAUNT_REACTIONS[lastHauntKey]) {
      hauntLog.textContent = HAUNT_REACTIONS[lastHauntKey][getLanguage()];
    }
  });
}

// 19. Nameless Cat Memory Fragments Collector
const memoryHud = document.getElementById("memory-hud");
const memoryOrbs = document.querySelectorAll(".memory-orb");
const memoryReward = document.getElementById("memory-reward-card");
if (memoryHud && memoryOrbs.length) {
  const collected = new Set();

  function updateMemoryHud() {
    const isEn = getLanguage() === "en";
    memoryHud.textContent = isEn
      ? `✨ Memories: ${collected.size}/${memoryOrbs.length}`
      : `✨ Спогади: ${collected.size}/${memoryOrbs.length}`;
    if (collected.size === memoryOrbs.length && memoryReward) {
      memoryReward.hidden = false;
    }
  }

  memoryOrbs.forEach((orb) => {
    orb.addEventListener("click", () => {
      const id = orb.dataset.orb;
      if (collected.has(id)) return;
      collected.add(id);
      orb.classList.add("is-collected");
      orb.disabled = true;
      updateMemoryHud();
      playRetroTone(784, 0.08);
      if (collected.size === memoryOrbs.length) {
        setTimeout(() => playRetroTone(988, 0.16), 90);
      }
    });
  });

  document.addEventListener("mirage:languagechange", updateMemoryHud);
}

// 20. Nameless Cat Living Roaming NPC
if (document.body.dataset.page === "namelesscat" && !REDUCED_MOTION) {
  initRoamingCatNpc();
}

function initRoamingCatNpc() {
  const catBtn = document.createElement("button");
  catBtn.type = "button";
  catBtn.className = "roaming-cat-npc";
  catBtn.dataset.pose = "run";
  catBtn.dataset.dir = "right";
  catBtn.dataset.depth = "mid";
  catBtn.setAttribute("aria-label", "Безіменний кіт");

  catBtn.innerHTML = `
    <span class="roaming-cat-bubble" aria-hidden="true"></span>
    <span class="roaming-cat-sprite">
      <svg class="roaming-cat-svg" viewBox="0 0 220 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rcBodyGrad" x1="40" y1="60" x2="170" y2="175" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#1b2d35"/>
            <stop offset="65%" stop-color="#28424d"/>
            <stop offset="100%" stop-color="#5cc9be"/>
          </linearGradient>
          <linearGradient id="rcHeadGrad" x1="90" y1="30" x2="185" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#1a2a32"/>
            <stop offset="100%" stop-color="#355663"/>
          </linearGradient>
        </defs>

        <!-- Spirit orb stays upright above the cat -->
        <g id="rc-spirit-orb">
          <polygon points="184,18 190,28 202,26 195,36 204,44 192,46 190,58 182,48 171,52 175,40 166,34 177,30" fill="#ffffff" opacity="0.95"/>
          <circle cx="184" cy="38" r="8" fill="#1e2c36"/>
          <polygon points="154,68 164,64 160,76" fill="#ffffff" opacity="0.88"/>
          <polygon points="148,80 154,78 152,84" fill="#ffffff" opacity="0.75"/>
        </g>

        <g id="rc-body-group">
          <!-- Curved tail -->
          <path id="rc-tail" d="M52 126 C26 116, 18 82, 34 68 C42 61, 51 67, 45 76 C37 87, 44 108, 60 114 Z" fill="url(#rcBodyGrad)"/>

          <!-- Back-left & front-left legs -->
          <g id="rc-leg-bl">
            <path d="M62 142 L56 176 C56 181, 68 182, 70 175 L76 144 Z" fill="#1e3139"/>
            <ellipse cx="63" cy="177" rx="6" ry="3.5" fill="#7be8db" opacity="0.45"/>
          </g>
          <g id="rc-leg-fl">
            <path d="M124 140 L120 176 C120 181, 132 181, 134 174 L138 140 Z" fill="#233a44"/>
            <ellipse cx="127" cy="176" rx="6" ry="3.5" fill="#96f7eb" opacity="0.6"/>
          </g>

          <!-- Torso -->
          <path d="M52 122 C52 100, 82 94, 128 98 C148 100, 156 118, 150 138 C144 152, 118 154, 86 152 C62 150, 52 140, 52 122 Z" fill="url(#rcBodyGrad)"/>

          <!-- Back-right & front-right legs -->
          <g id="rc-leg-br">
            <path d="M74 144 L78 178 C79 183, 90 182, 91 175 L88 144 Z" fill="#2d4a56"/>
            <ellipse cx="84" cy="178" rx="6" ry="3.5" fill="#7be8db" opacity="0.45"/>
          </g>
          <g id="rc-leg-fr">
            <path d="M134 138 L142 176 C143 181, 154 180, 154 173 L148 136 Z" fill="#3a606d"/>
            <ellipse cx="148" cy="176" rx="6" ry="3.5" fill="#96f7eb" opacity="0.65"/>
          </g>

          <!-- Head & glowing ears -->
          <g id="rc-head">
            <polygon points="122,56 114,25 144,45" fill="#223740"/>
            <polygon points="124,51 119,32 138,45" fill="#96f7eb" opacity="0.85"/>
            <ellipse cx="144" cy="76" rx="34" ry="29" fill="url(#rcHeadGrad)"/>
            <polygon points="152,50 167,22 175,56" fill="#29434e"/>
            <polygon points="156,48 166,29 171,52" fill="#96f7eb" opacity="0.9"/>
            <g id="rc-eyes">
              <rect x="134" y="68" width="9" height="14" rx="4.5" fill="#96f7eb"/>
              <rect x="159" y="66" width="9" height="14" rx="4.5" fill="#96f7eb"/>
            </g>
            <path d="M148 87 L153 82 L158 87" stroke="#96f7eb" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      </svg>
    </span>
  `;

  document.body.appendChild(catBtn);

  const bubbleEl = catBtn.querySelector(".roaming-cat-bubble");
  const catMeowAudio = document.getElementById("cat-meow");
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  let curX = 60;
  let curY = Math.max(140, window.innerHeight * 0.55);
  let lastPointer = { x: window.innerWidth * 0.6, y: window.innerHeight * 0.5 };
  let activeTiltEl = null;
  let stolenEl = null;
  let carriedClone = null;
  let bubbleTimer = null;
  let loopTimer = null;
  let busyPlaying = false;

  document.addEventListener("pointermove", (e) => {
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
  }, { passive: true });

  const setPos = (x, y, durationMs = 1700, depth = catBtn.dataset.depth || "mid") => {
    const maxX = Math.max(40, window.innerWidth - 190);
    const maxY = Math.max(110, window.innerHeight - 190);
    const nextX = clamp(x, 12, maxX);
    const nextY = clamp(y, 88, maxY);

    if (Math.abs(nextX - curX) > 10) {
      catBtn.dataset.dir = nextX >= curX ? "right" : "left";
    }
    curX = nextX;
    curY = nextY;
    catBtn.dataset.depth = depth;
    catBtn.style.setProperty("--rc-move-ms", `${durationMs}ms`);
    catBtn.style.setProperty("--rc-x", `${Math.round(curX)}px`);
    catBtn.style.setProperty("--rc-y", `${Math.round(curY)}px`);
  };

  const showBubble = (ukText, enText, ms = 1800) => {
    if (!bubbleEl) return;
    bubbleEl.textContent = getLanguage() === "en" ? enText : ukText;
    bubbleEl.classList.add("is-visible");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubbleEl.classList.remove("is-visible"), ms);
  };

  const spawnSparks = (x, y, symbols = ["✦", "🐾", "✧"]) => {
    symbols.forEach((sym, idx) => {
      const sp = document.createElement("span");
      sp.className = "roaming-cat-spark";
      sp.textContent = sym;
      sp.style.left = `${x + (idx - 1) * 24}px`;
      sp.style.top = `${y - 12}px`;
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 880);
    });
  };

  const cleanupBlockEffects = () => {
    if (activeTiltEl) {
      activeTiltEl.classList.remove("cat-grabbed-tilt");
      activeTiltEl = null;
    }
    if (carriedClone) {
      carriedClone.remove();
      carriedClone = null;
    }
    if (stolenEl) {
      stolenEl.classList.remove("is-cat-stolen");
      stolenEl = null;
    }
  };

  const getVisibleTargets = (selector) => {
    return Array.from(document.querySelectorAll(selector)).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 50 && r.height > 26 && r.bottom > 90 && r.top < window.innerHeight - 70;
    });
  };

  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const scheduleNext = (delayMs) => {
    clearTimeout(loopTimer);
    loopTimer = setTimeout(runNextBehavior, delayMs);
  };

  const runNextBehavior = () => {
    if (busyPlaying) return;
    cleanupBlockEffects();

    const roll = Math.random();
    const cards = getVisibleTargets(".highlight-card, .meta-card, .cat-content-row, .spoiler-warning");
    const stealable = getVisibleTargets(".back-link, .section-jump-bar a, .memory-hud, .meta-card, .highlight-card");

    // 1. Steal a real button or card and physically CARRY it away with him (~26%)
    if (roll < 0.26 && stealable.length) {
      const target = pickRandom(stealable);
      const rect = target.getBoundingClientRect();
      const grabX = clamp(rect.left - 35, 16, window.innerWidth - 210);
      const grabY = clamp(rect.top - 10, 92, window.innerHeight - 200);

      busyPlaying = true;
      catBtn.dataset.pose = "run";
      setPos(grabX, grabY, 1150, "near");

      setTimeout(() => {
        if (!document.body.contains(catBtn) || !busyPlaying) return;
        carriedClone = target.cloneNode(true);
        carriedClone.classList.remove("is-cat-stolen", "reveal");
        carriedClone.classList.add("cat-carried-item");
        carriedClone.style.width = `${Math.min(220, Math.round(rect.width))}px`;

        stolenEl = target;
        stolenEl.classList.add("is-cat-stolen");

        catBtn.appendChild(carriedClone);

        // Carry it across the screen!
        catBtn.dataset.pose = "carry";
        const fleeX = grabX < window.innerWidth * 0.5
          ? window.innerWidth * 0.62 + Math.random() * 120
          : 40 + Math.random() * 140;
        const fleeY = clamp(window.innerHeight * 0.45 + (Math.random() * 160 - 80), 130, window.innerHeight - 220);
        setPos(fleeX, fleeY, 1450, "near");
        showBubble("Забрав кнопку! 🐾", "Took it! 🐾", 1900);
        spawnSparks(grabX + 80, grabY + 40, ["⚡", "🐾", "✦"]);

        // Roll onto back and play with the stolen button/block
        setTimeout(() => {
          if (!document.body.contains(catBtn) || !busyPlaying) return;
          catBtn.dataset.pose = "play";
          showBubble("Мій клубочок! 🧶", "My yarn ball! 🧶", 2500);

          // Return it cleanly after playing
          setTimeout(() => {
            if (!document.body.contains(catBtn)) return;
            cleanupBlockEffects();
            busyPlaying = false;
            catBtn.dataset.pose = "idle";
            showBubble("Повернув на місце~ 🐾", "Put it back~ 🐾", 1400);
            scheduleNext(1500);
          }, 3400);
        }, 1500);
      }, 1200);
      return;
    }

    // 2. Cling onto a card edge with connected paws (~22%)
    if (roll < 0.48 && cards.length) {
      const target = pickRandom(cards);
      const r = target.getBoundingClientRect();
      const onRight = r.right < window.innerWidth - 130;
      const clingX = onRight ? r.right - 74 : r.left - 96;
      const clingY = clamp(r.top + r.height * 0.25, 95, window.innerHeight - 200);

      catBtn.dataset.pose = "run";
      setPos(clingX, clingY, 1350, "near");

      setTimeout(() => {
        catBtn.dataset.dir = onRight ? "left" : "right";
        catBtn.dataset.pose = "cling";
        activeTiltEl = target;
        activeTiltEl.classList.add("cat-grabbed-tilt");
        showBubble("*цап-цап* 🐾", "*cling!* 🐾", 1700);
        scheduleNext(2900);
      }, 1400);
      return;
    }

    // 3. Peek from behind a card at mid distance (~18%)
    if (roll < 0.66 && cards.length) {
      const target = pickRandom(cards);
      const r = target.getBoundingClientRect();
      const fromRight = r.right < window.innerWidth - 120;
      const peekX = fromRight ? r.right - 64 : r.left - 108;
      const peekY = clamp(r.top - 10, 90, window.innerHeight - 200);

      catBtn.dataset.pose = "run";
      setPos(peekX, peekY, 1400, "mid");

      setTimeout(() => {
        catBtn.dataset.dir = fromRight ? "right" : "left";
        catBtn.dataset.pose = "peek";
        showBubble("Ку-ку? 👀", "Peek-a-boo? 👀", 1600);
        scheduleNext(2600);
      }, 1450);
      return;
    }

    // 4. Stalk & pounce toward the user's cursor (~14%)
    if (roll < 0.80) {
      catBtn.dataset.pose = "crouch";
      catBtn.dataset.depth = "near";
      catBtn.dataset.dir = lastPointer.x >= curX ? "right" : "left";
      showBubble("👀 Полювання...", "👀 Stalking...", 1000);

      setTimeout(() => {
        catBtn.dataset.pose = "scurry";
        setPos(lastPointer.x - 95, lastPointer.y - 95, 780, "near");
        setTimeout(() => {
          if (!busyPlaying) catBtn.dataset.pose = "idle";
          scheduleNext(2000);
        }, 850);
      }, 900);
      return;
    }

    // 5. Nap / sleep peacefully (~10%)
    if (roll < 0.90) {
      const napX = clamp(curX, 40, window.innerWidth - 220);
      const napY = clamp(window.innerHeight - 210, 120, window.innerHeight - 195);
      catBtn.dataset.pose = "run";
      setPos(napX, napY, 1200, "mid");
      setTimeout(() => {
        catBtn.dataset.pose = "nap";
        showBubble("Zzz... 💤", "Zzz... 💤", 2400);
        scheduleNext(3600);
      }, 1250);
      return;
    }

    // 6. Far background patrol (small scale, behind content)
    catBtn.dataset.pose = "run";
    const depthRoll = Math.random() < 0.65 ? "far" : "mid";
    const roamX = 20 + Math.random() * Math.max(120, window.innerWidth - 220);
    const roamY = 100 + Math.random() * Math.max(120, window.innerHeight - 280);
    setPos(roamX, roamY, 2200, depthRoll);

    setTimeout(() => {
      if (!busyPlaying) catBtn.dataset.pose = "idle";
      scheduleNext(2000);
    }, 2250);
  };

  // Interactive pet / rescue stolen button
  catBtn.addEventListener("click", () => {
    if (catMeowAudio) {
      catMeowAudio.currentTime = 0;
      catMeowAudio.play().catch(() => playRetroTone(660, 0.08));
    } else {
      playRetroTone(660, 0.08);
    }

    document.dispatchEvent(new CustomEvent("mirage:achievement", { detail: { id: "cat" } }));
    spawnSparks(curX + 95, curY + 35, ["💚", "✨", "🐾"]);

    if (busyPlaying) {
      cleanupBlockEffects();
      busyPlaying = false;
      showBubble("Ой, тримай назад! 🐾", "Oops, here you go! 🐾", 1700);
    } else {
      cleanupBlockEffects();
      showBubble("Мяу~! *мурр*", "Meow~! *purr*", 1700);
    }

    catBtn.dataset.pose = "scurry";
    const escapeX = curX < window.innerWidth / 2 ? window.innerWidth - 230 : 40;
    const escapeY = clamp(curY + (Math.random() * 180 - 90), 100, window.innerHeight - 210);
    setPos(escapeX, escapeY, 720, "far");
    scheduleNext(1200);
  });

  // Initial position & start autonomous life
  setPos(curX, curY, 0, "mid");
  scheduleNext(800);
}
