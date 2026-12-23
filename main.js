(() => {
  const root = document.documentElement;
  const themeToggle = document.querySelector('.theme-toggle');
  const hero = document.querySelector('.hero');
  const typewriter = document.querySelector('.typewriter');
  const typewriterText = document.querySelector('.typewriter-text');
  const previewToggle = document.querySelector('[data-preview-toggle]');
  const resumePreview = document.querySelector('#resume-preview');
  const previewFrame = resumePreview?.querySelector('iframe');
  const previewExit = document.querySelector('[data-preview-exit]');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const phrases = [
    'Moving models from notebook to cloud',
    'Chasing optimization',
    'Building reliable systems'
  ];
  const storageKey = 'aryan-portfolio-theme';
  const sections = [...document.querySelectorAll('main > section[id]')];
  const navLinks = [...document.querySelectorAll('.site-nav a')];
  let phraseIndex = 0;
  let timer;

  const setTheme = (theme, persist = false) => {
    root.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (persist) {
      try { localStorage.setItem(storageKey, theme); } catch (error) { /* storage may be unavailable */ }
    }
  };

  if (themeToggle) {
    if (root.dataset.theme === 'dark') {
      themeToggle.setAttribute('aria-pressed', 'true');
      themeToggle.setAttribute('aria-label', 'Switch to light mode');
    }
    themeToggle.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
  }

  const abisisCarousel = document.querySelector('[data-abisis-carousel]');
  if (abisisCarousel) {
    const carouselSlides = [...abisisCarousel.querySelectorAll('[data-carousel-slide]')];
    const carouselDots = [...abisisCarousel.querySelectorAll('[data-carousel-to]')];
    const previousSlide = abisisCarousel.querySelector('[data-carousel-prev]');
    const nextSlide = abisisCarousel.querySelector('[data-carousel-next]');
    const imageLightbox = document.querySelector('[data-image-lightbox]');
    const lightboxImage = imageLightbox?.querySelector('[data-image-lightbox-content]');
    const lightboxClose = imageLightbox?.querySelector('[data-image-lightbox-close]');
    let activeSlide = 0;
    let carouselTimer;
    let carouselPaused = false;
    let lastImageTrigger;

    const showCarouselSlide = (index) => {
      activeSlide = (index + carouselSlides.length) % carouselSlides.length;
      carouselSlides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === activeSlide;
        slide.classList.toggle('is-active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));
        slide.tabIndex = isActive ? 0 : -1;
      });
      carouselDots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === activeSlide;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-current', String(isActive));
      });
    };

    const stopCarousel = () => window.clearInterval(carouselTimer);
    const startCarousel = () => {
      stopCarousel();
      if (carouselPaused || motionQuery.matches || carouselSlides.length < 2) return;
      carouselTimer = window.setInterval(() => showCarouselSlide(activeSlide + 1), 6000);
    };

    previousSlide?.addEventListener('click', () => {
      showCarouselSlide(activeSlide - 1);
      startCarousel();
    });
    nextSlide?.addEventListener('click', () => {
      showCarouselSlide(activeSlide + 1);
      startCarousel();
    });
    carouselDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        showCarouselSlide(Number(dot.dataset.carouselTo));
        startCarousel();
      });
    });

    const openImagePreview = (trigger) => {
      const previewImage = trigger.querySelector('img');
      if (!imageLightbox || !lightboxImage || !previewImage) return;
      lastImageTrigger = trigger;
      lightboxImage.src = previewImage.currentSrc || previewImage.src;
      lightboxImage.alt = trigger.getAttribute('aria-label')?.replace('Open larger preview: ', '') || '';
      carouselPaused = true;
      stopCarousel();
      imageLightbox.showModal();
      lightboxClose?.focus();
    };
    carouselSlides.forEach((slide) => {
      slide.addEventListener('click', () => openImagePreview(slide));
    });
    document.querySelectorAll('[data-image-preview-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => openImagePreview(trigger));
    });
    lightboxClose?.addEventListener('click', () => imageLightbox?.close());
    imageLightbox?.addEventListener('click', (event) => {
      if (event.target === imageLightbox) imageLightbox.close();
    });
    imageLightbox?.addEventListener('close', () => {
      carouselPaused = false;
      startCarousel();
      lastImageTrigger?.focus();
    });

    abisisCarousel.addEventListener('mouseenter', () => {
      carouselPaused = true;
      stopCarousel();
    });
    abisisCarousel.addEventListener('mouseleave', () => {
      carouselPaused = false;
      startCarousel();
    });
    abisisCarousel.addEventListener('focusin', () => {
      carouselPaused = true;
      stopCarousel();
    });
    abisisCarousel.addEventListener('focusout', (event) => {
      if (abisisCarousel.contains(event.relatedTarget)) return;
      carouselPaused = false;
      startCarousel();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopCarousel();
      else startCarousel();
    });
    motionQuery.addEventListener?.('change', startCarousel);
    startCarousel();
  }

  if (previewToggle && resumePreview) {
    const closePreview = () => {
      resumePreview.close();
      previewToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      previewToggle.focus();
    };

    previewToggle.addEventListener('click', () => {
      if (previewFrame && !previewFrame.getAttribute('src')) {
        previewFrame.setAttribute('src', resumePreview.dataset.src);
      }
      resumePreview.showModal();
      previewToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    });

    previewExit?.addEventListener('click', closePreview);

    resumePreview.addEventListener('close', () => {
      previewToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });

    resumePreview.addEventListener('click', (e) => {
      if (e.target === resumePreview) closePreview();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && resumePreview.open) {
        closePreview();
      }
    });
  }

  const updateActiveSection = (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  };

  const sectionObserver = new IntersectionObserver(updateActiveSection, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
  sections.forEach((section) => sectionObserver.observe(section));

  const startTypewriter = () => {
    window.clearTimeout(timer);
    if (!typewriter || !typewriterText) return;
    typewriter.classList.toggle('crossfade', motionQuery.matches);
    phraseIndex = 0;
    typewriterText.textContent = '';

    if (motionQuery.matches) {
      const showPhrase = () => {
        typewriterText.textContent = phrases[phraseIndex];
        phraseIndex = (phraseIndex + 1) % phrases.length;
        timer = window.setTimeout(showPhrase, 2800);
      };
      showPhrase();
      return;
    }

    let characterIndex = 0;
    let deleting = false;
    const tick = () => {
      const phrase = phrases[phraseIndex];
      characterIndex += deleting ? -1 : 1;
      typewriterText.textContent = phrase.slice(0, characterIndex);
      if (!deleting && characterIndex === phrase.length) {
        deleting = true;
        timer = window.setTimeout(tick, 1400);
      } else if (deleting && characterIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        timer = window.setTimeout(tick, 260);
      } else {
        timer = window.setTimeout(tick, deleting ? 28 : 45);
      }
    };
    timer = window.setTimeout(tick, 260);
  };

  if (hero) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startTypewriter();
        } else {
          window.clearTimeout(timer);
        }
      });
    });
    heroObserver.observe(hero);
  } else {
    startTypewriter();
  }

  if (motionQuery.addEventListener) motionQuery.addEventListener('change', startTypewriter);

  const footer = document.querySelector('footer');
  if (footer) {
    footer.textContent = `© ${new Date().getFullYear()} Aryan Prajapati. Built and maintained with care.`;
  }
})();
