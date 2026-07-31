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
  const relatedGrid = document.getElementById('relatedProductsGrid');

  try {
    const res = await fetch(`/api/products/${productId}`);
    const data = await res.json();
    if (!data.success || !data.product) return;

    currentProduct = data.product;

    // Dynamic SEO title & meta description
    document.title = `${currentProduct.name} (${currentProduct.brand}) — GymSuppli`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', `${currentProduct.name} by ${currentProduct.brand}. ${currentProduct.description.substring(0, 150)}...`);
    }

    // Dynamic schema.org JSON-LD structured data
    injectProductSchema(currentProduct);

    // Render basic info
    if (prodTitle) prodTitle.textContent = currentProduct.name;
    if (prodBrand) prodBrand.textContent = currentProduct.brand;
    if (prodCategory) prodCategory.textContent = currentProduct.category_name;
    if (mainImg) mainImg.src = currentProduct.base_image;
    if (descContent) descContent.textContent = currentProduct.description;

    // Build attribute selector groups
    const attributeKeys = currentProduct.attributes.map(a => a.name);

    if (currentProduct.variants.length > 0) {
      currentVariant = currentProduct.variants[0];
      selectedAttributes = { ...currentVariant.attribute_values };
    }

    renderVariantSelectors(attributeKeys);
    updateVariantDisplay();

    // Fetch related products
    loadRelatedProducts(productId);

  } catch (err) {
    console.error('Error fetching product details:', err);
  }

  function injectProductSchema(product) {
    const existing = document.getElementById('jsonLdProductSchema');
    if (existing) existing.remove();

    const minPrice = product.variants.length > 0 ? Math.min(...product.variants.map(v => v.price)) : 0;
    const schema = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": product.name,
      "image": [window.location.origin + product.base_image],
      "description": product.description,
      "brand": {
        "@type": "Brand",
        "name": product.brand
      },
      "offers": {
        "@type": "Offer",
        "url": window.location.href,
        "priceCurrency": "INR",
        "price": minPrice,
        "availability": "https://schema.org/InStock"
      }
    };

    const script = document.createElement('script');
    script.id = 'jsonLdProductSchema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  async function loadRelatedProducts(id) {
    if (!relatedGrid) return;
    try {
      const res = await fetch(`/api/products/${id}/related`);
      const data = await res.json();
      if (data.success && data.products.length > 0) {
        relatedGrid.innerHTML = data.products.map(p => `
          <div class="glass-panel" style="padding: 16px; display: flex; flex-direction: column; justify-content: space-between;">
            <img src="${p.base_image}" alt="${p.name}" style="width: 100%; height: 160px; object-fit: contain; border-radius: 8px; margin-bottom: 12px;" />
            <div>
              <div style="font-size: 0.75rem; color: var(--cyan-accent); font-weight: 600;">${p.brand}</div>
              <h4 style="font-size: 1rem; margin: 4px 0 8px;"><a href="/product.html?id=${p.id}" style="color: #fff; text-decoration: none;">${p.name}</a></h4>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
              <span style="font-weight: 700; color: var(--primary-neon);">₹${(p.min_price || 0).toLocaleString()}</span>
              <a href="/product.html?id=${p.id}" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;">View</a>
            </div>
          </div>
        `).join('');
      } else {
        relatedGrid.innerHTML = '<div style="color: var(--text-muted); font-size: 0.9rem;">No related products found in this category.</div>';
      }
    } catch(e) {
      console.error('Related products fetch error:', e);
    }
  }

  function renderVariantSelectors(attributeKeys) {
    if (!variantContainer) return;
    variantContainer.innerHTML = '';

    attributeKeys.forEach(key => {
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
          `).join('')}
        </div>
      `;
      variantContainer.appendChild(group);
    });

    variantContainer.querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = e.target.getAttribute('data-key');
        const val = e.target.getAttribute('data-val');

        selectedAttributes[key] = val;
        e.target.parentElement.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        findMatchingVariant();
      });
    });
  }

  function findMatchingVariant() {
    const matched = currentProduct.variants.find(v => {
      return Object.keys(selectedAttributes).every(key => v.attribute_values[key] === selectedAttributes[key]);
    });

    if (matched) {
      currentVariant = matched;
    } else {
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

  if (btnAddToCart) {
    btnAddToCart.addEventListener('click', () => {
      if (!currentVariant) return;
      const attrLabel = Object.entries(currentVariant.attribute_values).map(([k, v]) => `${k}: ${v}`).join(' | ');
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

  if (btnBuyNow) {
    btnBuyNow.addEventListener('click', () => {
      if (!currentVariant) return;
      const attrLabel = Object.entries(currentVariant.attribute_values).map(([k, v]) => `${k}: ${v}`).join(' | ');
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
