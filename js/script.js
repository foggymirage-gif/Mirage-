const themeButton = document.querySelector(".theme-toggle");

if (localStorage.getItem("mirage-theme") === "light") {
  document.body.classList.add("light-theme");
  themeButton.textContent = "☾";
}

themeButton.addEventListener("click", function () {
  document.body.classList.toggle("light-theme");

  if (document.body.classList.contains("light-theme")) {
    themeButton.textContent = "☾";
    localStorage.setItem("mirage-theme", "light");
  } else {
    themeButton.textContent = "☼";
    localStorage.setItem("mirage-theme", "dark");
  }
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
      <h2>Увага!!!</h2>
      <p>Сторінка містить спойлери до гри. Продовжити читання?</p>
      <div class="spoiler-actions">
        <button class="continue-reading" type="button">Продовжити</button>
        <button class="return-home" type="button">Повернутися</button>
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
