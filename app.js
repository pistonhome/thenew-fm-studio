/* The New FM LLC — Corporate Studio Interactions */

(function () {
  'use strict';

  /* -------------------------------------------------------------------------- */
  /* Theme Toggle                                                               */
  /* -------------------------------------------------------------------------- */
  const themeToggleBtn = document.getElementById('theme-toggle');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      try {
        localStorage.setItem('thenewfm-theme', isDark ? 'dark' : 'light');
      } catch (_) {
        // Ignore storage errors in restricted environments
      }
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Mobile Navigation                                                          */
  /* -------------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    const closeMobileMenu = () => {
      mobileMenu.classList.add('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    };

    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    mobileMenu.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Copy Email Buttons                                                         */
  /* -------------------------------------------------------------------------- */
  document.querySelectorAll('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      if (!email) return;

      const originalLabel = btn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = 'Copied';
      } catch (_) {
        // Fallback if clipboard API is unavailable
        const temp = document.createElement('textarea');
        temp.value = email;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        btn.textContent = 'Copied';
      }

      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1800);
    });
  });

  /* -------------------------------------------------------------------------- */
  /* Accessible Legal Modals (Privacy Policy & Terms of Service)                */
  /* -------------------------------------------------------------------------- */
  let activeModal = null;
  let lastFocusedElement = null;

  const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openModal(modalId, updateHash = true) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    if (activeModal && activeModal !== modal) {
      closeModal(false);
    }

    lastFocusedElement = document.activeElement;
    activeModal = modal;

    modal.classList.remove('hidden');
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    // Focus close button or first focusable element inside modal
    const focusables = modal.querySelectorAll(FOCUSABLE_SELECTOR);
    if (focusables.length > 0) {
      focusables[0].focus();
    }

    if (updateHash) {
      const hash = modalId === 'privacy-modal' ? '#privacy' : '#terms';
      if (window.location.hash !== hash) {
        history.replaceState(null, '', hash);
      }
    }
  }

  function closeModal(clearHash = true) {
    if (!activeModal) return;

    activeModal.classList.add('hidden');
    activeModal.classList.remove('is-open');
    document.body.style.overflow = '';

    if (clearHash && (window.location.hash === '#privacy' || window.location.hash === '#terms')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    const toRestore = lastFocusedElement;
    activeModal = null;
    lastFocusedElement = null;

    if (toRestore && typeof toRestore.focus === 'function') {
      toRestore.focus();
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('data-open-modal');
      if (targetId) openModal(targetId);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((closer) => {
    closer.addEventListener('click', () => closeModal());
  });

  document.addEventListener('keydown', (event) => {
    if (!activeModal) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key === 'Tab') {
      const focusables = Array.from(activeModal.querySelectorAll(FOCUSABLE_SELECTOR));
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Support direct links to #privacy and #terms
  function syncModalWithHash() {
    if (window.location.hash === '#privacy') {
      openModal('privacy-modal', false);
    } else if (window.location.hash === '#terms') {
      openModal('terms-modal', false);
    }
  }

  window.addEventListener('hashchange', syncModalWithHash);
  syncModalWithHash();

  /* -------------------------------------------------------------------------- */
  /* Contact Form                                                               */
  /* -------------------------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm && formFeedback) {
    const TOPIC_META = {
      business: { label: 'General & Business Inquiry', recipient: 'sameer@thenew.fm' },
      support: { label: 'App & Game Support', recipient: 'support@thenew.fm' },
      press: { label: 'Press & Partnerships', recipient: 'sameer@thenew.fm' },
      privacy: { label: 'Privacy & Legal Request', recipient: 'support@thenew.fm' },
    };

    function showFeedback(type, html) {
      formFeedback.className = 'rounded-xl px-4 py-3 text-sm';
      if (type === 'error') {
        formFeedback.classList.add(
          'border',
          'border-red-500/30',
          'bg-red-500/10',
          'text-red-700',
          'dark:text-red-300'
        );
      } else {
        formFeedback.classList.add(
          'border',
          'border-emerald-500/30',
          'bg-emerald-500/10',
          'text-emerald-800',
          'dark:text-emerald-300'
        );
      }
      formFeedback.innerHTML = html;
      formFeedback.classList.remove('hidden');
    }

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = (contactForm.elements.namedItem('name').value || '').trim();
      const email = (contactForm.elements.namedItem('email').value || '').trim();
      const topicKey = contactForm.elements.namedItem('topic').value || 'business';
      const message = (contactForm.elements.namedItem('message').value || '').trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !emailValid || !message) {
        showFeedback(
          'error',
          'Please enter your name, a valid email address, and a message before sending.'
        );
        return;
      }

      const meta = TOPIC_META[topicKey] || TOPIC_META.business;
      const subject = `[${meta.label}] Message from ${name}`;
      const body = `Name: ${name}\nEmail: ${email}\nTopic: ${meta.label}\n\n${message}`;
      const mailtoHref = `mailto:${meta.recipient}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;

      showFeedback(
        'success',
        `Your message is ready for <strong>${meta.recipient}</strong>. If your email app did not open automatically, <a href="${mailtoHref}" class="font-semibold underline underline-offset-2">click here to open it</a>.`
      );

      window.location.href = mailtoHref;
    });
  }
})();
