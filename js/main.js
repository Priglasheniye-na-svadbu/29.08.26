(function () {
  "use strict";

  // ---------- ВСПОМОГАТЕЛЬНЫЕ УТИЛИТЫ ----------
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

  // ---------- 1. ПЛЕЙСХОЛДЕРЫ ДЛЯ ИЗОБРАЖЕНИЙ ----------
  function initImagePlaceholders() {
    const placeholders = $$("[data-placeholder]");
    placeholders.forEach((el) => {
      if (!el.style.backgroundImage) {
        Object.assign(el.style, {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#9a9686",
          fontSize: "14px",
          fontFamily: "'Cormorant Garamond', serif",
        });
        el.textContent = el.dataset.placeholder;
      }
      el.style.cursor = "pointer";
      el.addEventListener("click", () => {
        const url = prompt("Вставьте ссылку на фото (URL):");
        if (url) {
          el.style.backgroundImage = `url('${url}')`;
          el.textContent = "";
        }
      });
    });
  }

  // ---------- 2. ССЫЛКА НА КАРТУ ----------
  function initMapLink() {
    const mapLink = $("#mapLink");
    if (!mapLink) return;
    mapLink.addEventListener("click", (e) => {
      if (mapLink.dataset.set === "1") return;
      e.preventDefault();
      const addr = prompt("Введите адрес (Яндекс.Карты):", "");
      if (addr) {
        mapLink.href =
          "https://yandex.ru/maps/?text=" + encodeURIComponent(addr);
        mapLink.dataset.set = "1";
        mapLink.target = "_blank";
      }
    });
  }

  // ---------- 3. КАЛЕНДАРЬ И ДАТА ----------
  function initCalendar() {
    const WEDDING_YEAR = 2026;
    const WEDDING_MONTH = 7;
    const WEDDING_DAY = 29;

    const monthNames = [
      "ЯНВАРЬ",
      "ФЕВРАЛЬ",
      "МАРТ",
      "АПРЕЛЬ",
      "МАЙ",
      "ИЮНЬ",
      "ИЮЛЬ",
      "АВГУСТ",
      "СЕНТЯБРЬ",
      "ОКТЯБРЬ",
      "НОЯБРЬ",
      "ДЕКАБРЬ",
    ];

    // Заголовок календаря
    const monthEl = $(".cal-head .month");
    const yearEl = $(".cal-head .year");
    if (monthEl) monthEl.textContent = monthNames[WEDDING_MONTH];
    if (yearEl) yearEl.textContent = WEDDING_YEAR;

    // Hero-data
    const heroDate = $(".hero-date");
    if (heroDate) {
      const day = String(WEDDING_DAY).padStart(2, "0");
      const month = String(WEDDING_MONTH + 1).padStart(2, "0");
      const year = String(WEDDING_YEAR).slice(-2);
      heroDate.textContent = `${day} | ${month} | ${year}`;
    }

    // Сетка календаря
    const grid = $("#calGrid");
    if (!grid) return;

    // Дни недели
    const weekDays = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];
    weekDays.forEach((d) => {
      const el = document.createElement("div");
      el.className = "dow";
      el.textContent = d;
      grid.appendChild(el);
    });

    const firstDay = new Date(WEDDING_YEAR, WEDDING_MONTH, 1);
    let startOffset = firstDay.getDay() - 1;
    if (startOffset < 0) startOffset = 6;
    const daysInMonth = new Date(WEDDING_YEAR, WEDDING_MONTH + 1, 0).getDate();

    // Пустые ячейки
    for (let i = 0; i < startOffset; i++) {
      const el = document.createElement("div");
      el.className = "day empty";
      grid.appendChild(el);
    }

    // Дни месяца
    for (let d = 1; d <= daysInMonth; d++) {
      const el = document.createElement("div");
      el.className = "day" + (d === WEDDING_DAY ? " highlight" : "");
      el.textContent = d;
      grid.appendChild(el);
    }
  }

  // ---------- 4. ОБРАТНЫЙ ОТСЧЁТ ----------
  function initCountdown() {
    const WEDDING_YEAR = 2026;
    const WEDDING_MONTH = 7;
    const WEDDING_DAY = 29;

    const target = new Date(
      WEDDING_YEAR,
      WEDDING_MONTH,
      WEDDING_DAY,
      16,
      0,
      0,
    ).getTime();
    const cdDays = $("#cdDays");
    const cdHours = $("#cdHours");
    const cdMin = $("#cdMin");
    const cdSec = $("#cdSec");

    function update() {
      let diff = target - Date.now();
      if (diff < 0) diff = 0;
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      if (cdDays) cdDays.textContent = String(days).padStart(2, "0");
      if (cdHours) cdHours.textContent = String(hours).padStart(2, "0");
      if (cdMin) cdMin.textContent = String(minutes).padStart(2, "0");
      if (cdSec) cdSec.textContent = String(seconds).padStart(2, "0");
    }

    update();
    setInterval(update, 1000);
  }

  // ---------- 5. МУЗЫКАЛЬНЫЙ ПЛЕЕР ----------
  function initMusicPlayer() {
    const bgm = $("#bgm");
    const toggle = $("#musicToggle");
    const panel = $("#musicPanel");
    bgm.volume = 0.05;
    if (!bgm || !toggle || !panel) return;

    const trackBtns = $$(".track-btn", panel);
    let playing = false;
    let currentSrc = "";

    // Переключение панели
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      panel.classList.toggle("open");
    });

    document.addEventListener("click", () => {
      panel.classList.remove("open");
    });
    panel.addEventListener("click", (e) => e.stopPropagation());

    // Обработка выбора трека
    trackBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.dataset.src;
        if (!src) return;
        // Снимаем активность со всех кнопок
        trackBtns.forEach((b) => b.classList.remove("playing"));
        btn.classList.add("playing");

        if (currentSrc !== src) {
          currentSrc = src;
          bgm.src = src;
          bgm.load();
        }
        bgm
          .play()
          .then(() => {
            playing = true;
            toggle.classList.remove("muted");
          })
          .catch(() => {});
        panel.classList.remove("open");
      });
    });

    // Mute/Unmute по двойному клику на иконку
    toggle.addEventListener("click", () => {
      if (playing) {
        bgm.pause();
        toggle.classList.add("muted");
        playing = false;
      } else if (bgm.src) {
        bgm.play().catch(() => {});
        toggle.classList.remove("muted");
        playing = true;
      }
    });

    // Автозапуск (с учётом блокировки браузером)
    function tryAutoplay() {
      if (playing) return;
      const firstBtn = trackBtns[0];
      if (!firstBtn) return;
      const src = firstBtn.dataset.src;
      if (!src) return;

      firstBtn.classList.add("playing");
      currentSrc = src;
      bgm.src = src;
      bgm.load();
      bgm
        .play()
        .then(() => {
          playing = true;
          toggle.classList.remove("muted");
        })
        .catch(() => {});
      // Убираем слушатели после первого взаимодействия
      ["click", "touchstart", "keydown"].forEach((event) => {
        document.removeEventListener(event, tryAutoplay);
      });
    }

    // Первая попытка автозапуска
    const firstTrack = trackBtns[0];
    if (firstTrack && firstTrack.dataset.src) {
      bgm.src = firstTrack.dataset.src;
      currentSrc = bgm.src;
      firstTrack.classList.add("playing");
      bgm
        .play()
        .then(() => {
          playing = true;
          toggle.classList.remove("muted");
        })
        .catch(() => {
          // Автоплей заблокирован до взаимодействия
          ["click", "touchstart", "keydown"].forEach((event) => {
            document.addEventListener(event, tryAutoplay);
          });
        });
    }
  }

  // ---------- 6. АНИМАЦИЯ ПРИ СКРОЛЛЕ ----------
  function initScrollFade() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.12 },
    );
    $$(".fade-in").forEach((el) => observer.observe(el));
  }

  // ---------- ЗАПУСК ВСЕХ МОДУЛЕЙ ----------
  initImagePlaceholders();
  initMapLink();
  initCalendar();
  initCountdown();
  initMusicPlayer();
  initScrollFade();
})();
