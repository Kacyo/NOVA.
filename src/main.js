/* =========================================================
   NOVA — 通用网站模板 · 交互脚本
   滚动叙事 / 横向轨道 / 分层视差 / 主题 / 光标
   ========================================================= */
import './style.css';

(() => {
  'use strict';

  const doc = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

  /* ---------------- 主题切换 ---------------- */
  const themeKey = 'nova-theme';
  const applyTheme = (theme) => {
    if (theme === 'light') doc.dataset.theme = 'light';
    else delete doc.dataset.theme;
  };

  let theme = 'dark';
  try { theme = localStorage.getItem(themeKey) || ''; } catch (e) {}
  if (!theme) theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  applyTheme(theme);

  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      theme = theme === 'light' ? 'dark' : 'light';
      applyTheme(theme);
      try { localStorage.setItem(themeKey, theme); } catch (e) {}
    });
  }

  /* ---------------- 加载动画 ---------------- */
  const loader = document.getElementById('loader');
  if (loader) window.setTimeout(() => loader.remove(), 2000);

  /* ---------------- 导航 ---------------- */
  const nav = document.getElementById('siteNav');
  const navLinks = nav ? [...nav.querySelectorAll('.nav-links a')] : [];
  const marker = nav ? nav.querySelector('.nav-marker') : null;
  const dockLinks = [...document.querySelectorAll('.mobile-dock a')];
  let activeLink = navLinks[0] || null;
  let navHovered = false;

  const moveMarker = (link) => {
    if (!marker || !link) return;
    marker.style.left = `${link.offsetLeft}px`;
    marker.style.width = `${link.offsetWidth}px`;
    marker.style.opacity = '1';
  };

  const resetMarker = () => {
    if (!marker) return;
    if (activeLink) moveMarker(activeLink);
    else {
      marker.style.opacity = '0';
      marker.style.width = '0';
    }
  };

  navLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => {
      navHovered = true;
      moveMarker(link);
    });
  });

  const navLinksWrap = nav ? nav.querySelector('.nav-links') : null;
  if (navLinksWrap) {
    navLinksWrap.addEventListener('mouseleave', () => {
      navHovered = false;
      resetMarker();
    });
  }

  /* 滚动定位：高亮当前区块 */
  const targets = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) {
        a.setAttribute('aria-current', 'page');
        activeLink = a;
      } else {
        a.removeAttribute('aria-current');
      }
    });
    dockLinks.forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (!navHovered) resetMarker();
  };

  if ('IntersectionObserver' in window && targets.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    targets.forEach((section) => spy.observe(section));
  }

  /* ---------------- 滚动驱动 ---------------- */
  const progressBar = document.getElementById('scrollProgress');
  const story = document.getElementById('home');
  const storyCopies = [...document.querySelectorAll('.story-copy')];
  const storyStep = document.getElementById('storyStep');
  const storyBg = document.querySelector('.giant-outline');
  const storyOrbits = [...document.querySelectorAll('.orbital-line')];
  const storyRanges = [
    [-0.2, 0.30],
    [0.34, 0.62],
    [0.66, 1.6]
  ];

  const rail = document.getElementById('motion');
  const railTrack = rail ? rail.querySelector('.motion-track') : null;
  const railViewport = rail ? rail.querySelector('.motion-viewport') : null;
  const railRing = rail ? rail.querySelector('.motion-progress-active') : null;
  const railPct = rail ? rail.querySelector('.motion-progress > span') : null;

  const parallaxScenes = [...document.querySelectorAll('.parallax-scene')].map((scene) => ({
    scene,
    items: [...scene.querySelectorAll('[data-depth]')]
  }));

  let lastPct = -1;

  const render = () => {
    const vh = window.innerHeight;
    const y = window.scrollY;

    /* 顶部进度条 */
    if (progressBar) {
      const max = doc.scrollHeight - vh;
      progressBar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
    }

    /* 导航滚动态 */
    if (nav) nav.classList.toggle('is-scrolled', y > 30);

    /* 首屏三段叙事 */
    if (story && storyCopies.length && !reduceMotion) {
      const top = story.offsetTop;
      const length = Math.max(story.offsetHeight - vh, 1);
      const p = clamp((y - top) / length);
      const fade = 0.075;

      storyCopies.forEach((el, i) => {
        const [start, end] = storyRanges[i];
        const opacity = clamp(Math.min((p - start) / fade, (end - p) / fade, 1));
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity < 0.02 ? 'hidden' : 'visible';
        el.style.transform = `translate3d(0, ${((1 - opacity) * 42).toFixed(2)}px, 0)`;
        el.style.pointerEvents = opacity > 0.6 ? 'auto' : 'none';
      });

      if (storyStep) {
        const step = p < 0.32 ? 1 : p < 0.64 ? 2 : 3;
        storyStep.textContent = `0${step} — 03`;
      }
      if (storyBg) storyBg.style.transform = `translate3d(0, ${(-p * 110).toFixed(2)}px, 0)`;
      storyOrbits.forEach((el, i) => {
        el.style.transform = `rotate(${(p * (i ? -16 : 12)).toFixed(2)}deg)`;
      });
    }

    /* 横向滚动轨道 */
    if (rail && railTrack && railViewport && !reduceMotion) {
      const rect = rail.getBoundingClientRect();
      const total = Math.max(rail.offsetHeight - vh, 1);
      const p = clamp(-rect.top / total);
      const distance = Math.max(0, railTrack.scrollWidth - railViewport.clientWidth);
      railTrack.style.transform = `translate3d(${(-distance * p).toFixed(2)}px, 0, 0)`;

      if (railRing) {
        const circumference = 125.66;
        railRing.style.strokeDashoffset = String(circumference * (1 - p));
      }
      if (railPct) {
        const pct = Math.round(p * 100);
        if (pct !== lastPct) {
          railPct.textContent = `${pct}%`;
          lastPct = pct;
        }
      }
    }

    /* 分层视差 */
    if (!reduceMotion) {
      parallaxScenes.forEach(({ scene, items }) => {
        const rect = scene.getBoundingClientRect();
        if (rect.bottom < -140 || rect.top > vh + 140) return;
        const q = (rect.top + rect.height / 2 - vh / 2) / vh;
        items.forEach((el) => {
          const depth = parseFloat(el.dataset.depth) || 1;
          el.style.transform = `translate3d(0, ${(-q * 56 * depth).toFixed(2)}px, 0)`;
        });
      });
    }
  };

  let ticking = false;
  const requestRender = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      render();
    });
  };

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender);
  window.addEventListener('load', render);
  render();

  /* ---------------- 入场动画 ---------------- */
  const reveals = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------------- 自定义光标 ---------------- */
  const cursor = document.querySelector('.fx-cursor');
  if (cursor && finePointer && !reduceMotion && window.innerWidth > 900) {
    const dot = cursor.querySelector('.fx-cursor-dot');
    const ring = cursor.querySelector('.fx-cursor-ring');
    const hoverSelector = 'a, button, .motion-tag, .editorial-work-row, .frame-rings';
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let shown = false;

    const showCursor = () => {
      if (shown) return;
      shown = true;
      doc.classList.add('has-cursor');
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    };

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      showCursor();
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      shown = false;
      doc.classList.remove('has-cursor');
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest && e.target.closest(hoverSelector)) ring.classList.add('is-active');
    });

    document.addEventListener('mouseout', (e) => {
      if (!(e.target.closest && e.target.closest(hoverSelector))) return;
      const next = e.relatedTarget;
      if (next instanceof Element && next.closest(hoverSelector)) return;
      ring.classList.remove('is-active');
    });

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------------- 胶囊按钮磁吸 ---------------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.pill-button, .round-arrow').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
        el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ---------------- 体验区圆环跟随 ---------------- */
  const expVisual = document.querySelector('.experience-visual');
  const frameRings = document.getElementById('frameRings');
  if (expVisual && frameRings && finePointer && !reduceMotion) {
    expVisual.addEventListener('mousemove', (e) => {
      const rect = expVisual.getBoundingClientRect();
      const dx = (e.clientX - rect.left) / rect.width - 0.5;
      const dy = (e.clientY - rect.top) / rect.height - 0.5;
      frameRings.style.transform = `rotateX(${(58 - dy * 26).toFixed(2)}deg) rotate(${(28 + dx * 34).toFixed(2)}deg)`;
    });
    expVisual.addEventListener('mouseleave', () => {
      frameRings.style.transform = 'rotateX(58deg) rotate(28deg)';
    });
  }

  /* ---------------- 导航指示线定位 ---------------- */
  const initMarker = () => {
    if (window.innerWidth <= 900) return;
    resetMarker();
  };

  requestAnimationFrame(initMarker);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(initMarker);
  window.addEventListener('resize', initMarker);
  window.addEventListener('load', initMarker);
})();
