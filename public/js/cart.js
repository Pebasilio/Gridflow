/**
 * Gridflow — cart.js
 * Estado do carrinho de compras e interface do drawer
 * Requer: HTML do drawer de carrinho presente na página
 */

const Cart = (() => {
  let items = []; // { id, nome, preço, imagem, categoria, quantidade }

  /* ─── UTILITÁRIOS ───────────────────────────────────────── */
  function fmt(price) {
    return price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function totalQty()    { return items.reduce((s, i) => s + i.qty, 0); }
  function subtotal()    { return items.reduce((s, i) => s + i.price * i.qty, 0); }
  function getItems()    { return [...items]; }

  /* ─── ESTADO DO CARRINHO ────────────────────────────────── */
  function add(product) {
    const existing = items.find(i => i.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ ...product, qty: 1 });
    }
    _updateBadge(true);
    render();
  }

  function remove(id) {
    items = items.filter(i => i.id !== id);
    _updateBadge();
    render();
  }

  function changeQty(id, delta) {
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) { remove(id); return; }
    _updateBadge();
    render();
  }

  function clear() {
    items = [];
    _updateBadge();
    render();
  }

  /* ─── BADGE DO CARRINHO ─────────────────────────────────── */
  function _updateBadge(bump = false) {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;
    const qty = totalQty();
    badge.textContent = qty;
    if (qty > 0) {
      badge.classList.add('visible');
    } else {
      badge.classList.remove('visible');
    }
    if (bump) {
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
    }
  }

  /* ─── RENDERIZAR O DRAWER ───────────────────────────────── */
  function render() {
    const container   = document.getElementById('cartItems');
    const footer      = document.getElementById('cartFooter');
    const countEl     = document.getElementById('cartItemCount');
    const subtotalEl  = document.getElementById('cartSubtotal');
    const totalEl     = document.getElementById('cartTotal');

    if (!container) return;

    const qty = totalQty();
    const sub = subtotal();

    if (countEl) countEl.textContent = qty > 0 ? `${qty} item${qty !== 1 ? 's' : ''}` : '';

    if (items.length === 0) {
      if (footer) footer.style.display = 'none';
      container.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛍️</div>
          <p class="cart-empty-title">Carrinho vazio</p>
          <p class="cart-empty-sub">Adicione produtos para começar sua compra.</p>
        </div>
      `;
      return;
    }

    if (footer) footer.style.display = 'block';
    if (subtotalEl) subtotalEl.textContent = `R$ ${fmt(sub)}`;
    if (totalEl)    totalEl.textContent    = fmt(sub);

    container.innerHTML = '';
    items.forEach(item => {
      const el = document.createElement('div');
      el.className = 'cart-item';
      el.innerHTML = `
        <img class="cart-item-img"
             src="${item.image || `https://picsum.photos/seed/${item.id}/120/120`}"
             alt="${item.name}"
             onerror="this.src='https://picsum.photos/seed/fallback/120/120'">
        <div class="cart-item-info">
          <div class="cart-item-name" title="${item.name}">${item.name}</div>
          <div class="cart-item-category">${item.category || 'Design'}</div>
          <div class="cart-item-bottom">
            <div class="cart-item-price">
              <span class="currency">R$</span>${fmt(item.price * item.qty)}
            </div>
            <div class="qty-controls">
              <button class="qty-btn qty-minus" data-id="${item.id}">−</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn qty-plus"  data-id="${item.id}">+</button>
            </div>
          </div>
        </div>
        <button class="btn-remove-item" data-id="${item.id}" title="Remover">✕</button>
      `;
      container.appendChild(el);
    });

    container.querySelectorAll('.qty-minus').forEach(b =>
      b.addEventListener('click', () => changeQty(b.dataset.id, -1))
    );
    container.querySelectorAll('.qty-plus').forEach(b =>
      b.addEventListener('click', () => changeQty(b.dataset.id, 1))
    );
    container.querySelectorAll('.btn-remove-item').forEach(b =>
      b.addEventListener('click', () => remove(b.dataset.id))
    );
  }

  /* ─── ABRIR / FECHAR O DRAWER ───────────────────────────── */
  function open() {
    document.getElementById('cartDrawer')?.classList.add('active');
    document.getElementById('cartOverlay')?.classList.add('active');
    document.body.classList.add('cart-open');
  }

  function close() {
    document.getElementById('cartDrawer')?.classList.remove('active');
    document.getElementById('cartOverlay')?.classList.remove('active');
    document.body.classList.remove('cart-open');
  }

  /* ─── INICIALIZAÇÃO ─────────────────────────────────────── */
  function init(showToastFn) {
    render();

    document.getElementById('cartBtn')?.addEventListener('click', open);
    document.getElementById('closeCartBtn')?.addEventListener('click', close);
    document.getElementById('cartOverlay')?.addEventListener('click', close);

    document.getElementById('clearCartBtn')?.addEventListener('click', () => {
      clear();
      if (showToastFn) showToastFn('Carrinho limpo.');
    });

    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
      if (showToastFn) showToastFn('Pedido finalizado com sucesso!');
      clear();
      close();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });
  }

  return { add, remove, changeQty, clear, getItems, totalQty, subtotal, open, close, init, render };
})();
