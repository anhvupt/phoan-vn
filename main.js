(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll-linked subtle depth zoom on hero steaming bowl (rAF throttled)
  const heroStage = document.querySelector('.hero-stage');
  const scrollLayer = document.getElementById('hero-media-scroll');

  if (!prefersReduced && heroStage && scrollLayer) {
    let ticking = false;
    const updateScrollZoom = () => {
      const rect = heroStage.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
        const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);
        const scale = 1 + progress * 0.08;
        scrollLayer.style.setProperty('--scroll-zoom', scale.toFixed(4));
      }
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateScrollZoom);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollZoom();
  }

  // 2. Interactive "Soi gần tô phở / Thu gọn" closeup toggle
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

  // 3. Mobile navigation drawer toggle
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

  // 4. Accessible FAQ Accordion
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      const willOpen = trigger.getAttribute('aria-expanded') !== 'true';

      faqTriggers.forEach((other) => {
        const otherId = other.getAttribute('aria-controls');
        const otherPanel = otherId ? document.getElementById(otherId) : null;
        other.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.hidden = true;
      });

      if (willOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
    });
  });

  // 5. Static Course Inquiry Form with instant on-page confirmation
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
