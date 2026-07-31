document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 1;

  let currentProduct = null;
  let selectedAttributes = {};
  let currentVariant = null;
  let quantity = 1;

  const mainImg = document.getElementById('mainImg');
  const prodTitle = document.getElementById('prodTitle');
  const prodBrand = document.getElementById('prodBrand');
  const prodCategory = document.getElementById('prodCategory');
  const prodPrice = document.getElementById('prodPrice');
  const stockBadge = document.getElementById('stockBadge');
  const variantContainer = document.getElementById('variantSelectors');
  const qtyVal = document.getElementById('qtyVal');
  const btnMinus = document.getElementById('btnMinus');
  const btnPlus = document.getElementById('btnPlus');
  const btnAddToCart = document.getElementById('btnAddToCart');
  const btnBuyNow = document.getElementById('btnBuyNow');
  const descContent = document.getElementById('tabDesc');

  try {
    const res = await fetch(`/api/products/${productId}`);
    const data = await res.json();
    if (!data.success || !data.product) return;

    currentProduct = data.product;

    // Render basic info
    if (prodTitle) prodTitle.textContent = currentProduct.name;
    if (prodBrand) prodBrand.textContent = currentProduct.brand;
    if (prodCategory) prodCategory.textContent = currentProduct.category_name;
    if (mainImg) mainImg.src = currentProduct.base_image;
    if (descContent) descContent.textContent = currentProduct.description;

    // Build attribute selector groups
    const attributeKeys = currentProduct.attributes.map(a => a.name);
    
    // Default select first variant
    if (currentProduct.variants.length > 0) {
      currentVariant = currentProduct.variants[0];
      selectedAttributes = { ...currentVariant.attribute_values };
    }

    renderVariantSelectors(attributeKeys);
    updateVariantDisplay();

  } catch (err) {
    console.error('Error fetching product details:', err);
  }

  function renderVariantSelectors(attributeKeys) {
    if (!variantContainer) return;
    variantContainer.innerHTML = '';

    attributeKeys.forEach(key => {
      // Find unique values for this attribute across all variants
      const values = [...new Set(currentProduct.variants.map(v => v.attribute_values[key]).filter(Boolean))];
      if (values.length === 0) return;

      const group = document.createElement('div');
      group.className = 'selector-group';
      group.innerHTML = `
        <span class="selector-label">Select ${key}:</span>
        <div class="selector-pills">
          ${values.map(val => `
            <button class="pill-btn ${selectedAttributes[key] === val ? 'active' : ''}" data-key="${key}" data-val="${val}">
              ${val}
            </button>
          `).map(str => str).join('')}
        </div>
      `;
      variantContainer.appendChild(group);
    });

    // Pill click handler
    variantContainer.querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = e.target.getAttribute('data-key');
        const val = e.target.getAttribute('data-val');

        selectedAttributes[key] = val;

        // Update active class on siblings
        e.target.parentElement.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        findMatchingVariant();
      });
    });
  }

  function findMatchingVariant() {
    // Find variant matching selectedAttributes
    const matched = currentProduct.variants.find(v => {
      return Object.keys(selectedAttributes).every(key => v.attribute_values[key] === selectedAttributes[key]);
    });

    if (matched) {
      currentVariant = matched;
    } else {
      // Fallback to first variant if exact combo not found
      currentVariant = currentProduct.variants[0];
    }
    updateVariantDisplay();
  }

  function updateVariantDisplay() {
    if (!currentVariant) return;

    if (prodPrice) prodPrice.textContent = `₹${currentVariant.price.toLocaleString()}`;
    if (mainImg && currentVariant.image) mainImg.src = currentVariant.image;

    if (stockBadge) {
      if (currentVariant.stock > 0) {
        stockBadge.textContent = `In Stock (${currentVariant.stock} units available)`;
        stockBadge.style.color = 'var(--primary-neon)';
        if (btnAddToCart) btnAddToCart.disabled = false;
        if (btnBuyNow) btnBuyNow.disabled = false;
      } else {
        stockBadge.textContent = 'Out of Stock';
        stockBadge.style.color = '#ef4444';
        if (btnAddToCart) btnAddToCart.disabled = true;
        if (btnBuyNow) btnBuyNow.disabled = true;
      }
    }
  }

  // Stepper handlers
  if (btnMinus) {
    btnMinus.addEventListener('click', () => {
      if (quantity > 1) {
        quantity--;
        qtyVal.textContent = quantity;
      }
    });
  }

  if (btnPlus) {
    btnPlus.addEventListener('click', () => {
      if (currentVariant && quantity < currentVariant.stock) {
        quantity++;
        qtyVal.textContent = quantity;
      } else {
        App.showToast('Maximum available stock reached', 'info');
      }
    });
  }

  // Add to Cart
  if (btnAddToCart) {
    btnAddToCart.addEventListener('click', () => {
      if (!currentVariant) return;
      const attrLabel = Object.entries(currentVariant.attribute_values).map(([k,v]) => `${k}: ${v}`).join(' | ');
      App.addToCart(
        currentVariant.id,
        currentProduct.id,
        currentProduct.name,
        attrLabel,
        currentVariant.price,
        currentVariant.image || currentProduct.base_image,
        quantity
      );
    });
  }

  // Buy Now (Adds to cart & redirects directly to checkout)
  if (btnBuyNow) {
    btnBuyNow.addEventListener('click', () => {
      if (!currentVariant) return;
      const attrLabel = Object.entries(currentVariant.attribute_values).map(([k,v]) => `${k}: ${v}`).join(' | ');
      App.addToCart(
        currentVariant.id,
        currentProduct.id,
        currentProduct.name,
        attrLabel,
        currentVariant.price,
        currentVariant.image || currentProduct.base_image,
        quantity
      );
      window.location.href = '/checkout.html';
    });
  }

  // Tabbed Content Switcher
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });
});
