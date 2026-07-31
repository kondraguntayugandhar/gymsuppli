document.addEventListener('DOMContentLoaded', () => {
  const checkoutForm = document.getElementById('checkoutForm');
  const summaryItems = document.getElementById('summaryItems');
  const summarySubtotal = document.getElementById('summarySubtotal');
  const summaryDiscount = document.getElementById('summaryDiscount');
  const summaryTotal = document.getElementById('summaryTotal');
  const saveInfoCheck = document.getElementById('saveInfoCheck');

  // Input fields
  const fieldName = document.getElementById('name');
  const fieldEmail = document.getElementById('email');
  const fieldPhone = document.getElementById('phone');
  const fieldAddress = document.getElementById('address');
  const fieldCity = document.getElementById('city');
  const fieldPincode = document.getElementById('pincode');

  // Load saved cookie info if available
  const savedGuest = App.getCookie('gymsuppli_guest_info');
  if (savedGuest) {
    try {
      const parsed = JSON.parse(savedGuest);
      if (fieldName) fieldName.value = parsed.name || '';
      if (fieldEmail) fieldEmail.value = parsed.email || '';
      if (fieldPhone) fieldPhone.value = parsed.phone || '';
      if (fieldAddress) fieldAddress.value = parsed.address || '';
      if (fieldCity) fieldCity.value = parsed.city || '';
      if (fieldPincode) fieldPincode.value = parsed.pincode || '';
      if (saveInfoCheck) saveInfoCheck.checked = true;
    } catch(e){}
  }

  const cart = App.getCart();
  if (cart.length === 0) {
    window.location.href = '/cart.html';
    return;
  }

  let subtotal = 0;
  cart.forEach(item => {
    subtotal += item.price * item.quantity;
  });

  const couponData = JSON.parse(sessionStorage.getItem('gymsuppli_coupon') || '{}');
  const discount = couponData.discount || 0;
  const finalTotal = Math.max(0, subtotal - discount);

  if (summaryItems) {
    summaryItems.innerHTML = cart.map(item => `
      <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 0.9rem;">
        <div>
          <span>${item.name} (${item.quantity}x)</span>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${item.variantLabel}</div>
        </div>
        <span style="font-weight: 600;">₹${(item.price * item.quantity).toLocaleString()}</span>
      </div>
    `).join('');
  }

  if (summarySubtotal) summarySubtotal.textContent = `₹${subtotal.toLocaleString()}`;
  if (summaryDiscount) summaryDiscount.textContent = `-₹${discount.toLocaleString()}`;
  if (summaryTotal) summaryTotal.textContent = `₹${finalTotal.toLocaleString()}`;

  // Form Validation & Submission
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Clear previous error states
      document.querySelectorAll('.form-error').forEach(el => el.style.display = 'none');

      let isValid = true;
      const name = fieldName.value.trim();
      const email = fieldEmail.value.trim();
      const phone = fieldPhone.value.trim();
      const address = fieldAddress.value.trim();
      const city = fieldCity.value.trim();
      const pincode = fieldPincode.value.trim();
      const payment_method = document.querySelector('input[name="payment_method"]:checked')?.value || 'COD';

      if (!name) { document.getElementById('errName').style.display = 'block'; isValid = false; }
      if (!email || !email.includes('@')) { document.getElementById('errEmail').style.display = 'block'; isValid = false; }
      if (!phone || phone.length < 10) { document.getElementById('errPhone').style.display = 'block'; isValid = false; }
      if (!address) { document.getElementById('errAddress').style.display = 'block'; isValid = false; }
      if (!city) { document.getElementById('errCity').style.display = 'block'; isValid = false; }
      if (!pincode || pincode.length < 6) { document.getElementById('errPincode').style.display = 'block'; isValid = false; }

      if (!isValid) return;

      // Save cookie if requested
      if (saveInfoCheck && saveInfoCheck.checked) {
        App.setCookie('gymsuppli_guest_info', JSON.stringify({ name, email, phone, address, city, pincode }), 60);
      }

      const itemsPayload = cart.map(i => ({ variant_id: i.variantId, quantity: i.quantity }));

      const orderPayload = {
        name,
        email,
        phone,
        address,
        city,
        pincode,
        payment_method,
        coupon_code: couponData.code || null,
        items: itemsPayload
      };

      // Mock Razorpay Modal trigger if selected
      if (payment_method === 'Razorpay') {
        App.showToast('Opening Razorpay Payment Gateway...', 'info');
        setTimeout(() => {
          placeOrder(orderPayload);
        }, 1200);
      } else {
        placeOrder(orderPayload);
      }
    });
  }

  async function placeOrder(orderPayload) {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();
      if (data.success) {
        App.saveCart([]); // Clear cart
        sessionStorage.removeItem('gymsuppli_coupon');
        window.location.href = `/confirmation.html?id=${data.order.order_uid}&email=${encodeURIComponent(data.order.email)}`;
      } else {
        App.showToast(data.message, 'info');
      }
    } catch (err) {
      console.error('Order placement error:', err);
      App.showToast('Order processing failed. Please try again.', 'info');
    }
  }
});
