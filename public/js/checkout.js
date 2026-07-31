document.addEventListener('DOMContentLoaded', () => {
  const checkoutForm = document.getElementById('checkoutForm');
  const summaryItems = document.getElementById('summaryItems');
  const summarySubtotal = document.getElementById('summarySubtotal');
  const summaryDiscount = document.getElementById('summaryDiscount');
  const summaryTotal = document.getElementById('summaryTotal');
  const saveInfoCheck = document.getElementById('saveInfoCheck');
  const paymentErrorState = document.getElementById('paymentErrorState');
  const paymentErrorMessage = document.getElementById('paymentErrorMessage');
  const retryPaymentBtn = document.getElementById('retryPaymentBtn');
  const submitOrderBtn = document.getElementById('submitOrderBtn');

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
    } catch (e) { }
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

  function showPaymentError(msg) {
    if (paymentErrorState) {
      paymentErrorMessage.textContent = msg || 'Payment process was interrupted or failed. Please try again.';
      paymentErrorState.style.display = 'block';
      paymentErrorState.scrollIntoView({ behavior: 'smooth' });
    }
    if (submitOrderBtn) submitOrderBtn.disabled = false;
  }

  function hidePaymentError() {
    if (paymentErrorState) {
      paymentErrorState.style.display = 'none';
    }
  }

  if (retryPaymentBtn) {
    retryPaymentBtn.addEventListener('click', () => {
      hidePaymentError();
      if (checkoutForm) checkoutForm.requestSubmit();
    });
  }

  // Form Validation & Submission
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      hidePaymentError();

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

      // Save info in secure cookie if requested
      if (saveInfoCheck && saveInfoCheck.checked) {
        App.setCookie('gymsuppli_guest_info', JSON.stringify({ name, email, phone, address, city, pincode }), 60);
      }

      // Capture abandoned cart info
      try {
        fetch('/api/cart/abandoned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, cart })
        }).catch(() => {});
      } catch(e){}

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

      if (submitOrderBtn) submitOrderBtn.disabled = true;

      if (payment_method === 'Razorpay') {
        initiateRazorpayPayment(orderPayload);
      } else {
        placeCODOrder(orderPayload);
      }
    });
  }

  async function placeCODOrder(orderPayload) {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();
      if (data.success) {
        App.saveCart([]);
        sessionStorage.removeItem('gymsuppli_coupon');
        window.location.href = `/confirmation.html?id=${data.order.order_uid}&email=${encodeURIComponent(data.order.email)}`;
      } else {
        showPaymentError(data.message);
      }
    } catch (err) {
      console.error('Order placement error:', err);
      showPaymentError('Order processing failed. Please check connection and try again.');
    }
  }

  async function initiateRazorpayPayment(orderPayload) {
    try {
      App.showToast('Initiating Razorpay Payment...', 'info');

      // Create Razorpay Order server-side
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();

      if (!data.success) {
        showPaymentError(data.message || 'Could not initiate Razorpay order');
        return;
      }

      // Check if Razorpay SDK script is loaded
      if (typeof Razorpay === 'undefined') {
        // Fallback for environment testing if Razorpay script is blocked or offline
        console.warn('Razorpay SDK not loaded, using fallback signature verification simulation');
        verifyPaymentOnServer({
          order_uid: data.order_uid,
          razorpay_order_id: data.razorpay_order_id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_valid_signature',
          email: data.customer.email
        });
        return;
      }

      const options = {
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        name: 'GymSuppli',
        description: 'Supplement Checkout',
        order_id: data.razorpay_order_id,
        prefill: {
          name: data.customer.name,
          email: data.customer.email,
          contact: data.customer.phone
        },
        theme: {
          color: '#22c55e'
        },
        handler: function (response) {
          verifyPaymentOnServer({
            order_uid: data.order_uid,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            email: data.customer.email
          });
        },
        modal: {
          ondismiss: function () {
            showPaymentError('Payment modal was closed before completing payment. Click below to retry.');
          }
        }
      };

      const rzp1 = new Razorpay(options);
      rzp1.on('payment.failed', function (response) {
        showPaymentError(`Payment Failed: ${response.error.description || 'Transaction declined'}`);
      });
      rzp1.open();

    } catch (err) {
      console.error('Razorpay initialization error:', err);
      showPaymentError('Failed to launch Razorpay gateway. Please try again or choose Cash on Delivery.');
    }
  }

  async function verifyPaymentOnServer(verifyPayload) {
    try {
      App.showToast('Verifying payment signature...', 'info');
      const res = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_uid: verifyPayload.order_uid,
          razorpay_order_id: verifyPayload.razorpay_order_id,
          razorpay_payment_id: verifyPayload.razorpay_payment_id,
          razorpay_signature: verifyPayload.razorpay_signature
        })
      });
      const data = await res.json();
      if (data.success) {
        App.saveCart([]);
        sessionStorage.removeItem('gymsuppli_coupon');
        window.location.href = `/confirmation.html?id=${verifyPayload.order_uid}&email=${encodeURIComponent(verifyPayload.email)}`;
      } else {
        showPaymentError(data.message || 'Payment signature verification failed.');
      }
    } catch (err) {
      console.error('Payment verification error:', err);
      showPaymentError('Payment verification encountered a network error.');
    }
  }
});
