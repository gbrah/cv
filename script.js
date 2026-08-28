// Dark / light theme toggle
const themeToggle = document.getElementById('theme-toggle');
const root = document.documentElement;

function syncThemeButton() {
  const isDark = root.getAttribute('data-theme') === 'dark';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}
syncThemeButton();

themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  syncThemeButton();
});

// Tabs (used by both Skills and Trainings) — scoped per tab group so they don't interfere
document.querySelectorAll('.tabs').forEach((tabsEl) => {
  const tabs = [...tabsEl.querySelectorAll('.tab')];
  const panels = [...tabsEl.parentElement.querySelectorAll(':scope > .tab-panel')];

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      panels.forEach((panel) => {
        panel.hidden = panel.dataset.panel !== tab.dataset.tab;
      });
    });
  });
});

// Speaker-at timeline: draw a connecting line per visual row (handles wrapping)
function layoutTimelineTracks() {
  const wrap = document.getElementById('h-track-wrap');
  const tracksLayer = document.getElementById('h-tracks');
  if (!wrap || !tracksLayer) return;

  const points = [...wrap.querySelectorAll('.h-point')];
  if (!points.length) return;

  tracksLayer.innerHTML = '';
  const wrapRect = wrap.getBoundingClientRect();

  // Group points into rows by their vertical offset
  const rows = [];
  points.forEach((point) => {
    const dot = point.querySelector('.h-dot');
    const dotRect = dot.getBoundingClientRect();
    const centerX = dotRect.left + dotRect.width / 2 - wrapRect.left;
    const centerY = dotRect.top + dotRect.height / 2 - wrapRect.top;

    let row = rows.find((r) => Math.abs(r.y - centerY) < 4);
    if (!row) {
      row = { y: centerY, xs: [] };
      rows.push(row);
    }
    row.xs.push(centerX);
  });

  rows.forEach((row) => {
    if (row.xs.length < 2) return;
    const minX = Math.min(...row.xs);
    const maxX = Math.max(...row.xs);
    const line = document.createElement('div');
    line.className = 'h-track-line';
    line.style.top = `${row.y - 1.5}px`;
    line.style.left = `${minX}px`;
    line.style.width = `${maxX - minX}px`;
    tracksLayer.appendChild(line);
  });
}

if (document.getElementById('h-track-wrap')) {
  window.addEventListener('load', layoutTimelineTracks);
  window.addEventListener('resize', layoutTimelineTracks);
  layoutTimelineTracks();
}

// Speaker-at horizontal timeline -> dialog popup
const speakerDialog = document.getElementById('speaker-dialog');
if (speakerDialog) {
  const dialogContent = document.getElementById('speaker-dialog-content');
  const dialogClose = speakerDialog.querySelector('.dialog-close');

  document.querySelectorAll('.h-point[data-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const template = document.getElementById(btn.dataset.target);
      dialogContent.replaceChildren(template.content.cloneNode(true));
      speakerDialog.showModal();
    });
  });

  dialogClose.addEventListener('click', () => speakerDialog.close());

  // Close when clicking the backdrop (outside the dialog box)
  speakerDialog.addEventListener('click', (e) => {
    if (e.target === speakerDialog) speakerDialog.close();
  });
}

// Expand/collapse timeline card details (title + subtitle always visible, body hidden until toggled)
document.querySelectorAll('.tl-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.tl-card');
    const expanded = card.classList.toggle('expanded');
    btn.setAttribute('aria-expanded', String(expanded));
  });
});

// Mobile nav toggle
const navToggle = document.getElementById('nav-toggle');
const navList = document.getElementById('nav-list');

navToggle.addEventListener('click', () => {
  const open = navList.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
});

navList.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navList.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Scroll-reveal (replaces WOW.js + animate.css)
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Active nav link on scroll (replaces jquery.nav / onePageNav)
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav-link')];

const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const link = navLinks.find((a) => a.getAttribute('href') === `#${entry.target.id}`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.remove('active'));
        link.classList.add('active');
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);
sections.forEach((s) => spyObserver.observe(s));
