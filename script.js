(function () {
  "use strict";

  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const menuBtn = document.getElementById("menu-btn");
  const themeToggle = document.getElementById("theme-toggle");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  /* ---- Tahun footer ---- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---- Tema (persist di localStorage) ---- */
  const THEME_KEY = "portfolio-theme";
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", initialTheme);

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  });

  /* ---- Header shadow saat scroll ---- */
  const onScrollHeader = () => {
    header.classList.toggle("scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---- Menu mobile ---- */
  const closeMenu = () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Buka menu");
  };
  menuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  });
  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
  window.matchMedia("(min-width: 681px)").addEventListener("change", (e) => {
    if (e.matches) closeMenu();
  });

  /* ---- Reveal on scroll ---- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---- Highlight nav aktif ---- */
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) =>
            link.classList.toggle("active", link.getAttribute("href") === id)
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ---- Form kontak ---- */
  const form = document.getElementById("contact-form");
  if (form) {
    const MESSAGE_MAX = 1000;
    const fields = {
      name: {
        el: form.querySelector("#cf-name"),
        error: form.querySelector("#cf-name-error"),
      },
      email: {
        el: form.querySelector("#cf-email"),
        error: form.querySelector("#cf-email-error"),
      },
      topic: {
        el: form.querySelector("#cf-topic"),
        error: form.querySelector("#cf-topic-error"),
      },
      message: {
        el: form.querySelector("#cf-message"),
        error: form.querySelector("#cf-message-error"),
      },
    };
    const statusEl = form.querySelector("#cf-status");
    const submitBtn = form.querySelector("#cf-submit");
    const btnLabel = submitBtn.querySelector(".btn-label");
    const counter = form.querySelector("#cf-count");
    const honeypot = form.querySelector("#cf-company");

    const validators = {
      name: (v) => v.trim().length >= 2 || "Nama minimal 2 karakter.",
      email: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ||
        "Masukkan alamat email yang valid.",
      topic: (v) => v.trim() !== "" || "Pilih jenis proyek terlebih dahulu.",
      message: (v) => v.trim().length >= 10 || "Pesan minimal 10 karakter.",
    };

    const validateField = (key) => {
      const { el, error } = fields[key];
      const result = validators[key](el.value);
      const message = result === true ? "" : result;
      error.textContent = message;
      if (message) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
      return !message;
    };

    Object.keys(fields).forEach((key) => {
      const el = fields[key].el;
      el.addEventListener("blur", () => validateField(key));
      el.addEventListener("input", () => {
        if (el.getAttribute("aria-invalid") === "true") validateField(key);
      });
    });

    const updateCounter = () => {
      counter.textContent = `${fields.message.el.value.length} / ${MESSAGE_MAX}`;
    };
    fields.message.el.addEventListener("input", updateCounter);

    const clearStatus = () => {
      statusEl.textContent = "";
      statusEl.className = "form-status";
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearStatus();

      if (honeypot.value !== "") return;

      const keys = Object.keys(fields);
      const results = keys.map(validateField);
      const firstInvalidIndex = results.indexOf(false);

      if (firstInvalidIndex !== -1) {
        fields[keys[firstInvalidIndex]].el.focus();
        statusEl.textContent = "Periksa kembali kolom yang ditandai.";
        statusEl.classList.add("error");
        return;
      }

      const data = {
        name: fields.name.el.value.trim(),
        email: fields.email.el.value.trim(),
        topic: fields.topic.el.value,
        message: fields.message.el.value.trim(),
      };

      const subject = `[Portofolio] ${data.topic} — ${data.name}`;
      const body =
        `Nama: ${data.name}\n` +
        `Email: ${data.email}\n` +
        `Jenis proyek: ${data.topic}\n\n` +
        data.message;
      const mailto =
        "mailto:email@kamu.com" +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      submitBtn.classList.add("sending");
      btnLabel.textContent = "Menyiapkan…";
      statusEl.textContent = "Membuka aplikasi email kamu…";
      statusEl.classList.add("success");

      window.setTimeout(() => {
        window.location.href = mailto;

        form.classList.add("sent");
        submitBtn.classList.remove("sending");
        btnLabel.textContent = "Terkirim ✓";
        statusEl.textContent =
          "Terima kasih! Pesan siap dikirim lewat aplikasi email kamu.";

        form.reset();
        updateCounter();
        Object.keys(fields).forEach((key) => {
          fields[key].el.removeAttribute("aria-invalid");
          fields[key].error.textContent = "";
        });

        window.setTimeout(() => {
          btnLabel.textContent = "Kirim Pesan";
          form.classList.remove("sent");
        }, 4000);
      }, 600);
    });
  }
})();
