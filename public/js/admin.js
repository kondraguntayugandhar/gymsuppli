document.addEventListener('DOMContentLoaded', () => {
  const loginSection = document.getElementById('loginSection');
  const adminDashboard = document.getElementById('adminDashboard');
  const adminLoginForm = document.getElementById('adminLoginForm');
  const btnExportCsv = document.getElementById('btnExportCsv');
  const changePasswordForm = document.getElementById('changePasswordForm');

  const token = localStorage.getItem('gymsuppli_admin_token');
  if (token) {
    showDashboard();
  } else {
    showLogin();
  }

  function showLogin() {
    if (loginSection) loginSection.style.display = 'block';
    if (adminDashboard) adminDashboard.style.display = 'none';
  }

  function showDashboard() {
    if (loginSection) loginSection.style.display = 'none';
    if (adminDashboard) adminDashboard.style.display = 'block';
    loadDashboardMetrics();
    loadProducts();
    loadOrders();
    loadCoupons();
  }

  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('adminUser').value.trim();
      const password = document.getElementById('adminPass').value.trim();

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (data.success) {
          localStorage.setItem('gymsuppli_admin_token', data.token);
          App.showToast('Login successful!');
          showDashboard();
        } else {
          App.showToast(data.message, 'info');
        }
      } catch (err) {
        console.error('Login error:', err);
      }
    });
  }

  const logoutBtn = document.getElementById('adminLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('gymsuppli_admin_token');
      showLogin();
    });
  }

  // Change Password Handler
  if (changePasswordForm) {
    changePasswordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentPassword = document.getElementById('currentPassword').value;
      const newPassword = document.getElementById('newPassword').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      if (newPassword !== confirmPassword) {
        return App.showToast('New passwords do not match', 'info');
      }

      try {
        const res = await fetch('/api/admin/change-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}`
          },
          body: JSON.stringify({ currentPassword, newPassword })
        });
        const data = await res.json();
        if (data.success) {
          App.showToast(data.message, 'success');
          changePasswordForm.reset();
        } else {
          App.showToast(data.message || 'Failed to change password', 'info');
        }
      } catch (err) {
        console.error('Password change error:', err);
        App.showToast('Error changing password', 'info');
      }
    });
  }

  // CSV Export Handler
  if (btnExportCsv) {
    btnExportCsv.addEventListener('click', async () => {
      try {
        const res = await fetch('/api/admin/orders/export', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` }
        });
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `gymsuppli_orders_${Date.now()}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {
        console.error('CSV Export error:', err);
        App.showToast('Failed to export CSV', 'info');
      }
    });
  }

  // Dashboard API load
  async function loadDashboardMetrics() {
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        document.getElementById('metricOrders').textContent = data.metrics.totalOrders;
        document.getElementById('metricRevenue').textContent = `₹${data.metrics.totalRevenue.toLocaleString()}`;
        document.getElementById('metricStock').textContent = data.metrics.lowStockCount;

        const lowStockTable = document.getElementById('lowStockTable');
        if (lowStockTable) {
          lowStockTable.innerHTML = data.lowStockVariants.map(v => `
            <tr>
              <td>${v.product_name}</td>
              <td>${Object.entries(v.attribute_values).map(([k, val]) => `${k}: ${val}`).join(' | ')}</td>
              <td><span style="color: #ef4444; font-weight: 700;">${v.stock} units</span></td>
              <td>₹${v.price}</td>
            </tr>
          `).join('');
        }
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  }

  // Load Products
  async function loadProducts() {
    try {
      const res = await fetch('/api/admin/products', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        const prodTable = document.getElementById('adminProdTable');
        if (prodTable) {
          prodTable.innerHTML = data.products.map(p => `
            <tr>
              <td>#${p.id}</td>
              <td><strong>${p.name}</strong></td>
              <td>${p.brand}</td>
              <td>${p.category_name || 'N/A'}</td>
              <td>${p.variants.length} Variant(s)</td>
              <td>
                <button class="btn btn-secondary" style="padding: 4px 10px; font-size: 0.8rem;" onclick="deleteProduct(${p.id})">Delete</button>
              </td>
            </tr>
          `).join('');
        }
      }
    } catch (err) {
      console.error('Products load error:', err);
    }
  }

  window.deleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        App.showToast(data.message);
        loadProducts();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  // Add Product Form with Image File Upload
  const addProdForm = document.getElementById('addProdForm');
  if (addProdForm) {
    addProdForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('newProdName').value.trim();
      const brand = document.getElementById('newProdBrand').value.trim();
      const category_id = document.getElementById('newProdCategory').value;
      const description = document.getElementById('newProdDesc').value.trim();
      const fileInput = document.getElementById('newProdImageFile');

      const attrKey = document.getElementById('newAttrKey').value.trim() || 'Weight';
      const attrVal = document.getElementById('newAttrVal').value.trim() || '500g';
      const price = parseFloat(document.getElementById('newVarPrice').value);
      const stock = parseInt(document.getElementById('newVarStock').value);
      const sku = document.getElementById('newVarSku').value.trim();

      let base_image = '/images/creatine.jpg';

      // Upload file if selected
      if (fileInput && fileInput.files.length > 0) {
        const formData = new FormData();
        formData.append('image', fileInput.files[0]);

        try {
          const uploadRes = await fetch('/api/admin/upload', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` },
            body: formData
          });
          const uploadData = await uploadRes.json();
          if (uploadData.success) {
            base_image = uploadData.imageUrl;
          }
        } catch (err) {
          console.error('Image upload error:', err);
        }
      }

      const payload = {
        name,
        brand,
        category_id,
        description,
        base_image,
        variants: [{
          attribute_values: { [attrKey]: attrVal },
          price,
          stock,
          sku: sku || 'SKU-' + Date.now(),
          image: base_image
        }]
      };

      try {
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}`
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          App.showToast('Product added successfully!');
          addProdForm.reset();
          loadProducts();
        } else {
          App.showToast(data.message, 'info');
        }
      } catch (err) {
        console.error('Add product error:', err);
      }
    });
  }

  // Load Orders
  async function loadOrders() {
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        const orderTable = document.getElementById('adminOrderTable');
        if (orderTable) {
          orderTable.innerHTML = data.orders.map(o => `
            <tr>
              <td><strong>${o.order_uid}</strong></td>
              <td>${o.name}<br/><span style="font-size: 0.75rem; color: var(--text-muted);">${o.email}</span></td>
              <td>₹${o.total}</td>
              <td>
                <select class="sort-select" style="padding: 4px;" onchange="updateOrderStatus(${o.id}, this.value)">
                  <option value="Placed" ${o.status === 'Placed' ? 'selected' : ''}>Placed</option>
                  <option value="Packed" ${o.status === 'Packed' ? 'selected' : ''}>Packed</option>
                  <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                  <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                  <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
              </td>
              <td>${new Date(o.created_at).toLocaleDateString()}</td>
            </tr>
          `).join('');
        }
      }
    } catch (err) {
      console.error('Orders load error:', err);
    }
  }

  window.updateOrderStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        App.showToast(`Order #${data.order.order_uid} status changed to ${status}`);
        loadOrders();
      }
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  // Load Coupons
  async function loadCoupons() {
    try {
      const res = await fetch('/api/admin/coupons', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        const couponTable = document.getElementById('adminCouponTable');
        if (couponTable) {
          couponTable.innerHTML = data.coupons.map(c => `
            <tr>
              <td><strong>${c.code}</strong></td>
              <td>${c.discount_type === 'percent' ? c.value + '%' : '₹' + c.value}</td>
              <td>₹${c.min_order_value}</td>
              <td>${c.used_count} / ${c.usage_limit}</td>
              <td>
                <button class="btn btn-secondary" style="padding: 4px 10px; font-size: 0.8rem;" onclick="deleteCoupon(${c.id})">Delete</button>
              </td>
            </tr>
          `).join('');
        }
      }
    } catch (err) {
      console.error('Coupons load error:', err);
    }
  }

  window.deleteCoupon = async (id) => {
    if (!confirm('Delete coupon?')) return;
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        App.showToast(data.message);
        loadCoupons();
      }
    } catch (err) {
      console.error('Coupon delete error:', err);
    }
  };

  const addCouponForm = document.getElementById('addCouponForm');
  if (addCouponForm) {
    addCouponForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('couponCode').value.trim();
      const discount_type = document.getElementById('couponType').value;
      const value = parseFloat(document.getElementById('couponValue').value);
      const min_order_value = parseFloat(document.getElementById('couponMinVal').value || 0);

      try {
        const res = await fetch('/api/admin/coupons', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('gymsuppli_admin_token')}`
          },
          body: JSON.stringify({ code, discount_type, value, min_order_value })
        });
        const data = await res.json();
        if (data.success) {
          App.showToast('Coupon created!');
          addCouponForm.reset();
          loadCoupons();
        } else {
          App.showToast(data.message, 'info');
        }
      } catch (err) {
        console.error('Add coupon error:', err);
      }
    });
  }

  // Admin Tab Switcher
  const adminTabs = document.querySelectorAll('.admin-tab');
  const adminViews = document.querySelectorAll('.admin-view');
  adminTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-target');
      adminTabs.forEach(t => t.classList.remove('active'));
      adminViews.forEach(v => v.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });
});
