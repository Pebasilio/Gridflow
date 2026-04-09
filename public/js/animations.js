const GF = (() => {
  const EASE = 'cubic-bezier(0.65, 0.05, 0, 1)';

  /* ─── CURSOR PERSONALIZADO ──────────────────────────────── */
  function initCursor(hoverTargets = 'a, button, input, select, textarea, [data-hover]') {
    // injeta os elementos se não existirem
    let dot  = document.getElementById('gf-cursor');
    let ring = document.getElementById('gf-cursor-ring');

    if (!dot) {
      dot = document.createElement('div');
      dot.id = 'gf-cursor';
      dot.className = 'gf-cursor';
      document.body.appendChild(dot);
    }
    if (!ring) {
      ring = document.createElement('div');
      ring.id = 'gf-cursor-ring';
      ring.className = 'gf-cursor-ring';
      document.body.appendChild(ring);
    }

    let mx = -200, my = -200, rx = -200, ry = -200;

    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    });

    (function loop() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(loop);
    })();

    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverTargets)) {
        dot.classList.add('sm');
        ring.classList.add('lg');
      }
    });

    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverTargets)) {
        dot.classList.remove('sm');
        ring.classList.remove('lg');
      }
    });

    // esconde o cursor ao sair da janela
    document.addEventListener('mouseleave', () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    });
  }

  /* ─── CARREGADOR DE PÁGINA ──────────────────────────────── */
  function initLoader(onComplete) {
    let loader = document.getElementById('gf-loader');

    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'gf-loader';
      loader.className = 'gf-loader';
      loader.innerHTML = `
        <span class="gf-loader-logo">Gridflow</span>
        <div class="gf-loader-bar-track">
          <div class="gf-loader-bar" id="gf-loader-bar"></div>
        </div>
      `;
      document.body.appendChild(loader);
    }

    const bar = loader.querySelector('.gf-loader-bar') || document.getElementById('gf-loader-bar');
    let progress = 0;

    const tick = setInterval(() => {
      progress += Math.random() * 28 + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(tick);
        bar.style.width = '100%';
        setTimeout(() => {
          loader.classList.add('out');
          loader.addEventListener('animationend', () => {
            loader.remove();
            if (typeof onComplete === 'function') onComplete();
          }, { once: true });
        }, 350);
      }
      bar.style.width = progress + '%';
    }, 100);
  }

  /* ─── REVELAÇÃO DE TEXTO POR PALAVRAS ───────────────────── */
  function splitReveal(el, baseDelay = 0, onDone = null) {
    if (!el) return;

    // Divide os filhos por palavra, preservando <br> e estilos inline
    const originalHTML = el.innerHTML;
    const fragment = document.createDocumentFragment();
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${originalHTML}</div>`, 'text/html');
    const words = [];

    function processNode(node, extraStyle = '') {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) {
            fragment.appendChild(document.createTextNode(part));
          } else {
            const wrap = document.createElement('span');
            wrap.className = 'gf-split-word';
            const inner = document.createElement('span');
            inner.className = 'gf-split-inner';
            if (extraStyle) inner.style.cssText = extraStyle;
            inner.textContent = part;
            wrap.appendChild(inner);
            fragment.appendChild(wrap);
            words.push(wrap);
          }
        });
      } else if (node.nodeName === 'BR') {
        fragment.appendChild(document.createElement('br'));
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const style = node.getAttribute('style') || '';
        const cls   = node.getAttribute('class') || '';
        // propaga os estilos para os elementos filhos
        const computedExtra = cls.includes('muted') ? 'color:#aaa;font-weight:800;' : style;
        node.childNodes.forEach(child => processNode(child, computedExtra));
      }
    }

    doc.body.firstChild.childNodes.forEach(n => processNode(n));
    el.innerHTML = '';
    el.appendChild(fragment);

    // Revelação escalonada por palavra
    words.forEach((w, i) => {
      setTimeout(() => {
        w.querySelector('.gf-split-inner').style.transform = 'translateY(0)';
        if (i === words.length - 1 && typeof onDone === 'function') {
          setTimeout(onDone, 100);
        }
      }, baseDelay + i * 75);
    });

    return words.length;
  }

  /* ─── APARECER COM FADE ─────────────────────────────────── */
  function fadeIn(el, delay = 0) {
    if (!el) return;
    el.classList.add('gf-fade');
    setTimeout(() => el.classList.add('in'), delay);
  }

  /* ─── REVELAÇÃO AO ROLAR A PÁGINA ──────────────────────── */
  function initScrollReveal(selector = '.gf-reveal, .gf-clip', options = {}) {
    const opts = Object.assign({ threshold: 0.08, rootMargin: '0px 0px -40px 0px' }, options);

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, opts);

    document.querySelectorAll(selector).forEach(el => observer.observe(el));

    // Retorna o observer para observar elementos adicionados dinamicamente
    return observer;
  }

  /* ─── CONSTRUTOR DE MARQUEE ─────────────────────────────── */
  function buildMarquee(trackId, items) {
    const track = document.getElementById(trackId);
    if (!track) return;

    track.innerHTML = '';
    // Duplica os itens para criar loop contínuo
    const all = [...items, ...items];
    all.forEach(text => {
      const span = document.createElement('span');
      span.className = 'gf-marquee-item';
      span.innerHTML = `${text}<span class="gf-marquee-sep"></span>`;
      track.appendChild(span);
    });
  }

  /* ─── ANIMAÇÃO DE ENTRADA DA NAVBAR ─────────────────────── */
  function animateNavbar(delay = 0) {
    const nav = document.querySelector('.navbar');
    if (!nav) return;
    nav.style.animation = `gf-navbar-in 0.7s var(--gf-ease, cubic-bezier(0.65,0.05,0,1)) ${delay}ms both`;
  }

  return { initCursor, initLoader, splitReveal, fadeIn, initScrollReveal, buildMarquee, animateNavbar, EASE };
})();
