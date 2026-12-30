(function () {
  "use strict";

  const THEME_STORAGE_KEY = "portfolio-theme";
  const rootElement = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeToggleLabel = document.getElementById("theme-toggle-label");
  const menuToggleBtn = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("menu-navegacao");
  const navLinks = document.querySelectorAll(".nav-link");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const productionCards = document.querySelectorAll("#lista-producao .card");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  const currentYearEl = document.getElementById("current-year");

  /* --------------------------------------------------------------------------
     1. Alternância de Modo Claro / Escuro
     -------------------------------------------------------------------------- */
  function getPreferredTheme() {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        return savedTheme;
      }
    } catch (_) {
      // Fallback caso o armazenamento local esteja indisponível
    }

    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }

    return "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    rootElement.setAttribute("data-theme", theme);

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Alternar para modo claro" : "Alternar para modo escuro"
      );
    }

    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? "Claro" : "Escuro";
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {
      // Ignora erro em modos restritos de navegador
    }
  }

  applyTheme(getPreferredTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      const currentTheme = rootElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      saveTheme(nextTheme);
    });
  }

  /* --------------------------------------------------------------------------
     2. Menu Responsivo (Mobile)
     -------------------------------------------------------------------------- */
  function closeMobileMenu() {
    if (!siteNav || !menuToggleBtn) return;
    siteNav.classList.remove("is-open");
    menuToggleBtn.setAttribute("aria-expanded", "false");
    menuToggleBtn.setAttribute("aria-label", "Abrir menu de navegação");
  }

  if (menuToggleBtn && siteNav) {
    menuToggleBtn.addEventListener("click", function () {
      const isOpen = siteNav.classList.toggle("is-open");
      menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
      menuToggleBtn.setAttribute(
        "aria-label",
        isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
      );
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Filtro de Publicações e Projetos
     -------------------------------------------------------------------------- */
  if (filterButtons.length > 0 && productionCards.length > 0) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const selectedFilter = button.getAttribute("data-filter");

        filterButtons.forEach(function (btn) {
          const isSelected = btn === button;
          btn.classList.toggle("is-active", isSelected);
          btn.setAttribute("aria-selected", String(isSelected));
        });

        productionCards.forEach(function (card) {
          const category = card.getAttribute("data-category");
          const shouldShow = selectedFilter === "todos" || category === selectedFilter;
          card.classList.toggle("is-hidden", !shouldShow);
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. Destaque da Seção Ativa na Navegação
     -------------------------------------------------------------------------- */
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length > 0 && navLinks.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach(function (link) {
            const matches = link.getAttribute("href") === "#" + id;
            link.classList.toggle("is-active", matches);
          });
        });
      },
      {
        rootMargin: "-30% 0px -60% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* --------------------------------------------------------------------------
     5. Copiar E-mail Profissional
     -------------------------------------------------------------------------- */
  if (copyEmailBtn && copyFeedback) {
    copyEmailBtn.addEventListener("click", function () {
      const email = copyEmailBtn.getAttribute("data-email");
      if (!email) return;

      const showMessage = function (message) {
        copyFeedback.textContent = message;
        window.setTimeout(function () {
          copyFeedback.textContent = "";
        }, 3000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            showMessage("E-mail copiado para a área de transferência.");
          })
          .catch(function () {
            showMessage("Use o link direto: " + email);
          });
      } else {
        showMessage("Use o link direto: " + email);
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. Ano Atual no Rodapé
     -------------------------------------------------------------------------- */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }
})();
