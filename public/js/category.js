document.addEventListener('DOMContentLoaded', async () => {
  const shopGrid = document.getElementById('shopGrid');
  const sortSelect = document.getElementById('sortSelect');
  const priceRange = document.getElementById('priceRange');
  const priceVal = document.getElementById('priceVal');
  const catalogHeading = document.getElementById('catalogHeading');
  const navSearchInput = document.getElementById('navSearchInput');

  const urlParams = new URLSearchParams(window.location.search);
  const currentCategory = urlParams.get('category') || '';
  const searchParam = urlParams.get('search') || '';

  if (searchParam && navSearchInput) {
    navSearchInput.value = searchParam;
  }

  if (searchParam && catalogHeading) {
    catalogHeading.textContent = `Search Results for "${searchParam}"`;
  } else if (currentCategory && catalogHeading) {
    catalogHeading.textContent = `Category: ${currentCategory.replace('-', ' ').toUpperCase()}`;
  }

  async function loadProducts() {
    let url = `/api/products?category=${encodeURIComponent(currentCategory)}&search=${encodeURIComponent(searchParam)}`;
    if (sortSelect) url += `&sort=${sortSelect.value}`;
    if (priceRange) url += `&maxPrice=${priceRange.value}`;

    const selectedWeights = Array.from(document.querySelectorAll('.weight-check:checked')).map(c => c.value);
    if (selectedWeights.length > 0) url += `&weight=${encodeURIComponent(selectedWeights.join(','))}`;

    const selectedFlavours = Array.from(document.querySelectorAll('.flavour-check:checked')).map(c => c.value);
    if (selectedFlavours.length > 0) url += `&flavour=${encodeURIComponent(selectedFlavours.join(','))}`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.success && shopGrid) {
        if (data.products.length === 0) {
          shopGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 0; color: var(--text-muted);">
              <h3>No products found matching your active filters.</h3>
              <p>Try adjusting your search criteria or price range.</p>
            </div>
          `;
          return;
        }

        shopGrid.innerHTML = data.products.map(prod => {
          const defaultVar = prod.variants[0];
          const attrObj = JSON.parse(defaultVar.attribute_values);
          const attrLabel = Object.entries(attrObj).map(([k, v]) => `${k}: ${v}`).join(' | ');

          return `
            <div class="glass-panel product-card">
              <span class="product-badge">${prod.brand}</span>
              <img src="${prod.base_image}" alt="${prod.name}" class="product-img" />
              <div>
                <div class="product-brand">${prod.category_name}</div>
                <h3 class="product-name">${prod.name}</h3>
                <div class="product-price">₹${defaultVar.price.toLocaleString()}</div>
              </div>
              <div class="card-actions">
                <button class="btn btn-secondary" onclick="window.location.href='/product.html?id=${prod.id}'">View Details</button>
                <button class="btn btn-primary" onclick="App.addToCart(${defaultVar.id}, ${prod.id}, '${prod.name.replace(/'/g, "\\'")}', '${attrLabel}', ${defaultVar.price}, '${prod.base_image}')">
                  Add to Cart
                </button>
              </div>
            </div>
          `;
        }).join('');
      }
    } catch (err) {
      console.error('Error loading products:', err);
    }
  }

  if (sortSelect) sortSelect.addEventListener('change', loadProducts);
  if (priceRange) {
    priceRange.addEventListener('input', (e) => {
      priceVal.textContent = `₹${parseInt(e.target.value).toLocaleString()}`;
      loadProducts();
    });
  }

  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('weight-check') || e.target.classList.contains('flavour-check')) {
      loadProducts();
    }
  });

  loadProducts();
});
