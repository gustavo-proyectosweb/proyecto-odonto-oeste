/**
 * Odonto Oeste — Interactividad en JavaScript Vainilla
 * 1. Menú móvil accesible (hamburguesa)
 * 2. Resaltado de enlace activo en navegación según scroll
 * 3. Filtrado de especialidades odontológicas
 * 4. Botón flotante de WhatsApp con selector rápido de sede
 * 5. Validación del formulario de evaluación y enlace directo a WhatsApp
 * 6. Resiliencia ante fallos de carga de imágenes (Zero-Broken-Image)
 */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "5491100000000";

  /* ------------------------------------------------------------------------
     1. Menú móvil (Hamburguesa)
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link, .mobile-nav-cta");

  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
    );
    mobileNav.hidden = !isOpen;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isExpanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Navegación activa durante el desplazamiento
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === activeId);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Filtrado de servicios odontológicos
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const serviceCards = document.querySelectorAll(".service-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter") || "all";

      filterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-selected", String(isSelected));
      });

      serviceCards.forEach((card) => {
        const categories = (card.getAttribute("data-category") || "").split(" ");
        const shouldShow = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Botón flotante de WhatsApp con selector rápido de sede
     ------------------------------------------------------------------------ */
  const whatsappWidget = document.getElementById("whatsapp-widget");
  const whatsappFab = document.getElementById("whatsapp-fab");
  const whatsappPopover = document.getElementById("whatsapp-popover");
  const whatsappClose = document.getElementById("whatsapp-popover-close");

  function setPopoverOpen(isOpen) {
    if (!whatsappFab || !whatsappPopover) return;
    whatsappFab.setAttribute("aria-expanded", String(isOpen));
    whatsappPopover.hidden = !isOpen;
  }

  if (whatsappFab && whatsappPopover) {
    whatsappFab.addEventListener("click", () => {
      const isExpanded = whatsappFab.getAttribute("aria-expanded") === "true";
      setPopoverOpen(!isExpanded);
    });

    if (whatsappClose) {
      whatsappClose.addEventListener("click", () => {
        setPopoverOpen(false);
        whatsappFab.focus();
      });
    }

    document.addEventListener("click", (event) => {
      if (
        whatsappWidget &&
        !whatsappWidget.contains(event.target) &&
        !whatsappPopover.hidden
      ) {
        setPopoverOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !whatsappPopover.hidden) {
        setPopoverOpen(false);
        whatsappFab.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Formulario de evaluación con validación y handoff a WhatsApp
     ------------------------------------------------------------------------ */
  const appointmentForm = document.getElementById("appointment-form");
  const feedbackEl = document.getElementById("form-feedback");

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) {
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  if (appointmentForm && feedbackEl) {
    appointmentForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.getElementById("patient-name");
      const phoneInput = document.getElementById("patient-phone");
      const branchSelect = document.getElementById("patient-branch");
      const serviceSelect = document.getElementById("patient-service");

      const name = nameInput ? nameInput.value.trim() : "";
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const branch = branchSelect ? branchSelect.value.trim() : "";
      const service = serviceSelect ? serviceSelect.value.trim() : "";

      let isValid = true;

      if (name.length < 2) {
        setFieldError("patient-name", "error-name", "Ingresá tu nombre y apellido.");
        isValid = false;
      } else {
        setFieldError("patient-name", "error-name", "");
      }

      const digitsOnly = phone.replace(/\D/g, "");
      if (digitsOnly.length < 7) {
        setFieldError("patient-phone", "error-phone", "Ingresá un número de WhatsApp válido.");
        isValid = false;
      } else {
        setFieldError("patient-phone", "error-phone", "");
      }

      if (!branch) {
        setFieldError("patient-branch", "error-branch", "Seleccioná una sede.");
        isValid = false;
      } else {
        setFieldError("patient-branch", "error-branch", "");
      }

      if (!service) {
        setFieldError("patient-service", "error-service", "Seleccioná un tratamiento.");
        isValid = false;
      } else {
        setFieldError("patient-service", "error-service", "");
      }

      if (!isValid) {
        feedbackEl.hidden = true;
        return;
      }

      const message = [
        `Hola Odonto Oeste, soy ${name}.`,
        `Quisiera agendar una evaluación para ${service} en la Sede ${branch}.`,
        `Mi teléfono de contacto es ${phone}.`,
      ].join(" ");

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      feedbackEl.textContent = "";
      const textNode = document.createTextNode(
        `¡Listo, ${name}! Tu solicitud para Sede ${branch} (${service}) quedó preparada. `
      );
      const linkEl = document.createElement("a");
      linkEl.href = whatsappUrl;
      linkEl.target = "_blank";
      linkEl.rel = "noopener noreferrer";
      linkEl.textContent = "Abrir conversación en WhatsApp →";

      feedbackEl.appendChild(textNode);
      feedbackEl.appendChild(linkEl);
      feedbackEl.hidden = false;
    });
  }

  /* ------------------------------------------------------------------------
     6. Año dinámico y fallback seguro de imágenes
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      img.style.display = "none";
    });
  });
})();
