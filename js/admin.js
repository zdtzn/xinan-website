// 鑫安商贸 - 后台管理逻辑

// 数据存储（使用localStorage模拟后端）
const ADMIN_STORAGE_KEY = 'xinan_admin_data';

// 初始化数据
function getAdminData() {
  const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }

  // 默认数据
  return {
    products: [],
    categories: [],
    config: {
      siteName: '鑫安商贸',
      siteSubtitle: '休闲零食批发 · 品质之选',
      phone: '400-888-8888',
      wechat: 'xinan_trade',
      email: 'contact@xinan.com',
      address: '广东省广州市白云区食品批发市场A区88号',
      aboutText: '鑫安商贸成立于2015年，专注休闲零食批发领域十余年。',
      banners: [],
      qrcode: ''
    },
    images: []
  };
}

// 保存数据
function saveAdminData(data) {
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data));
  showToast('保存成功');
}

// 初始化后台页面
async function initAdminPage() {
  // 加载初始数据
  await loadInitialData();

  // 渲染统计信息
  renderStats();

  // 绑定导航事件
  initAdminNav();

  // 绑定表单事件
  initForms();

  // 加载产品列表
  renderProductsTable();

  // 加载分类列表
  renderCategoriesTable();

  // 加载配置
  loadConfigForm();
}

// 加载初始数据
async function loadInitialData() {
  const data = getAdminData();

  if (data.products.length === 0) {
    try {
      const [products, categories, config] = await Promise.all([
        fetch('data/products.json').then(r => r.json()),
        fetch('data/categories.json').then(r => r.json()),
        fetch('data/config.json').then(r => r.json())
      ]);

      data.products = products;
      data.categories = categories;
      data.config = config;
      saveAdminData(data);
    } catch (error) {
      console.error('加载初始数据失败:', error);
    }
  }
}

// 渲染统计信息
function renderStats() {
  const data = getAdminData();

  document.getElementById('stat-products').textContent = data.products.length;
  document.getElementById('stat-categories').textContent = data.categories.length;
  document.getElementById('stat-hot').textContent = data.products.filter(p => p.isHot).length;
  document.getElementById('stat-new').textContent = data.products.filter(p => p.isNew).length;
}

// 初始化导航
function initAdminNav() {
  const navLinks = document.querySelectorAll('.admin-nav a');
  const sections = document.querySelectorAll('.admin-section');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.section;

      // 更新导航状态
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // 显示对应区域
      sections.forEach(section => {
        section.style.display = section.id === target ? 'block' : 'none';
      });
    });
  });
}

// 渲染产品表格
function renderProductsTable() {
  const data = getAdminData();
  const tbody = document.getElementById('products-tbody');

  if (!tbody) return;

  tbody.innerHTML = data.products.map(product => `
    <tr>
      <td>${product.id}</td>
      <td>${product.name}</td>
      <td>${getCategoryName(product.category)}</td>
      <td>${product.price}</td>
      <td>
        ${product.isHot ? '<span class="badge badge-hot">热销</span>' : ''}
        ${product.isNew ? '<span class="badge badge-new">新品</span>' : ''}
      </td>
      <td>
        <div class="table-actions">
          <button class="btn-sm btn-edit" onclick="editProduct(${product.id})">编辑</button>
          <button class="btn-sm btn-delete" onclick="deleteProduct(${product.id})">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// 获取分类名称
function getCategoryName(categoryId) {
  const data = getAdminData();
  const category = data.categories.find(c => c.id === categoryId);
  return category ? category.name : categoryId;
}

// 渲染分类表格
function renderCategoriesTable() {
  const data = getAdminData();
  const tbody = document.getElementById('categories-tbody');

  if (!tbody) return;

  tbody.innerHTML = data.categories.map(category => `
    <tr>
      <td>${category.id}</td>
      <td>${category.icon} ${category.name}</td>
      <td>${category.description}</td>
      <td>
        <div class="table-actions">
          <button class="btn-sm btn-edit" onclick="editCategory('${category.id}')">编辑</button>
          <button class="btn-sm btn-delete" onclick="deleteCategory('${category.id}')">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// 加载配置表单
function loadConfigForm() {
  const data = getAdminData();
  const config = data.config;

  document.getElementById('config-siteName').value = config.siteName || '';
  document.getElementById('config-siteSubtitle').value = config.siteSubtitle || '';
  document.getElementById('config-phone').value = config.phone || '';
  document.getElementById('config-wechat').value = config.wechat || '';
  document.getElementById('config-email').value = config.email || '';
  document.getElementById('config-address').value = config.address || '';
  document.getElementById('config-aboutText').value = config.aboutText || '';
}

// 初始化表单
function initForms() {
  // 产品表单
  const productForm = document.getElementById('product-form');
  if (productForm) {
    productForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveProduct();
    });
  }

  // 分类表单
  const categoryForm = document.getElementById('category-form');
  if (categoryForm) {
    categoryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveCategory();
    });
  }

  // 配置表单
  const configForm = document.getElementById('config-form');
  if (configForm) {
    configForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveConfig();
    });
  }
}

// 保存产品
function saveProduct() {
  const data = getAdminData();
  const form = document.getElementById('product-form');
  const productId = document.getElementById('product-id').value;

  const product = {
    id: productId ? parseInt(productId) : Date.now(),
    name: document.getElementById('product-name').value,
    category: document.getElementById('product-category').value,
    price: document.getElementById('product-price').value,
    minOrder: document.getElementById('product-minOrder').value,
    description: document.getElementById('product-description').value,
    features: document.getElementById('product-features').value.split('\n').filter(f => f.trim()),
    images: [],
    isHot: document.getElementById('product-isHot').checked,
    isNew: document.getElementById('product-isNew').checked
  };

  if (productId) {
    // 更新
    const index = data.products.findIndex(p => p.id === parseInt(productId));
    if (index !== -1) {
      data.products[index] = product;
    }
  } else {
    // 新增
    data.products.push(product);
  }

  saveAdminData(data);
  renderProductsTable();
  renderStats();
  clearProductForm();
}

// 编辑产品
function editProduct(productId) {
  const data = getAdminData();
  const product = data.products.find(p => p.id === productId);

  if (!product) return;

  document.getElementById('product-id').value = product.id;
  document.getElementById('product-name').value = product.name;
  document.getElementById('product-category').value = product.category;
  document.getElementById('product-price').value = product.price;
  document.getElementById('product-minOrder').value = product.minOrder;
  document.getElementById('product-description').value = product.description;
  document.getElementById('product-features').value = product.features.join('\n');
  document.getElementById('product-isHot').checked = product.isHot;
  document.getElementById('product-isNew').checked = product.isNew;

  // 滚动到表单
  document.getElementById('product-form-section').scrollIntoView({ behavior: 'smooth' });
}

// 删除产品
function deleteProduct(productId) {
  if (!confirm('确定要删除这个产品吗？')) return;

  const data = getAdminData();
  data.products = data.products.filter(p => p.id !== productId);

  saveAdminData(data);
  renderProductsTable();
  renderStats();
}

// 清空产品表单
function clearProductForm() {
  document.getElementById('product-id').value = '';
  document.getElementById('product-form').reset();
}

// 保存分类
function saveCategory() {
  const data = getAdminData();
  const categoryId = document.getElementById('category-id').value;

  const category = {
    id: categoryId || document.getElementById('category-newId').value,
    name: document.getElementById('category-name').value,
    icon: document.getElementById('category-icon').value,
    description: document.getElementById('category-description').value,
    image: ''
  };

  if (categoryId) {
    // 更新
    const index = data.categories.findIndex(c => c.id === categoryId);
    if (index !== -1) {
      data.categories[index] = category;
    }
  } else {
    // 新增
    data.categories.push(category);
  }

  saveAdminData(data);
  renderCategoriesTable();
  renderStats();
  clearCategoryForm();
}

// 编辑分类
function editCategory(categoryId) {
  const data = getAdminData();
  const category = data.categories.find(c => c.id === categoryId);

  if (!category) return;

  document.getElementById('category-id').value = category.id;
  document.getElementById('category-newId').value = category.id;
  document.getElementById('category-newId').disabled = true;
  document.getElementById('category-name').value = category.name;
  document.getElementById('category-icon').value = category.icon;
  document.getElementById('category-description').value = category.description;

  // 滚动到表单
  document.getElementById('category-form-section').scrollIntoView({ behavior: 'smooth' });
}

// 删除分类
function deleteCategory(categoryId) {
  if (!confirm('确定要删除这个分类吗？')) return;

  const data = getAdminData();
  data.categories = data.categories.filter(c => c.id !== categoryId);

  saveAdminData(data);
  renderCategoriesTable();
  renderStats();
}

// 清空分类表单
function clearCategoryForm() {
  document.getElementById('category-id').value = '';
  document.getElementById('category-newId').value = '';
  document.getElementById('category-newId').disabled = false;
  document.getElementById('category-form').reset();
}

// 保存配置
function saveConfig() {
  const data = getAdminData();

  data.config = {
    ...data.config,
    siteName: document.getElementById('config-siteName').value,
    siteSubtitle: document.getElementById('config-siteSubtitle').value,
    phone: document.getElementById('config-phone').value,
    wechat: document.getElementById('config-wechat').value,
    email: document.getElementById('config-email').value,
    address: document.getElementById('config-address').value,
    aboutText: document.getElementById('config-aboutText').value
  };

  saveAdminData(data);
}

// 导出数据
function exportData() {
  const data = getAdminData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'xinan_data.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('数据导出成功');
}

// 导入数据
function importData(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      saveAdminData(data);
      renderProductsTable();
      renderCategoriesTable();
      renderStats();
      loadConfigForm();
      showToast('数据导入成功');
    } catch (error) {
      showToast('导入失败：文件格式错误', 'error');
    }
  };
  reader.readAsText(file);
}

// 显示提示消息
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 100);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page === 'admin') {
    initAdminPage();
  }
});
