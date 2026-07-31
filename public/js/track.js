document.addEventListener('DOMContentLoaded', () => {
  const trackForm = document.getElementById('trackForm');
  const inputUid = document.getElementById('trackUid');
  const inputEmail = document.getElementById('trackEmail');
  const trackResult = document.getElementById('trackResult');
  const orderUidSpan = document.getElementById('orderUidSpan');
  const orderStatusSpan = document.getElementById('orderStatusSpan');
  const progressBar = document.getElementById('progressBar');
  const trackItems = document.getElementById('trackItems');

  const urlParams = new URLSearchParams(window.location.search);
  const paramId = urlParams.get('id');
  const paramEmail = urlParams.get('email');

  if (paramId && inputUid) inputUid.value = paramId;
  if (paramEmail && inputEmail) inputEmail.value = paramEmail;

  if (paramId && paramEmail) {
    fetchStatus(paramId, paramEmail);
  }

  if (trackForm) {
    trackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const uid = inputUid.value.trim();
      const email = inputEmail.value.trim();
      if (!uid || !email) return App.showToast('Please enter both Order ID and Email', 'info');
      fetchStatus(uid, email);
    });
  }

  async function fetchStatus(id, email) {
    try {
      const res = await fetch(`/api/orders/track?id=${encodeURIComponent(id)}&email=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (data.success && trackResult) {
        trackResult.style.display = 'block';
        const order = data.order;
        if (orderUidSpan) orderUidSpan.textContent = order.order_uid;
        if (orderStatusSpan) orderStatusSpan.textContent = order.status;

        // Progress bar updates
        const statusMap = { 'Placed': 25, 'Packed': 50, 'Shipped': 75, 'Delivered': 100 };
        const percent = statusMap[order.status] || 25;
        if (progressBar) progressBar.style.width = `${percent}%`;

        // Highlight step indicators
        ['stepPlaced', 'stepPacked', 'stepShipped', 'stepDelivered'].forEach((stepId, index) => {
          const stepEl = document.getElementById(stepId);
          if (stepEl) {
            const stepVal = (index + 1) * 25;
            if (stepVal <= percent) {
              stepEl.style.color = 'var(--primary-neon)';
              stepEl.style.fontWeight = '700';
            } else {
              stepEl.style.color = 'var(--text-muted)';
            }
          }
        });

        if (trackItems) {
          trackItems.innerHTML = data.items.map(item => `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border-color);">
              <div style="display: flex; align-items: center; gap: 12px;">
                <img src="${item.base_image}" alt="${item.product_name}" style="width: 48px; height: 48px; object-fit: cover; border-radius: 6px;" />
                <div>
                  <div style="font-weight: 600;">${item.product_name}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted);">${Object.entries(item.attribute_values).map(([k,v]) => `${k}: ${v}`).join(' | ')}</div>
                </div>
              </div>
              <div>Qty: <strong>${item.quantity}</strong></div>
            </div>
          `).join('');
        }

      } else {
        if (trackResult) trackResult.style.display = 'none';
        App.showToast(data.message || 'Order not found', 'info');
      }
    } catch (err) {
      console.error('Tracking fetch error:', err);
    }
  }
});
