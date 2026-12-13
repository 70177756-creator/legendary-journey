(function () {
  // Theme switcher
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const savedTheme = localStorage.getItem('ms_theme') || 'dark';

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
      if (themeIcon) themeIcon.textContent = '☾';
    } else {
      root.removeAttribute('data-theme');
      if (themeIcon) themeIcon.textContent = '☀';
    }
    localStorage.setItem('ms_theme', theme);
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  }

  // Mobile navigation toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // Project category filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const cats = (card.getAttribute('data-category') || '').split(/\s+/);
        if (filter === 'all' || cats.includes(filter)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Contact form handler connected to /api/contact
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        organization: document.getElementById('organization').value.trim(),
        message: document.getElementById('message').value.trim()
      };

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      formStatus.className = 'form-status';
      formStatus.textContent = '';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          formStatus.className = 'form-status success';
          formStatus.textContent = data.summary + ' Opening your email client to send directly as well.';
          const subject = encodeURIComponent(
            `Portfolio Inquiry from ${payload.name}${payload.organization ? ' (' + payload.organization + ')' : ''}`
          );
          const body = encodeURIComponent(
            `${payload.message}\n\n---\nFrom: ${payload.name} (${payload.email})`
          );
          setTimeout(() => {
            window.location.href = `mailto:saimsandhu132@gmail.com?subject=${subject}&body=${body}`;
          }, 600);
          contactForm.reset();
        } else {
          formStatus.className = 'form-status error';
          formStatus.textContent = data.error || 'Could not submit message.';
        }
      } catch (err) {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Network error — please use the direct email button.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message →';
      }
    });
  }
})();
