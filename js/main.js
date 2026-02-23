/**
 * Carolina Parente - Landing
 * Fade-in, GLightbox galería, navegación, optimizado para carga rápida
 */

(function () {
  'use strict';

  const FADE_DELAY = 100;
  const FADE_THRESHOLD = 0.12;

  /**
   * Fade-in inicial del hero y preparación de elementos
   */
  function initFadeIn() {
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) heroContent.classList.add('visible');
    observeElements();
  }

  /**
   * Intersection Observer para revelar elementos al hacer scroll
   */
  function observeElements() {
    const els = document.querySelectorAll('.fade-in-el:not(.hero-content)');
    if (!els.length) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: FADE_THRESHOLD }
    );

    els.forEach(function (el, i) {
      el.style.transitionDelay = FADE_DELAY * Math.min(i % 4, 2) + 'ms';
      observer.observe(el);
    });
  }

  /**
   * Navegación: clase al hacer scroll y menú móvil
   */
  function initNav() {
    const nav = document.querySelector('.nav');
    const navMenu = document.querySelector('.nav-menu');
    const navToggle = document.querySelector('.nav-toggle');
    const hero = document.getElementById('hero');
    if (!nav) return;

    let lastScrollY = window.scrollY;
    let ticking = false;

    function updateNavOnScroll() {
      const currentY = window.scrollY;
      const heroLimit = hero ? Math.max(hero.offsetHeight - nav.offsetHeight, 0) : 0;
      const pastHero = currentY > heroLimit;
      const scrollingDown = currentY > lastScrollY + 3;
      const scrollingUp = currentY < lastScrollY - 3;

      nav.classList.toggle('scrolled', currentY > 80);

      if (!pastHero) {
        nav.classList.remove('nav-hidden');
      } else if (scrollingDown) {
        nav.classList.add('nav-hidden');
      } else if (scrollingUp) {
        nav.classList.remove('nav-hidden');
      }

      lastScrollY = currentY;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateNavOnScroll);
        ticking = true;
      }
    }, { passive: true });

    updateNavOnScroll();

    if (navToggle && navMenu) {
      navToggle.addEventListener('click', function () {
        const open = navMenu.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', open);
        nav.classList.toggle('menu-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
      });

      navMenu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          navMenu.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
          nav.classList.remove('menu-open');
          document.body.style.overflow = '';
        });
      });
    }
  }

  /**
   * Inicializar GLightbox para la galería (elementos con type: 'image' explícito para que las imágenes se muestren)
   * @see https://biati-digital.github.io/glightbox/
   */
  function initGlightbox() {
    if (typeof GLightbox === 'undefined') return;
    var links = document.querySelectorAll('.glightbox[data-gallery="galeria-eventos"]');
    if (links.length) {
      var elements = Array.from(links).map(function (link) {
        return {
          href: link.href,
          type: 'image',
          title: link.getAttribute('data-title') || ''
        };
      });
      var lightbox = GLightbox({
        elements: elements,
        touchNavigation: true,
        loop: true,
        closeButton: true,
        closeOnOutsideClick: true,
        keyboardNavigation: true,
        openEffect: 'zoom',
        closeEffect: 'fade',
        slideEffect: 'slide',
        zoomable: true,
        draggable: true
      });
      links.forEach(function (link, index) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          lightbox.openAt(index);
        });
      });
    }

    if (document.querySelector('.glightbox-video')) {
      GLightbox({
        selector: '.glightbox-video',
        touchNavigation: true,
        loop: false,
        closeButton: true,
        closeOnOutsideClick: true,
        keyboardNavigation: true,
        draggable: true,
        openEffect: 'fade',
        closeEffect: 'fade'
      });
    }
  }

  /**
   * FAQ: accordion collapsible (solo uno abierto a la vez)
   */
  function initFaq() {
    const items = document.querySelectorAll('[data-faq]');
    if (!items.length) return;

    const initiallyOpen = document.querySelector('[data-faq][data-open]') || items[0];
    if (initiallyOpen) {
      initiallyOpen.setAttribute('data-open', '');
      const initialButton = initiallyOpen.querySelector('.faq-question');
      if (initialButton) initialButton.setAttribute('aria-expanded', 'true');
    }

    items.forEach(function (item) {
      var btn = item.querySelector('.faq-question');
      var answer = item.querySelector('.faq-answer');
      if (!btn || !answer) return;
      if (item !== initiallyOpen) {
        item.removeAttribute('data-open');
        btn.setAttribute('aria-expanded', 'false');
      }
      btn.addEventListener('click', function () {
        var isOpen = item.hasAttribute('data-open');
        items.forEach(function (other) {
          other.removeAttribute('data-open');
          var ob = other.querySelector('.faq-question');
          if (ob) ob.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.setAttribute('data-open', '');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /**
   * Reseñas: carrusel con tarjetas apiladas
   */
  function initReviewsCarousel() {
    const root = document.querySelector('[data-reviews-carousel]');
    if (!root) return;

    const slides = Array.from(root.querySelectorAll('[data-review-slide]'));
    const prevBtn = root.querySelector('[data-reviews-prev]');
    const nextBtn = root.querySelector('[data-reviews-next]');
    if (!slides.length) return;

    let current = 0;
    const count = slides.length;
    const AUTO_ADVANCE_MS = 3000;
    let autoAdvanceId = null;

    function applyState() {
      slides.forEach(function (slide, i) {
        slide.classList.remove('is-active', 'is-next', 'is-next-2');
        slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
      });

      slides[current].classList.add('is-active');

      if (count > 1) {
        slides[(current + 1) % count].classList.add('is-next');
      }

      if (count > 2) {
        slides[(current + 2) % count].classList.add('is-next-2');
      }
    }

    function go(step) {
      current = (current + step + count) % count;
      applyState();
    }

    function startAutoAdvance() {
      if (autoAdvanceId) return;
      autoAdvanceId = window.setInterval(function () {
        go(1);
      }, AUTO_ADVANCE_MS);
    }

    function stopAutoAdvance() {
      if (!autoAdvanceId) return;
      window.clearInterval(autoAdvanceId);
      autoAdvanceId = null;
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        go(-1);
        stopAutoAdvance();
        startAutoAdvance();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        go(1);
        stopAutoAdvance();
        startAutoAdvance();
      });
    }

    root.addEventListener('mouseenter', stopAutoAdvance);
    root.addEventListener('mouseleave', startAutoAdvance);

    applyState();
    startAutoAdvance();
  }

  /**
   * WhatsApp flotante: en mobile aparece al llegar a la sección "Sobre mí"
   */
  function initMobileWaFloat() {
    const waFloat = document.querySelector('.wa-float');
    const aboutSection = document.getElementById('sobre-mi');
    const mobileQuery = window.matchMedia('(max-width: 768px)');
    if (!waFloat || !aboutSection) return;

    function updateWaVisibility() {
      if (!mobileQuery.matches) {
        waFloat.classList.remove('is-visible-mobile');
        waFloat.style.opacity = '';
        waFloat.style.transform = '';
        waFloat.style.pointerEvents = '';
        return;
      }

      const triggerY = Math.max(aboutSection.offsetTop - 40, 0);
      const isVisible = window.scrollY >= triggerY;
      waFloat.classList.toggle('is-visible-mobile', isVisible);
    }

    window.addEventListener('scroll', updateWaVisibility, { passive: true });
    window.addEventListener('resize', updateWaVisibility);
    updateWaVisibility();
  }

  /**
   * Año en footer
   */
  function setFooterYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function init() {
    initFadeIn();
    initNav();
    initGlightbox();
    initFaq();
    initReviewsCarousel();
    initMobileWaFloat();
    setFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
