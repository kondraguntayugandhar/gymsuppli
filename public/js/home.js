document.addEventListener('DOMContentLoaded', async () => {
  const categoriesGrid = document.getElementById('categoriesGrid');
  const featuredGrid = document.getElementById('featuredGrid');

  // Fetch categories
  try {
    const resCat = await fetch('/api/categories');
    const dataCat = await resCat.json();
    if (dataCat.success && categoriesGrid) {
      categoriesGrid.innerHTML = dataCat.categories.map(cat => `
        <div class="glass-panel category-card" onclick="window.location.href='/category.html?category=${cat.slug}'">
          <div class="category-title">${cat.name}</div>
          <div class="category-desc">${cat.description}</div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Error fetching categories:', err);
  }

  // Fetch featured products
  try {
    const resProd = await fetch('/api/products');
    const dataProd = await resProd.json();
    if (dataProd.success && featuredGrid) {
      featuredGrid.innerHTML = dataProd.products.map(prod => {
        const defaultVar = prod.variants[0];
        const attrObj = JSON.parse(defaultVar.attribute_values);
        const attrLabel = Object.entries(attrObj).map(([k,v]) => `${k}: ${v}`).join(' | ');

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
    console.error('Error fetching featured products:', err);
  }
});
