const themeStorageKey = "mirage-theme";
const themeRoot = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const themeIcon = themeButton ? themeButton.querySelector("img") : null;

function setTheme(isLightTheme) {
  themeRoot.classList.toggle("light-theme", isLightTheme);
  document.body.classList.toggle("light-theme", isLightTheme);
}

function updateThemeButton() {
  if (!themeButton || !themeIcon) {
    return;
  }

  const isLightTheme = themeRoot.classList.contains("light-theme");
  const language = themeRoot.lang;
  const label = language === "en"
    ? (isLightTheme ? "Switch to dark theme" : "Switch to light theme")
    : (isLightTheme ? "Увімкнути темну тему" : "Увімкнути світлу тему");
  const nextIcon = isLightTheme ? "icons/moon.png" : "icons/sun.png";

  if (themeIcon.getAttribute("src") !== nextIcon) {
    themeIcon.setAttribute("src", nextIcon);
  }
  themeButton.setAttribute("aria-label", label);
  themeButton.setAttribute("aria-pressed", String(isLightTheme));
  themeButton.title = label;
}

function preloadAlternateThemeAssets() {
  const isLightTheme = themeRoot.classList.contains("light-theme");
  const assets = [isLightTheme ? "icons/sun.png" : "icons/moon.png"];
  const page = document.body.dataset.page;

  if (page === "hamster") {
    assets.push(isLightTheme ? "images/lowpolynight.jpg" : "images/lowpolyday.jpg");
  } else if (page === "polterguy") {
    assets.push(isLightTheme ? "images/pixelnight.jpg" : "images/pixelday.png");
  }

  assets.forEach(function (src) {
    const img = new Image();
    img.src = src;
  });
}

setTheme(localStorage.getItem(themeStorageKey) === "light");
updateThemeButton();
preloadAlternateThemeAssets();

if (themeButton) {
  themeButton.addEventListener("click", function () {
    const nextIsLight = !themeRoot.classList.contains("light-theme");
    setTheme(nextIsLight);
    localStorage.setItem(themeStorageKey, nextIsLight ? "light" : "dark");
    updateThemeButton();
  });
}

window.addEventListener("storage", function (event) {
  if (event.key === themeStorageKey) {
    setTheme(event.newValue === "light");
    updateThemeButton();
  }
});

const itemsToReveal = document.querySelectorAll(".reveal, [data-aos]");

function showAnimatedElement(element) {
  if (element.classList.contains("reveal")) {
    element.classList.add("is-visible");
  }
  if (element.hasAttribute("data-aos")) {
    element.classList.add("aos-animate");
  }
}

const revealObserver = new IntersectionObserver(function (items) {
  items.forEach(function (item) {
    if (item.isIntersecting) {
      showAnimatedElement(item.target);
      revealObserver.unobserve(item.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: "0px 0px -40px 0px"
});

itemsToReveal.forEach(function (item) {
  const delay = item.dataset.aosDelay;
  if (delay) {
    item.style.transitionDelay = delay + "ms";
  }

  if (item.getBoundingClientRect().bottom < 0) {
    showAnimatedElement(item);
    return;
  }

  revealObserver.observe(item);
});

const spoilerWarning = document.querySelector(".spoiler-warning");

if (spoilerWarning) {
  const overlay = document.createElement("div");
  overlay.className = "spoiler-overlay";

  overlay.innerHTML = `
    <div class="spoiler-dialog">
      <h2 data-uk="Увага!!!" data-en="Warning!!!">Увага!!!</h2>
      <p data-uk="Сторінка містить спойлери до гри. Продовжити читання?" data-en="This page contains spoilers. Continue reading?">Сторінка містить спойлери до гри. Продовжити читання?</p>
      <div class="spoiler-actions">
        <button class="continue-reading" type="button" data-uk="Продовжити" data-en="Continue">Продовжити</button>
        <button class="return-home" type="button" data-uk="Повернутися" data-en="Go back">Повернутися</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const continueButton = document.querySelector(".continue-reading");
  const returnButton = document.querySelector(".return-home");

  continueButton.addEventListener("click", function () {
    overlay.classList.add("overlay-leave");
    setTimeout(function () {
      overlay.remove();
    }, 300);
  });

  returnButton.addEventListener("click", function () {
    window.location.href = "index.html";
  });
}

const languageButton = document.querySelector(".language-toggle");
const translatableElements = document.querySelectorAll("[data-uk][data-en]");

function applyLanguage(language) {
  document.documentElement.lang = language;
  updateThemeButton();

  translatableElements.forEach(function (element) {
    element.textContent = element.dataset[language];
  });

  document.querySelectorAll("[data-uk-alt][data-en-alt]").forEach(function (element) {
    element.alt = element.dataset[language + "Alt"];
  });

  document.querySelectorAll("[data-uk-aria-label][data-en-aria-label]").forEach(function (element) {
    element.setAttribute("aria-label", element.dataset[language + "AriaLabel"]);
  });

  document.querySelectorAll("[data-uk-title][data-en-title]").forEach(function (element) {
    element.title = element.dataset[language + "Title"];
  });

  const pageTitle = document.body.dataset["title" + language.charAt(0).toUpperCase() + language.slice(1)];
  if (pageTitle) {
    document.title = pageTitle;
  }

  if (languageButton) {
    languageButton.textContent = language === "uk" ? "English" : "Українська";
    languageButton.setAttribute("aria-label", language === "uk" ? "Switch language to English" : "Перемкнути мову на українську");
  }
}

const savedLanguage = localStorage.getItem("mirage-language") || "uk";
applyLanguage(savedLanguage);

if (languageButton) {
  languageButton.addEventListener("click", function () {
    const nextLanguage = document.documentElement.lang === "uk" ? "en" : "uk";
    localStorage.setItem("mirage-language", nextLanguage);
    applyLanguage(nextLanguage);
  });
}

const ghost = document.querySelector(".ghost-mascot");

if (ghost) {
  const laugh = document.querySelector("#polterguy-laugh");

  ghost.addEventListener("pointerenter", function (event) {
    const ghostPosition = ghost.getBoundingClientRect();
    const distanceX = ghostPosition.left + ghostPosition.width / 2 - event.clientX;
    const distanceY = ghostPosition.top + ghostPosition.height / 2 - event.clientY;

    ghost.style.transform = "translate(" +
      Math.max(-24, Math.min(24, distanceX / 2)) + "px, " +
      Math.max(-18, Math.min(18, distanceY / 2)) + "px)";
  });

  ghost.addEventListener("pointerleave", function () {
    ghost.style.transform = "";
  });

  ghost.addEventListener("click", function () {
    if (laugh) {
      laugh.currentTime = 0;
      laugh.play();
    }
  });

  ghost.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      laugh.currentTime = 0;
      laugh.play();
    }
  });
}

const cat = document.querySelector(".cat-character");

if (cat) {
  const meow = document.querySelector("#cat-meow");

  cat.addEventListener("click", function () {
    cat.classList.remove("is-moving");
    cat.classList.remove("is-blinking");
    cat.classList.remove("is-meowing");

    cat.offsetWidth;

    cat.classList.add("is-moving");
    cat.classList.add("is-blinking");
    cat.classList.add("is-meowing");

    if (meow) {
      meow.currentTime = 0;
      meow.play().catch(function () {
        cat.classList.remove("is-meowing");
      });
    }
  });

  if (meow) {
    meow.addEventListener("ended", function () {
      cat.classList.remove("is-meowing");
    });

    meow.addEventListener("error", function () {
      cat.classList.remove("is-meowing");
    });
  }
}

const catMusic = document.querySelector("#cat-music");
const musicScreenshots = document.querySelectorAll(".music-screenshot");

if (catMusic) {
  let activeTrack = null;
  const volumeStorageKey = "mirage-music-volume";
  const savedVolume = parseFloat(localStorage.getItem(volumeStorageKey));
  let lastNonZeroVolume = (!Number.isNaN(savedVolume) && savedVolume > 0 && savedVolume <= 1) ? savedVolume : 1;
  catMusic.volume = (!Number.isNaN(savedVolume) && savedVolume >= 0 && savedVolume <= 1) ? savedVolume : 1;
  if (catMusic.volume === 0) {
    catMusic.muted = true;
  }

  const musicLabels = {
    uk: {
      play: "Відтворити музику ",
      pause: "Призупинити музику ",
      restart: "Прослухати музику ще раз ",
      seek: "Позиція треку",
      volume: "Гучність музики",
      mute: "Вимкнути звук",
      unmute: "Увімкнути звук"
    },
    en: {
      play: "Play music ",
      pause: "Pause music ",
      restart: "Replay music ",
      seek: "Track position",
      volume: "Music volume",
      mute: "Mute music",
      unmute: "Unmute music"
    }
  };

  function getVolumeIcon(volume, isMuted) {
    if (isMuted || volume === 0) {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';
    }
    if (volume < 0.5) {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
  }

  function updateVolumeControls() {
    const isMuted = catMusic.muted || catMusic.volume === 0;
    const displayVolume = isMuted ? 0 : catMusic.volume;
    const muteKey = isMuted ? "unmute" : "mute";
    const currentLanguage = document.documentElement.lang === "en" ? "en" : "uk";

    document.querySelectorAll(".music-volume").forEach(function (volumeBox) {
      const muteButton = volumeBox.querySelector(".music-mute");
      const slider = volumeBox.querySelector(".music-volume-slider");

      slider.value = String(displayVolume);
      slider.style.setProperty("--volume-percent", Math.round(displayVolume * 100) + "%");
      muteButton.innerHTML = getVolumeIcon(catMusic.volume, isMuted);
      muteButton.setAttribute("aria-pressed", String(isMuted));

      ["uk", "en"].forEach(function (language) {
        const muteLabel = musicLabels[language][muteKey];
        muteButton.setAttribute("data-" + language + "-aria-label", muteLabel);
        muteButton.setAttribute("data-" + language + "-title", muteLabel);
        slider.setAttribute("data-" + language + "-aria-label", musicLabels[language].volume);
        slider.setAttribute("data-" + language + "-title", musicLabels[language].volume);
      });

      const activeMuteLabel = musicLabels[currentLanguage][muteKey];
      muteButton.setAttribute("aria-label", activeMuteLabel);
      muteButton.title = activeMuteLabel;
      slider.setAttribute("aria-label", musicLabels[currentLanguage].volume);
      slider.title = musicLabels[currentLanguage].volume;
    });
  }

  function updateProgressControls() {
    const duration = Number.isFinite(catMusic.duration) ? catMusic.duration : 0;
    const progress = duration > 0 ? catMusic.currentTime / duration : 0;
    const currentLanguage = document.documentElement.lang === "en" ? "en" : "uk";

    document.querySelectorAll(".music-progress").forEach(function (progressSlider) {
      progressSlider.max = String(duration);
      progressSlider.value = String(catMusic.currentTime);
      progressSlider.style.setProperty("--progress-percent", Math.round(progress * 100) + "%");
      ["uk", "en"].forEach(function (language) {
        progressSlider.setAttribute("data-" + language + "-aria-label", musicLabels[language].seek);
        progressSlider.setAttribute("data-" + language + "-title", musicLabels[language].seek);
      });
      progressSlider.setAttribute("aria-label", musicLabels[currentLanguage].seek);
      progressSlider.title = musicLabels[currentLanguage].seek;
    });
  }

  function updateMusicControls() {
    musicScreenshots.forEach(function (screenshot) {
      const player = screenshot.parentElement;
      const control = player.querySelector(".music-control");
      const track = screenshot.dataset.track;
      const isActiveTrack = track === activeTrack;
      const isPlaying = isActiveTrack && !catMusic.paused && !catMusic.ended;
      const action = isPlaying ? "pause" : (isActiveTrack && catMusic.ended ? "restart" : "play");

      player.classList.toggle("is-active", isActiveTrack);
      player.classList.toggle("is-playing", isPlaying);
      control.textContent = action === "pause" ? "Ⅱ" : (action === "restart" ? "↻" : "▶");
      control.dataset.action = action;
      control.setAttribute("aria-pressed", String(isPlaying));

      ["uk", "en"].forEach(function (language) {
        const label = musicLabels[language][action] + track;
        control.setAttribute("data-" + language + "-aria-label", label);
        screenshot.setAttribute("data-" + language + "-aria-label", label);
      });

      const label = musicLabels[document.documentElement.lang][action] + track;
      control.setAttribute("aria-label", label);
      control.title = label;
      screenshot.setAttribute("aria-label", label);
      screenshot.setAttribute("aria-pressed", String(isPlaying));
    });
  }

  function playScreenshotMusic(screenshot) {
    const track = screenshot.dataset.track;

    if (track === activeTrack) {
      if (catMusic.paused) {
        if (catMusic.ended) {
          catMusic.currentTime = 0;
        }
        catMusic.play().catch(function (error) {
          console.error("Unable to play screenshot music.", error);
          updateMusicControls();
        });
      } else {
        catMusic.pause();
      }
      return;
    }

    activeTrack = track;
    catMusic.src = "music/music" + track + ".mp3";
    updateMusicControls();
    catMusic.play().catch(function (error) {
      console.error("Unable to play screenshot music.", error);
      updateMusicControls();
    });
  }

  musicScreenshots.forEach(function (screenshot) {
    const player = document.createElement("div");
    player.className = "music-player";
    screenshot.parentNode.insertBefore(player, screenshot);
    player.appendChild(screenshot);

    const waveform = document.createElement("div");
    waveform.className = "music-wave";
    waveform.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 18; index += 1) {
      const bar = document.createElement("span");
      bar.style.setProperty("--bar-height", (25 + ((index * 37) % 76)) + "%");
      bar.style.setProperty("--bar-delay", (index * -0.07) + "s");
      waveform.appendChild(bar);
    }
    player.appendChild(waveform);

    const progressSlider = document.createElement("input");
    progressSlider.className = "music-progress";
    progressSlider.type = "range";
    progressSlider.min = "0";
    progressSlider.max = "0";
    progressSlider.step = "0.01";
    progressSlider.value = "0";
    progressSlider.addEventListener("input", function (event) {
      event.stopPropagation();
      catMusic.currentTime = parseFloat(progressSlider.value);
      updateProgressControls();
    });
    progressSlider.addEventListener("click", function (event) {
      event.stopPropagation();
    });
    player.appendChild(progressSlider);

    const control = document.createElement("button");
    control.className = "music-control";
    control.type = "button";
    control.addEventListener("click", function (event) {
      event.stopPropagation();
      playScreenshotMusic(screenshot);
    });
    player.appendChild(control);

    const volumeBox = document.createElement("div");
    volumeBox.className = "music-volume";
    volumeBox.addEventListener("click", function (event) {
      event.stopPropagation();
    });

    const muteButton = document.createElement("button");
    muteButton.className = "music-mute";
    muteButton.type = "button";
    muteButton.addEventListener("click", function (event) {
      event.stopPropagation();
      if (catMusic.muted || catMusic.volume === 0) {
        catMusic.muted = false;
        catMusic.volume = lastNonZeroVolume > 0 ? lastNonZeroVolume : 0.7;
      } else {
        if (catMusic.volume > 0) {
          lastNonZeroVolume = catMusic.volume;
        }
        catMusic.muted = true;
      }
      localStorage.setItem(volumeStorageKey, String(catMusic.muted ? 0 : catMusic.volume));
      updateVolumeControls();
    });

    const volumeSlider = document.createElement("input");
    volumeSlider.className = "music-volume-slider";
    volumeSlider.type = "range";
    volumeSlider.min = "0";
    volumeSlider.max = "1";
    volumeSlider.step = "0.01";
    volumeSlider.addEventListener("input", function (event) {
      event.stopPropagation();
      const nextVolume = parseFloat(volumeSlider.value);
      catMusic.volume = nextVolume;
      catMusic.muted = nextVolume === 0;
      if (nextVolume > 0) {
        lastNonZeroVolume = nextVolume;
      }
      localStorage.setItem(volumeStorageKey, String(nextVolume));
      updateVolumeControls();
    });

    volumeBox.appendChild(muteButton);
    volumeBox.appendChild(volumeSlider);
    player.appendChild(volumeBox);

    screenshot.addEventListener("click", function () {
      playScreenshotMusic(screenshot);
    });

    screenshot.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        playScreenshotMusic(screenshot);
      }
    });
  });

  ["play", "pause", "ended", "error"].forEach(function (eventName) {
    catMusic.addEventListener(eventName, updateMusicControls);
  });
  catMusic.addEventListener("volumechange", updateVolumeControls);
  ["timeupdate", "loadedmetadata", "durationchange"].forEach(function (eventName) {
    catMusic.addEventListener(eventName, updateProgressControls);
  });
  updateMusicControls();
  updateProgressControls();
  updateVolumeControls();
}

const charactersSlider = document.querySelector(".characters-slider");

if (charactersSlider) {
  const track = charactersSlider.querySelector(".slider-track");
  const slides = charactersSlider.querySelectorAll(".character-slide");
  const prevButton = charactersSlider.querySelector(".slider-prev");
  const nextButton = charactersSlider.querySelector(".slider-next");
  const dotsContainer = document.querySelector(".slider-dots");
  const counter = document.querySelector(".slider-counter");
  let currentIndex = 0;
  let touchStartX = null;

  const dots = Array.from(slides).map(function (slide, index) {
    const dot = document.createElement("button");
    const ukLabel = "Персонаж " + (index + 1);
    const enLabel = "Character " + (index + 1);
    dot.className = "slider-dot";
    dot.type = "button";
    dot.setAttribute("role", "tab");
    dot.setAttribute("data-uk-aria-label", ukLabel);
    dot.setAttribute("data-en-aria-label", enLabel);
    dot.setAttribute("aria-label", document.documentElement.lang === "en" ? enLabel : ukLabel);
    dot.addEventListener("click", function () {
      goToSlide(index);
    });
    if (dotsContainer) {
      dotsContainer.appendChild(dot);
    }
    return dot;
  });

  function goToSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = "translateX(-" + (currentIndex * 100) + "%)";

    dots.forEach(function (dot, dotIndex) {
      const isActive = dotIndex === currentIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
    });

    if (counter) {
      counter.textContent = (currentIndex + 1) + " / " + slides.length;
    }
  }

  if (prevButton) {
    prevButton.addEventListener("click", function () {
      goToSlide(currentIndex - 1);
    });
  }

  if (nextButton) {
    nextButton.addEventListener("click", function () {
      goToSlide(currentIndex + 1);
    });
  }

  charactersSlider.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    }
  });

  charactersSlider.addEventListener("pointerdown", function (event) {
    touchStartX = event.clientX;
  });

  charactersSlider.addEventListener("pointerup", function (event) {
    if (touchStartX === null) {
      return;
    }
    const deltaX = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(deltaX) > 40) {
      goToSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
    }
  });

  goToSlide(0);
}
