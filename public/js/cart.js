document.addEventListener('DOMContentLoaded', () => {
  const cartTableBody = document.getElementById('cartTableBody');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const cartDiscount = document.getElementById('cartDiscount');
  const cartTotal = document.getElementById('cartTotal');
  const couponInput = document.getElementById('couponInput');
  const btnApplyCoupon = document.getElementById('btnApplyCoupon');
  const emptyCartState = document.getElementById('emptyCartState');
  const cartContentArea = document.getElementById('cartContentArea');

  let appliedDiscount = 0;
  let appliedCouponCode = '';

  function renderCart() {
    const cart = App.getCart();

    if (cart.length === 0) {
      if (emptyCartState) emptyCartState.style.display = 'block';
      if (cartContentArea) cartContentArea.style.display = 'none';
      return;
    }

    if (emptyCartState) emptyCartState.style.display = 'none';
    if (cartContentArea) cartContentArea.style.display = 'block';

    let subtotal = 0;

    if (cartTableBody) {
      cartTableBody.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        return `
          <tr>
            <td>
              <div style="display: flex; align-items: center; gap: 14px;">
                <img src="${item.image}" alt="${item.name}" style="width: 54px; height: 54px; object-fit: cover; border-radius: 6px;" />
                <div>
                  <div style="font-weight: 600; font-family: var(--font-heading);">${item.name}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted);">${item.variantLabel}</div>
                </div>
              </div>
            </td>
            <td>₹${item.price.toLocaleString()}</td>
            <td>
              <div style="display: flex; align-items: center; gap: 8px;">
                <button class="step-btn" onclick="updateQty(${item.variantId}, ${item.quantity - 1})">-</button>
                <span style="font-weight: 600; min-width: 24px; text-align: center;">${item.quantity}</span>
                <button class="step-btn" onclick="updateQty(${item.variantId}, ${item.quantity + 1})">+</button>
              </div>
            </td>
            <td style="font-weight: 700; color: var(--primary-neon);">₹${itemTotal.toLocaleString()}</td>
            <td>
              <button class="icon-btn" onclick="removeItem(${item.variantId})" style="border-color: #ef4444; color: #ef4444;">
                🗑️
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }

    if (cartSubtotal) cartSubtotal.textContent = `₹${subtotal.toLocaleString()}`;
    if (cartDiscount) cartDiscount.textContent = `-₹${appliedDiscount.toLocaleString()}`;
    const finalTotal = Math.max(0, subtotal - appliedDiscount);
    if (cartTotal) cartTotal.textContent = `₹${finalTotal.toLocaleString()}`;
  }

  window.updateQty = (variantId, newQty) => {
    let cart = App.getCart();
    const item = cart.find(i => i.variantId === variantId);
    if (item) {
      if (newQty <= 0) {
        removeItem(variantId);
      } else {
        item.quantity = newQty;
        App.saveCart(cart);
        renderCart();
      }
    }
  };

  window.removeItem = (variantId) => {
    if (confirm('Are you sure you want to remove this item from your cart?')) {
      App.removeFromCart(variantId);
      renderCart();
    }
  };

  if (btnApplyCoupon) {
    btnApplyCoupon.addEventListener('click', async () => {
      const code = couponInput.value.trim();
      if (!code) return App.showToast('Please enter a coupon code', 'info');

      const cart = App.getCart();
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      try {
        const res = await fetch('/api/coupons/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, subtotal })
        });
        const data = await res.json();
        if (data.success) {
          appliedDiscount = data.discount;
          appliedCouponCode = data.code;
          sessionStorage.setItem('gymsuppli_coupon', JSON.stringify({ code: data.code, discount: data.discount }));
          App.showToast(data.message);
          renderCart();
        } else {
          App.showToast(data.message, 'info');
        }
      } catch (err) {
        console.error('Coupon apply error:', err);
      }
    });
  }

  renderCart();
});
