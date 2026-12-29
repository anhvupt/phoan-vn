(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header scroll glass state + top reading progress hairline + hero parallax depth zoom
  const header = document.getElementById('site-header');
  const heroStage = document.querySelector('.hero-stage');
  const scrollLayer = document.getElementById('hero-media-scroll');

  let ticking = false;
  const onScrollFrame = () => {
    const scrollY = window.scrollY || 0;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 40);
    }

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0) {
      const ratio = Math.min(Math.max(scrollY / docHeight, 0), 1);
      document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
    }

    if (!prefersReduced && heroStage && scrollLayer) {
      const rect = heroStage.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
        const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);
        const scale = 1 + progress * 0.08;
        const shiftY = progress * 24;
        scrollLayer.style.setProperty('--scroll-zoom', scale.toFixed(4));
        scrollLayer.style.setProperty('--scroll-y', `${shiftY.toFixed(1)}px`);
      }
    }

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    },
    { passive: true }
  );
  onScrollFrame();

  // 2. Interactive "Soi gần tô phở / Thu gọn" Closeup Focus Mode
  const closeupToggle = document.getElementById('closeup-toggle');
  if (closeupToggle && heroStage) {
    const labelEl = closeupToggle.querySelector('.closeup-label');
    closeupToggle.addEventListener('click', () => {
      const isCloseup = heroStage.classList.toggle('is-closeup');
      closeupToggle.setAttribute('aria-pressed', String(isCloseup));
      if (labelEl) {
        labelEl.textContent = isCloseup ? 'Thu gọn' : 'Soi gần tô phở';
      }
    });
  }

  // 3. Mobile Navigation Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Mở menu điều hướng');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      menuToggle.setAttribute('aria-label', expanded ? 'Mở menu điều hướng' : 'Đóng menu điều hướng');
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // 4. Choreographed Editorial Scroll Reveals + Animated Course Metrics
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.getAttribute('data-reveal-delay') || 0);
          if (delay > 0) {
            el.style.transitionDelay = `${delay}ms`;
          }
          el.classList.add('is-revealed');
          revealObserver.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    // Smooth numeric count-up for single-value course metrics
    const metricLedger = document.getElementById('metric-ledger');
    if (metricLedger) {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            metricLedger.querySelectorAll('[data-count-target]').forEach((el) => {
              const target = Number(el.getAttribute('data-count-target'));
              const prefix = el.getAttribute('data-count-prefix') || '';
              const suffix = el.getAttribute('data-count-suffix') || '';
              const duration = 750;
              const start = performance.now();

              const step = (now) => {
                const elapsed = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - elapsed, 3);
                const current = Math.max(1, Math.round(eased * target));
                el.textContent = `${prefix}${current}${suffix}`;
                if (elapsed < 1) {
                  requestAnimationFrame(step);
                } else {
                  el.textContent = `${prefix}${target}${suffix}`;
                }
              };
              requestAnimationFrame(step);
            });
            countObserver.unobserve(metricLedger);
          });
        },
        { threshold: 0.3 }
      );
      countObserver.observe(metricLedger);
    }
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // 5. Interactive Menu Category Tabs with Sliding Indicator Pill
  const tabList = document.getElementById('menu-tabs');
  const tabIndicator = document.getElementById('menu-tab-indicator');
  const menuRows = document.querySelectorAll('#menu-ledger .menu-row');

  if (tabList && tabIndicator && menuRows.length) {
    const tabs = [...tabList.querySelectorAll('.menu-tab')];

    const positionIndicator = (activeTab) => {
      if (!activeTab) return;
      const listRect = tabList.getBoundingClientRect();
      const tabRect = activeTab.getBoundingClientRect();
      // Hide sliding indicator if tabs wrapped onto multiple lines on narrow screens
      const isSingleRow = tabs.every((t) => Math.abs(t.getBoundingClientRect().top - tabRect.top) < 6);
      tabList.classList.toggle('is-wrapped', !isSingleRow);
      if (!isSingleRow) {
        tabIndicator.style.opacity = '0';
        return;
      }
      tabIndicator.style.opacity = '1';
      tabIndicator.style.width = `${activeTab.offsetWidth}px`;
      tabIndicator.style.transform = `translateX(${activeTab.offsetLeft - 5}px)`;
    };

    const selectTab = (tab) => {
      const filter = tab.getAttribute('data-filter') || 'all';
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      positionIndicator(tab);

      menuRows.forEach((row) => {
        const cat = row.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        row.classList.toggle('is-filtered-out', !show);
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab));
    });

    const activeInitial = tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
    requestAnimationFrame(() => positionIndicator(activeInitial));
    window.addEventListener('resize', () => {
      const current = tabs.find((t) => t.classList.contains('is-active'));
      positionIndicator(current);
    });
  }

  // 6. Interactive 4-Week Roadmap Progress Rail
  const roadmapNodes = document.querySelectorAll('#roadmap-rail .roadmap-node');
  const roadmapFill = document.getElementById('roadmap-progress-fill');
  if (roadmapNodes.length && roadmapFill) {
    const activateStep = (node) => {
      const idx = Number(node.getAttribute('data-step') || 0);
      roadmapNodes.forEach((n, i) => {
        n.classList.toggle('is-active', i <= idx);
      });
      roadmapFill.style.width = `${((idx + 1) / roadmapNodes.length) * 100}%`;
    };

    roadmapNodes.forEach((node) => {
      node.addEventListener('click', () => activateStep(node));
      node.addEventListener('mouseenter', () => activateStep(node));
      node.addEventListener('focus', () => activateStep(node));
    });
  }

  // 7. Smooth CSS-Grid FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');

      faqItems.forEach((other) => {
        const otherTrigger = other.querySelector('.faq-trigger');
        other.classList.remove('is-open');
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
      });

      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 8. Static Course Inquiry Form with Instant Confirmation
  const inquiryForm = document.getElementById('inquiry-form');
  const formError = document.getElementById('form-error');
  const formConfirmation = document.getElementById('form-confirmation');
  const confirmationText = document.getElementById('form-confirmation-text');
  const resetFormBtn = document.getElementById('reset-form-btn');

  if (inquiryForm && formError && formConfirmation && confirmationText) {
    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameInput = document.getElementById('inq-name');
      const phoneInput = document.getElementById('inq-phone');
      const cityInput = document.getElementById('inq-city');

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const city = cityInput ? cityInput.value.trim() : '';
      const digitsOnly = phone.replace(/\D/g, '');

      if (!name) {
        formError.textContent = 'Vui lòng nhập họ và tên để đội ngũ Phở Ân tiện xưng hô.';
        formError.hidden = false;
        if (nameInput) nameInput.focus();
        return;
      }

      if (digitsOnly.length < 9 || digitsOnly.length > 12) {
        formError.textContent = 'Vui lòng nhập số điện thoại hoặc Zalo hợp lệ (9–12 chữ số).';
        formError.hidden = false;
        if (phoneInput) phoneInput.focus();
        return;
      }

      formError.hidden = true;
      const areaNote = city ? ` tại ${city}` : '';
      confirmationText.textContent =
        `Cảm ơn ${name} (${phone}). Thông tin nhu cầu mở quán${areaNote} đã sẵn sàng — để nhận lịch khai giảng sớm nhất, bạn có thể bấm gọi ngay hotline khóa học 0869 194 805 hoặc nhắn trực tiếp Facebook Phở Ân Đà Lạt.`;

      inquiryForm.hidden = true;
      formConfirmation.hidden = false;
    });

    if (resetFormBtn) {
      resetFormBtn.addEventListener('click', () => {
        inquiryForm.reset();
        formConfirmation.hidden = true;
        inquiryForm.hidden = false;
        const nameInput = document.getElementById('inq-name');
        if (nameInput) nameInput.focus();
      });
    }
  }
})();
