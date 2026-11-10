const themeButton = document.querySelector(".theme-toggle");
const themeIcon = themeButton.querySelector("img");

function updateThemeButton() {
  const isLightTheme = document.body.classList.contains("light-theme");
  const language = document.documentElement.lang;
  const label = language === "en"
    ? (isLightTheme ? "Switch to dark theme" : "Switch to light theme")
    : (isLightTheme ? "Увімкнути темну тему" : "Увімкнути світлу тему");

  themeIcon.src = isLightTheme ? "icons/moon.png" : "icons/sun.png";
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
}

if (localStorage.getItem("mirage-theme") === "light") {
  document.body.classList.add("light-theme");
}
updateThemeButton();

themeButton.addEventListener("click", function () {
  document.body.classList.toggle("light-theme");

  if (document.body.classList.contains("light-theme")) {
    localStorage.setItem("mirage-theme", "light");
  } else {
    localStorage.setItem("mirage-theme", "dark");
  }

  updateThemeButton();
});

const itemsToReveal = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(function (items) {
  items.forEach(function (item) {
    if (item.isIntersecting) {
      item.target.classList.add("is-visible");
      revealObserver.unobserve(item.target);
    }
  });
});

itemsToReveal.forEach(function (item) {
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

  function playScreenshotMusic(screenshot) {
    const track = screenshot.dataset.track;

    if (track === activeTrack) {
      if (catMusic.paused) {
        catMusic.play().catch(function () {});
      } else {
        catMusic.pause();
      }
      return;
    }

    activeTrack = track;
    catMusic.src = "music/music" + track + ".mp3";
    catMusic.play().catch(function () {});
  }

  musicScreenshots.forEach(function (screenshot) {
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
}
