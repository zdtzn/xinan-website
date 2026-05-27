// 鑫安商贸 - 主交互逻辑

// 全局数据存储
let siteData = {
  config: null,
  categories: [],
  products: []
};

// 加载数据
async function loadData() {
  try {
    const [config, categories, products] = await Promise.all([
      fetch('data/config.json').then(r => r.json()),
      fetch('data/categories.json').then(r => r.json()),
      fetch('data/products.json').then(r => r.json())
    ]);

    siteData.config = config;
    siteData.categories = categories;
    siteData.products = products;

    return siteData;
  } catch (error) {
    console.error('加载数据失败:', error);
    return null;
  }
}

// 导航栏功能
function initNavbar() {
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      menuToggle.classList.toggle('active');
    });

    // 点击链接后关闭菜单
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.classList.remove('active');
      });
    });
  }

  // 滚动时改变导航栏样式
  window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
      if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
      } else {
        navbar.style.boxShadow = 'var(--shadow)';
      }
    }
  });
}

// Banner轮播
function initBanner() {
  const slider = document.querySelector('.banner-slider');
  const dots = document.querySelectorAll('.banner-dot');
  const prevBtn = document.querySelector('.banner-arrow.prev');
  const nextBtn = document.querySelector('.banner-arrow.next');

  if (!slider || dots.length === 0) return;

  let currentSlide = 0;
  const totalSlides = dots.length;
  let autoPlayInterval;

  function goToSlide(index) {
    currentSlide = index;
    slider.style.transform = `translateX(-${currentSlide * 100}%)`;

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % totalSlides);
  }

  function prevSlide() {
    goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
  }

  function startAutoPlay() {
    autoPlayInterval = setInterval(nextSlide, 4000);
  }

  function stopAutoPlay() {
    clearInterval(autoPlayInterval);
  }

  // 点击事件
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      goToSlide(index);
      stopAutoPlay();
      startAutoPlay();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      stopAutoPlay();
      startAutoPlay();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      stopAutoPlay();
      startAutoPlay();
    });
  }

  // 鼠标悬停暂停
  slider.addEventListener('mouseenter', stopAutoPlay);
  slider.addEventListener('mouseleave', startAutoPlay);

  // 触摸滑动支持
  let touchStartX = 0;
  let touchEndX = 0;

  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    stopAutoPlay();
  });

  slider.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    startAutoPlay();
  });

  startAutoPlay();
}

// 渲染分类卡片
function renderCategories(categories) {
  const container = document.getElementById('categories-grid');
  if (!container) return;

  container.innerHTML = categories.map(cat => `
    <a href="products.html?category=${cat.id}" class="category-card">
      <div class="category-icon">${cat.icon}</div>
      <h3>${cat.name}</h3>
      <p>${cat.description}</p>
    </a>
  `).join('');
}

// 渲染产品卡片
function renderProducts(products, containerId, limit = 8) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const displayProducts = limit ? products.slice(0, limit) : products;

  container.innerHTML = displayProducts.map(product => `
    <a href="product-detail.html?id=${product.id}" class="product-card">
      <div class="product-image">
        <div style="width:100%;height:100%;background:linear-gradient(135deg,#FFE5B4,#FFD700);display:flex;align-items:center;justify-content:center;font-size:40px;">${getCategoryIcon(product.category)}</div>
        <div class="product-badge">
          ${product.isHot ? '<span class="badge badge-hot">热销</span>' : ''}
          ${product.isNew ? '<span class="badge badge-new">新品</span>' : ''}
        </div>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <div class="product-meta">
          <span class="product-price">${product.price}</span>
          <span class="product-min-order">${product.minOrder}</span>
        </div>
        <button class="product-btn" onclick="event.preventDefault();showWechatModal()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
          </svg>
          微信咨询批发价
        </button>
      </div>
    </a>
  `).join('');
}

// 获取分类图标
function getCategoryIcon(categoryId) {
  const icons = {
    chips: '🍿',
    spicy: '🌶️',
    jelly: '🍬',
    gift: '🎁',
    nostalgic: '🕰️',
    trending: '🔥'
  };
  return icons[categoryId] || '🍪';
}

// 显示微信弹窗
function showWechatModal() {
  const modal = document.getElementById('wechat-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

// 关闭弹窗
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// 初始化弹窗事件
function initModals() {
  // 点击遮罩关闭
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // 关闭按钮
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });
}

// 获取URL参数
function getUrlParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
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

// 初始化首页
async function initHomePage() {
  const data = await loadData();
  if (!data) return;

  // 渲染分类
  renderCategories(data.categories);

  // 渲染热销产品
  const hotProducts = data.products.filter(p => p.isHot);
  renderProducts(hotProducts, 'hot-products', 4);

  // 渲染新品推荐
  const newProducts = data.products.filter(p => p.isNew);
  renderProducts(newProducts, 'new-products', 4);

  // 更新联系方式
  updateContactInfo(data.config);
}

// 更新联系方式
function updateContactInfo(config) {
  if (!config) return;

  const phoneElements = document.querySelectorAll('.phone-number');
  phoneElements.forEach(el => el.textContent = config.phone);

  const wechatElements = document.querySelectorAll('.wechat-id');
  wechatElements.forEach(el => el.textContent = config.wechat);

  const emailElements = document.querySelectorAll('.email-address');
  emailElements.forEach(el => el.textContent = config.email);

  const addressElements = document.querySelectorAll('.address-text');
  addressElements.forEach(el => el.textContent = config.address);
}

// 初始化产品页面
async function initProductsPage() {
  const data = await loadData();
  if (!data) return;

  const category = getUrlParam('category');

  // 渲染筛选按钮
  renderFilterButtons(data.categories, category);

  // 渲染产品
  filterAndRenderProducts(data.products, category);

  // 更新联系方式
  updateContactInfo(data.config);
}

// 渲染筛选按钮
function renderFilterButtons(categories, activeCategory) {
  const container = document.getElementById('filter-bar');
  if (!container) return;

  const allBtn = `<button class="filter-btn ${!activeCategory ? 'active' : ''}" data-category="all">全部产品</button>`;
  const categoryBtns = categories.map(cat =>
    `<button class="filter-btn ${activeCategory === cat.id ? 'active' : ''}" data-category="${cat.id}">${cat.icon} ${cat.name}</button>`
  ).join('');

  container.innerHTML = allBtn + categoryBtns;

  // 添加点击事件
  container.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const selectedCategory = btn.dataset.category;
      if (selectedCategory === 'all') {
        filterAndRenderProducts(data.products, null);
      } else {
        filterAndRenderProducts(data.products, selectedCategory);
      }
    });
  });
}

// 筛选并渲染产品
function filterAndRenderProducts(products, category) {
  const filtered = category
    ? products.filter(p => p.category === category)
    : products;

  renderProducts(filtered, 'products-grid', 0);
}

// 初始化产品详情页
async function initProductDetailPage() {
  const data = await loadData();
  if (!data) return;

  const productId = getUrlParam('id');
  if (!productId) {
    window.location.href = 'products.html';
    return;
  }

  const product = data.products.find(p => p.id === parseInt(productId));
  if (!product) {
    window.location.href = 'products.html';
    return;
  }

  renderProductDetail(product);

  // 渲染相关产品
  const relatedProducts = data.products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  renderProducts(relatedProducts, 'related-products', 4);

  // 更新联系方式
  updateContactInfo(data.config);
}

// 渲染产品详情
function renderProductDetail(product) {
  const container = document.getElementById('product-detail');
  if (!container) return;

  container.innerHTML = `
    <div class="product-detail-grid">
      <div class="product-gallery">
        <div style="width:100%;height:100%;background:linear-gradient(135deg,#FFE5B4,#FFD700);display:flex;align-items:center;justify-content:center;font-size:80px;">${getCategoryIcon(product.category)}</div>
      </div>
      <div class="product-detail-info">
        <h1>${product.name}</h1>
        <div class="product-detail-price">${product.price}</div>
        <p class="product-min-order">起批量：${product.minOrder}</p>
        <div class="product-detail-desc">${product.description}</div>
        <div class="product-features">
          <h3>产品特点</h3>
          <div class="features-list">
            ${product.features.map(f => `<div class="feature-item">${f}</div>`).join('')}
          </div>
        </div>
        <div class="product-actions">
          <button class="btn-wechat" onclick="showWechatModal()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            微信咨询批发价
          </button>
          <a href="tel:400-888-8888" class="btn-call">电话咨询</a>
        </div>
      </div>
    </div>
  `;
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initModals();

  // 根据页面类型初始化
  const page = document.body.dataset.page;
  switch (page) {
    case 'home':
      initHomePage();
      initBanner();
      break;
    case 'products':
      initProductsPage();
      break;
    case 'product-detail':
      initProductDetailPage();
      break;
  }
});
