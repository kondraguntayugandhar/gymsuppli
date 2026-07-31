// Common Client Logic (Navbar, Cart Counter, Toast, Cookies, Search, Newsletter, Config & Analytics)

const App = {
  config: null,

  async loadConfig() {
    try {
      const res = await fetch('/api/config');
      const data = await res.json();
      if (data.success) {
        this.config = data;
        this.renderFooterDetails();
        this.initAnalytics();
      }
    } catch (err) {
      console.error('Config fetch error:', err);
    }
  },

  renderFooterDetails() {
    const fssaiEl = document.querySelectorAll('.fssai-display');
    const fssaiVal = this.config?.fssai || '10020022001482';
    fssaiEl.forEach(el => {
      el.textContent = `FSSAI Lic No: ${fssaiVal}`;
    });
  },

  initAnalytics() {
    if (this.config?.gaMeasurementId) {
      const gaScript = document.createElement('script');
      gaScript.async = true;
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${this.config.gaMeasurementId}`;
      document.head.appendChild(gaScript);

      window.dataLayer = window.dataLayer || [];
      function gtag() { dataLayer.push(arguments); }
      gtag('js', new Date());
      gtag('config', this.config.gaMeasurementId);
    }

    if (this.config?.metaPixelId) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments)
        };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
        n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s)
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', this.config.metaPixelId);
      fbq('track', 'PageView');
    }
  },

  getCart() {
    return JSON.parse(localStorage.getItem('gymsuppli_cart') || '[]');
  },

  saveCart(cart) {
    localStorage.setItem('gymsuppli_cart', JSON.stringify(cart));
    this.updateCartBadge();
  },

  addToCart(variantId, productId, name, variantLabel, price, image, quantity = 1) {
    const cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.variantId === variantId);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        variantId,
        productId,
        name,
        variantLabel,
        price,
        image,
        quantity
      });
    }

    this.saveCart(cart);
    this.showToast(`Added "${name}" (${variantLabel}) to your cart!`);
  },

  removeFromCart(variantId) {
    let cart = this.getCart();
    cart = cart.filter(item => item.variantId !== variantId);
    this.saveCart(cart);
    this.showToast('Item removed from cart', 'info');
  },

  updateCartBadge() {
    const cart = this.getCart();
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
      badge.textContent = totalCount;
      badge.style.display = totalCount > 0 ? 'flex' : 'none';
    });
  },

  showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = type === 'success' ? '⚡' : 'ℹ️';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  setCookie(name, value, days = 30) {
    const d = new Date();
    d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/;SameSite=Lax;Secure`;
  },

  getCookie(name) {
    const cname = name + '=';
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i].trim();
      if (c.indexOf(cname) === 0) return c.substring(cname.length, c.length);
    }
    return '';
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.loadConfig();
  App.updateCartBadge();

  // Search input in navbar listener
  const navSearchForm = document.getElementById('navSearchForm');
  if (navSearchForm) {
    navSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const queryInput = document.getElementById('navSearchInput');
      const query = queryInput ? queryInput.value.trim() : '';
      if (query) {
        window.location.href = `/category.html?search=${encodeURIComponent(query)}`;
      }
    });
  }

  // Newsletter submission listener
  const newsForm = document.getElementById('newsletterForm');
  if (newsForm) {
    newsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('newsEmail');
      const email = emailInput ? emailInput.value.trim() : '';
      if (!email) return;

      try {
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (data.success) {
          App.showToast(data.message);
          newsForm.reset();
        } else {
          App.showToast(data.message, 'info');
        }
      } catch (err) {
        console.error('Newsletter error:', err);
      }
    });
  }
});
