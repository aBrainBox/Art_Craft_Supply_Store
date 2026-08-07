document.addEventListener('DOMContentLoaded', () => {
  // Theme Toggle
  const themeToggles = document.querySelectorAll('.theme-toggle');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('artistry-theme');
  
  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('artistry-theme', theme);
    themeToggles.forEach(btn => {
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'ph ph-sun' : 'ph ph-moon';
      }
    });
  };

  if (savedTheme) {
    setTheme(savedTheme);
  } else if (prefersDark) {
    setTheme('dark');
  }

  themeToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
  });

  // RTL Toggle
  const rtlToggles = document.querySelectorAll('.rtl-toggle');
  const savedDir = localStorage.getItem('artistry-dir');
  
  const setDir = (dir) => {
    document.documentElement.setAttribute('dir', dir);
    localStorage.setItem('artistry-dir', dir);
  };

  if (savedDir) setDir(savedDir);

  rtlToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentDir = document.documentElement.getAttribute('dir');
      setDir(currentDir === 'rtl' ? 'ltr' : 'rtl');
    });
  });

  // Mobile Drawer
  const menuToggle = document.querySelector('.menu-toggle');
  const navDrawer = document.querySelector('.nav-drawer');
  const navOverlay = document.querySelector('.nav-overlay');
  const closeDrawer = document.querySelector('.close-drawer');

  const openMenu = () => {
    if(navDrawer && navOverlay) {
      navDrawer.classList.add('active');
      navOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeMenu = () => {
    if(navDrawer && navOverlay) {
      navDrawer.classList.remove('active');
      navOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  if(menuToggle) menuToggle.addEventListener('click', openMenu);
  if(closeDrawer) closeDrawer.addEventListener('click', closeMenu);
  if(navOverlay) navOverlay.addEventListener('click', closeMenu);

  // Navbar elevation on scroll
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const syncNavbar = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 12);
    };
    syncNavbar();
    window.addEventListener('scroll', syncNavbar, { passive: true });
  }

  // Scroll Reveal
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(
      '.section > .container > h2, ' +
      '.section > .container > .section-subtitle, ' +
      '.card, .split-media, .split-body, .stat, .countdown-item, .cta-banner'
    );

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    // Pass 1: mark everything that should reveal
    const revealing = Array.from(revealTargets).filter(el => {
      // Don't fight the hero's own entrance animation
      if (el.classList.contains('hero-anim-fade-up')) return false;
      if (el.closest('.hero-section, .page-header, .auth-page')) return false;
      return true;
    });
    revealing.forEach(el => el.classList.add('reveal'));

    // Pass 2: stagger siblings within the same grid so rows cascade in
    revealing.forEach(el => {
      const siblings = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
      const index = siblings.indexOf(el);
      if (index > 0) el.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 80}ms`);
      observer.observe(el);
    });
  }

  // Shop Filters — show only the products matching the chosen medium
  const filterButtons = document.querySelectorAll('.filter-btn');

  if (filterButtons.length) {
    const products = document.querySelectorAll('[data-category]');

    const applyFilter = (value) => {
      products.forEach(card => {
        card.hidden = !(value === 'all' || card.dataset.category === value);
      });
      filterButtons.forEach(btn => {
        const isActive = btn.dataset.filter === value;
        btn.classList.toggle('btn-primary', isActive);
        btn.classList.toggle('btn-secondary', !isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    };

    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });

    // Honour the shop.html?medium=painting links used across the rest of the site
    const medium = new URLSearchParams(window.location.search).get('medium');
    const known = Array.from(filterButtons, btn => btn.dataset.filter);
    applyFilter(known.includes(medium) ? medium : 'all');
  }

  // Add to Cart / Reserve Spot — swap into a confirmed state.
  // Mockup only: no cart or booking behind it, and any href still follows through.
  document.querySelectorAll('.add-to-cart, .reserve-spot').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-added')) return;
      btn.classList.add('is-added');
      const label = btn.dataset.confirmLabel || 'Added to Cart';
      btn.innerHTML = `<i class="ph-fill ph-check-circle"></i> ${label}`;
    });
  });

  // Count Up — any [data-count-to] ticks from 0 when it scrolls into view
  const counters = document.querySelectorAll('[data-count-to]');

  if (counters.length) {
    const format = (el, value) => {
      const decimals = Number(el.dataset.countDecimals || 0);
      return value.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    };

    const countUp = (el) => {
      const target = parseFloat(el.dataset.countTo);
      if (Number.isNaN(target)) return;

      // Reserve the final width first so the row doesn't reflow while counting
      el.textContent = format(el, target);
      el.style.minWidth = `${Math.ceil(el.getBoundingClientRect().width)}px`;
      if (reducedMotion) return;

      const duration = Number(el.dataset.countDuration || 1700);
      const delay = Number(el.dataset.countDelay || 0);
      const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

      el.textContent = format(el, 0);
      setTimeout(() => {
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          el.textContent = format(el, target * easeOutExpo(t));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, delay);
    };

    const startCounters = () => {
      if (!('IntersectionObserver' in window)) {
        counters.forEach(countUp);
        return;
      }
      const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          countObserver.unobserve(entry.target);
          countUp(entry.target);
        });
      }, { threshold: 0.5 });

      counters.forEach(el => countObserver.observe(el));
    };

    // Measure against the real webfont, otherwise the reserved width is wrong
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startCounters);
    } else {
      startCounters();
    }
  }

  // Back to Top — appears once you are well down the page
  const backToTop = document.querySelector('.back-to-top');

  if (backToTop) {
    const syncBackToTop = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 400);
    };
    syncBackToTop();
    window.addEventListener('scroll', syncBackToTop, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Password show/hide toggle
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const field = document.getElementById(btn.dataset.target);
      if (!field) return;
      const reveal = field.type === 'password';
      field.type = reveal ? 'text' : 'password';
      btn.querySelector('i').className = reveal ? 'ph ph-eye-slash' : 'ph ph-eye';
      btn.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
      btn.setAttribute('aria-pressed', String(reveal));
    });
  });

  // Form Validation
  const forms = document.querySelectorAll('.validate-form');
  
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;
      const inputs = form.querySelectorAll('input[required], textarea[required]');
      
      inputs.forEach(input => {
        // Look up through .form-group so wrapped inputs (e.g. .password-field) still find their error
        const group = input.closest('.form-group');
        const errorMsg = (group && group.querySelector('.form-error')) || input.nextElementSibling;
        if (!input.value.trim()) {
          isValid = false;
          input.classList.add('error');
          input.classList.remove('success');
          if (errorMsg && errorMsg.classList.contains('form-error')) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = 'This field is required';
          }
        } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
          isValid = false;
          input.classList.add('error');
          input.classList.remove('success');
          if (errorMsg && errorMsg.classList.contains('form-error')) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = 'Invalid email address';
          }
        } else if (input.type === 'password' && input.value.length < 8) {
          isValid = false;
          input.classList.add('error');
          input.classList.remove('success');
          if (errorMsg && errorMsg.classList.contains('form-error')) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = 'Password must be at least 8 characters';
          }
        } else {
          input.classList.remove('error');
          input.classList.add('success');
          if (errorMsg && errorMsg.classList.contains('form-error')) {
            errorMsg.style.display = 'none';
          }
        }
      });

      // Password Match Validation
      const pwd = form.querySelector('input[name="password"]');
      const confirmPwd = form.querySelector('input[name="confirm_password"]');
      if (pwd && confirmPwd && pwd.value !== confirmPwd.value) {
        isValid = false;
        confirmPwd.classList.add('error');
        const confirmGroup = confirmPwd.closest('.form-group');
        const errorMsg = (confirmGroup && confirmGroup.querySelector('.form-error')) || confirmPwd.nextElementSibling;
        if (errorMsg && errorMsg.classList.contains('form-error')) {
          errorMsg.style.display = 'block';
          errorMsg.textContent = 'Passwords do not match';
        }
      }

      // Checkbox Validation
      const terms = form.querySelector('input[name="terms"]');
      if (terms && !terms.checked) {
        isValid = false;
        const errorMsg = terms.closest('.form-group').querySelector('.form-error');
        if(errorMsg) {
          errorMsg.style.display = 'block';
          errorMsg.textContent = 'You must accept the terms';
        }
      }

      if (isValid) {
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Success!';
        btn.style.backgroundColor = '#22c55e';
        btn.style.borderColor = '#22c55e';
        btn.style.color = 'white';
        
        setTimeout(() => {
          form.reset();
          inputs.forEach(i => i.classList.remove('success'));
          if (btn) {
            btn.textContent = originalText;
            btn.style = '';
          }
        }, 3000);
      }
    });
  });
});
