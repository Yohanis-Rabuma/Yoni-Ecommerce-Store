import { useEffect, useState } from 'react'
import './App.css'

const initialProducts = [
  {
    id: 1,
    name: 'Wireless Headphones',
    category: 'Electronics',
    price: 89,
    icon: '🎧',
    badge: 'Popular',
    description: 'Enjoy clear sound and comfortable listening with these wireless headphones. Perfect for music, work and everyday use.',
  },
  {
    id: 2,
    name: 'Smart Watch',
    category: 'Accessories',
    price: 120,
    icon: '⌚',
    badge: 'New',
    description: 'Stay connected and keep track of your daily activities with this stylish smart watch.',
  },
  {
    id: 3,
    name: 'Running Sneakers',
    category: 'Fashion',
    price: 75,
    icon: '👟',
    badge: 'Sale',
    description: 'Comfortable and stylish sneakers designed for everyday walking, running and casual activities.',
  },
  {
    id: 4,
    name: 'Classic Backpack',
    category: 'Accessories',
    price: 55,
    icon: '🎒',
    badge: '',
    description: 'A practical backpack for carrying your everyday essentials to school, work or travel.',
  },
]

const categories = ['All', 'Electronics', 'Fashion', 'Accessories']

function readStorage(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return saved ?? fallback
  } catch {
    return fallback
  }
}

function App() {
  const [products, setProducts] = useState(() => {
    const saved = readStorage('yoni-products', initialProducts)
    return Array.isArray(saved) ? saved : initialProducts
  })

  const [cart, setCart] = useState(() => {
    const saved = readStorage('yoni-cart', [])
    return Array.isArray(saved) ? saved : []
  })

  const [orders, setOrders] = useState(() => {
    const saved = readStorage('yoni-orders', [])
    return Array.isArray(saved) ? saved : []
  })

  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false)
  const [isAdminOpen, setIsAdminOpen] = useState(false)

  // Admin Login States
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false)
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false)
  const [adminUsername, setAdminUsername] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminLoginError, setAdminLoginError] = useState('')

  const [adminTab, setAdminTab] = useState('orders')
  const [editingProductId, setEditingProductId] = useState(null)

  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Electronics',
    price: '',
    icon: '🛍️',
    badge: '',
    description: '',
  })

  const [orderSuccess, setOrderSuccess] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [lastOrder, setLastOrder] = useState(null)

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
  })
    // Save data to browser storage
  useEffect(() => {
    localStorage.setItem('yoni-products', JSON.stringify(products))
  }, [products])

  useEffect(() => {
    localStorage.setItem('yoni-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('yoni-orders', JSON.stringify(orders))
  }, [orders])

  // Admin Login
  const handleAdminLogin = (event) => {
    event.preventDefault()

    if (
      adminUsername === 'admin' &&
      adminPassword === 'Yoni@123'
    ) {
      setIsAdminAuthenticated(true)
      setIsAdminLoginOpen(false)
      setIsAdminOpen(true)
      setAdminLoginError('')
      setAdminUsername('')
      setAdminPassword('')
    } else {
      setAdminLoginError('Invalid username or password.')
    }
  }

  // Admin Logout
  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false)
    setIsAdminOpen(false)
    setIsAdminLoginOpen(false)
    setAdminTab('orders')
  }

  // Shopping Cart
  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...current, { ...product, quantity: 1 }]
    })
  }

  const increaseQuantity = (id) => {
    setCart((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    )
  }

  const decreaseQuantity = (id) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const removeFromCart = (id) => {
    setCart((current) => current.filter((item) => item.id !== id))
  }

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  // Search and Category Filter
  const filteredProducts = products.filter((product) => {
    const name = product.name.toLowerCase()
    const search = searchTerm.trim().toLowerCase()
    const category = product.category.toLowerCase()
    const selected = selectedCategory.toLowerCase()

    return (
      name.includes(search) &&
      (selected === 'all' || category === selected)
    )
  })

  // Customer Information
  const handleCustomerChange = (event) => {
    const { name, value } = event.target

    setCustomer((current) => ({
      ...current,
      [name]: value,
    }))
  }

  // Checkout
  const handleCheckout = (event) => {
    event.preventDefault()

    if (cart.length === 0) return

    const newOrder = {
      id: Date.now(),
      orderNumber: `YONI-${Date.now().toString().slice(-6)}`,
      customer: { ...customer },
      items: cart.map((item) => ({ ...item })),
      total: totalPrice,
      date: new Date().toISOString(),
      status: 'Received',
    }

    setOrders((current) => [newOrder, ...current])
    setLastOrder(newOrder)
    setCart([])
    setIsCheckoutOpen(false)
    setIsCartOpen(false)
    setOrderSuccess(true)

    setCustomer({
      name: '',
      phone: '',
      address: '',
    })
  }

  // Update Order Status
  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? { ...order, status: newStatus }
          : order
      )
    )
  }

  // Delete Order
  const deleteOrder = (orderId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this order?'
    )

    if (confirmed) {
      setOrders((current) =>
        current.filter((order) => order.id !== orderId)
      )
    }
  }

  // Reset Product Form
  const resetProductForm = () => {
    setProductForm({
      name: '',
      category: 'Electronics',
      price: '',
      icon: '🛍️',
      badge: '',
      description: '',
    })

    setEditingProductId(null)
  }

  // Product Form Changes
  const handleProductChange = (event) => {
    const { name, value } = event.target

    setProductForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  // Add or Update Product
  const saveProduct = (event) => {
    event.preventDefault()

    if (
      !productForm.name.trim() ||
      !productForm.price ||
      Number(productForm.price) <= 0
    ) {
      alert('Please enter a product name and valid price.')
      return
    }

    const productData = {
      ...productForm,
      name: productForm.name.trim(),
      price: Number(productForm.price),
    }

    if (editingProductId !== null) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingProductId
            ? { ...product, ...productData }
            : product
        )
      )
    } else {
      setProducts((current) => [
        ...current,
        {
          ...productData,
          id: Date.now(),
        },
      ])
    }

    resetProductForm()
  }

  // Edit Product
  const editProduct = (product) => {
    setProductForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      icon: product.icon,
      badge: product.badge || '',
      description: product.description || '',
    })

    setEditingProductId(product.id)
    setAdminTab('products')
  }

  // Delete Product
  const deleteProduct = (productId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (confirmed) {
      setProducts((current) =>
        current.filter((product) => product.id !== productId)
      )

      setCart((current) =>
        current.filter((item) => item.id !== productId)
      )
    }
  }

  // Admin Statistics
  const totalSales = orders
    .filter((order) => order.status !== 'Cancelled')
    .reduce((sum, order) => sum + order.total, 0)

  const totalOrders = orders.length

  const pendingOrders = orders.filter(
    (order) =>
      order.status === 'Received' ||
      order.status === 'Processing'
  ).length

  const formatDate = (date) => {
    return new Date(date).toLocaleString()
  }
    return (
    <div className="app">
      {/* Navigation */}
      <header className="navbar">
        <div className="nav-container">
          <a href="#home" className="logo">
            YONI<span>STORE</span>
          </a>

          <nav className="nav-links">
            <a href="#home">Home</a>
            <a href="#shop">Shop</a>
            <a href="#categories">Categories</a>
            <a href="#about">About</a>

            <button
              className="history-nav-button"
              onClick={() => setIsOrderHistoryOpen(true)}
            >
              My Orders
            </button>

            <button
              className="cart-nav-button"
              onClick={() => setIsCartOpen(true)}
            >
              🛒 Cart ({totalItems})
            </button>

            <button
              type="button"
              className="admin-nav-button"
              onClick={() => {
                setIsAdminLoginOpen(true)
                setAdminLoginError('')
              }}
            >
              ⚙️ Admin
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">WELCOME TO YONI STORE</span>

          <h1>
            Discover Your
            <span> Perfect Style</span>
          </h1>

          <p>
            Explore quality products, amazing deals and a better
            shopping experience.
          </p>

          <a href="#shop" className="hero-button">
            Explore Products →
          </a>
        </div>

        <div className="hero-visual">
          <div className="hero-circle">
            <span>🛍️</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section" id="categories">
        <div className="section-heading">
          <span>EXPLORE</span>
          <h2>Shop By Category</h2>
        </div>

        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category
                  ? 'category-button active'
                  : 'category-button'
              }
              onClick={() => {
                setSelectedCategory(category)
                document
                  .getElementById('shop')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="shop-section" id="shop">
        <div className="section-heading">
          <span>OUR COLLECTION</span>
          <h2>Featured Products</h2>
          <p>Find something special for your everyday life.</p>
        </div>

        <div className="shop-toolbar">
          <input
            type="search"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <span>{filteredProducts.length} products found</span>
        </div>

        <div className="products-grid">
          {filteredProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <button
                className="product-image"
                onClick={() => setSelectedProduct(product)}
              >
                <span>{product.icon}</span>

                {product.badge && (
                  <small className="product-badge">
                    {product.badge}
                  </small>
                )}
              </button>

              <div className="product-info">
                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <div className="product-bottom">
                  <strong>${Number(product.price).toFixed(2)}</strong>

                  <button
                    onClick={() => addToCart(product)}
                    className="add-cart-button"
                  >
                    Add to Cart +
                  </button>
                </div>

                <button
                  className="details-button"
                  onClick={() => setSelectedProduct(product)}
                >
                  View Details
                </button>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <p className="empty-products">
            No products found. Try another search.
          </p>
        )}
      </section>

      {/* About */}
      <section className="about-section" id="about">
        <div className="about-content">
          <span>ABOUT YONI STORE</span>
          <h2>Shopping Made Simple</h2>
          <p>
            YONI STORE is an online shopping demo designed to make
            discovering and ordering products simple and convenient.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <h2>YONI STORE</h2>
        <p>Quality products. Simple shopping.</p>
        <p>© {new Date().getFullYear()} YONI STORE. All rights reserved.</p>
      </footer>
            {/* Admin Login */}
      {isAdminLoginOpen && (
        <div
          className="modal-overlay"
          onClick={() => setIsAdminLoginOpen(false)}
        >
          <div
            className="modal-content admin-login-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setIsAdminLoginOpen(false)}
            >
              ×
            </button>

            <div className="admin-heading">
              <span>YONI STORE MANAGEMENT</span>
              <h2>Admin Login</h2>
              <p>Sign in to manage your online store.</p>
            </div>

            <form onSubmit={handleAdminLogin} className="admin-login-form">
              <label>Username</label>
              <input
                type="text"
                value={adminUsername}
                onChange={(event) => setAdminUsername(event.target.value)}
                placeholder="Enter admin username"
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(event) => setAdminPassword(event.target.value)}
                placeholder="Enter admin password"
                required
              />

              {adminLoginError && (
                <p className="admin-login-error">{adminLoginError}</p>
              )}

              <button type="submit" className="checkout-button">
                Login to Dashboard
              </button>
            </form>

            <p className="admin-login-note">
              Demo username: admin
              <br />
              Demo password: Yoni@123
            </p>
          </div>
        </div>
      )}

      {/* Shopping Cart */}
      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
          <div
            className="modal-content cart-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setIsCartOpen(false)}
            >
              ×
            </button>

            <h2>Your Shopping Cart</h2>

            {cart.length === 0 ? (
              <p className="empty-orders">Your cart is empty.</p>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <span className="cart-item-icon">{item.icon}</span>

                      <div className="cart-item-info">
                        <h3>{item.name}</h3>
                        <p>${Number(item.price).toFixed(2)}</p>

                        <div className="quantity-controls">
                          <button onClick={() => decreaseQuantity(item.id)}>
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button onClick={() => increaseQuantity(item.id)}>
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        className="remove-item"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <span>Total</span>
                  <strong>${totalPrice.toFixed(2)}</strong>
                </div>

                <button
                  className="checkout-button"
                  onClick={() => {
                    setIsCartOpen(false)
                    setIsCheckoutOpen(true)
                  }}
                >
                  Proceed to Checkout
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Checkout */}
      {isCheckoutOpen && (
        <div
          className="modal-overlay"
          onClick={() => setIsCheckoutOpen(false)}
        >
          <div
            className="modal-content checkout-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setIsCheckoutOpen(false)}
            >
              ×
            </button>

            <h2>Checkout</h2>
            <p>Enter your details to place your order.</p>

            <form onSubmit={handleCheckout} className="checkout-form">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={customer.name}
                onChange={handleCustomerChange}
                placeholder="Enter your full name"
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={customer.phone}
                onChange={handleCustomerChange}
                placeholder="Enter your phone number"
                required
              />

              <label>Delivery Address</label>
              <textarea
                name="address"
                value={customer.address}
                onChange={handleCustomerChange}
                placeholder="Enter your delivery address"
                required
              />

              <div className="cart-total">
                <span>Order Total</span>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>

              <button type="submit" className="checkout-button">
                Place Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Order Confirmation */}
      {orderSuccess && lastOrder && (
        <div className="modal-overlay">
          <div className="modal-content success-modal">
            <div className="success-icon">✓</div>

            <h2>Order Placed Successfully!</h2>
            <p>Thank you for shopping with YONI STORE.</p>

            <div className="success-details">
              <p>
                <strong>Customer:</strong> {lastOrder.customer.name}
              </p>

              <p>
                <strong>Order Number:</strong> {lastOrder.orderNumber}
              </p>

              <p>
                <strong>Total:</strong> ${lastOrder.total.toFixed(2)}
              </p>
            </div>

            <button
              className="checkout-button"
              onClick={() => setOrderSuccess(false)}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* Product Details */}
      {selectedProduct && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="modal-content product-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            <div className="product-detail-icon">
              {selectedProduct.icon}
            </div>

            <span className="product-category">
              {selectedProduct.category}
            </span>

            <h2>{selectedProduct.name}</h2>
            <p>{selectedProduct.description}</p>
            <h3>${Number(selectedProduct.price).toFixed(2)}</h3>

            <button
              className="checkout-button"
              onClick={() => {
                addToCart(selectedProduct)
                setSelectedProduct(null)
                setIsCartOpen(true)
              }}
            >
              Add to Cart
            </button>
          </div>
        </div>
      )}

      {/* Order History */}
      {isOrderHistoryOpen && (
        <div
          className="modal-overlay"
          onClick={() => setIsOrderHistoryOpen(false)}
        >
          <div
            className="modal-content order-history-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setIsOrderHistoryOpen(false)}
            >
              ×
            </button>

            <h2>My Orders</h2>

            {orders.length === 0 ? (
              <p className="empty-orders">
                You have not placed any orders yet.
              </p>
            ) : (
              <div className="order-history-list">
                {orders.map((order) => (
                  <div className="order-history-card" key={order.id}>
                    <div className="order-history-header">
                      <strong>{order.orderNumber}</strong>
                      <span className="order-status">{order.status}</span>
                    </div>

                    <p className="order-date">{formatDate(order.date)}</p>
                    <p className="order-customer">{order.customer.name}</p>

                    <div className="order-history-products">
                      {order.items.map((item) => (
                        <p key={item.id}>
                          {item.icon} {item.name} × {item.quantity}
                        </p>
                      ))}
                    </div>

                    <div className="order-history-total">
                      Total: ${Number(order.total).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
            {/* Admin Dashboard */}
      {isAdminOpen && isAdminAuthenticated && (
        <div
          className="modal-overlay admin-overlay"
          onClick={() => setIsAdminOpen(false)}
        >
          <div
            className="modal-content admin-dashboard"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setIsAdminOpen(false)}
            >
              ×
            </button>

            <div className="admin-heading">
              <span>YONI STORE MANAGEMENT</span>
              <h2>Admin Dashboard</h2>
              <p>Manage your store, products and customer orders.</p>
            </div>

            {/* Statistics */}
            <div className="admin-stats">
              <div className="admin-stat-card">
                <span>📦</span>
                <p>Total Orders</p>
                <h3>{totalOrders}</h3>
              </div>

              <div className="admin-stat-card">
                <span>💰</span>
                <p>Total Sales</p>
                <h3>${totalSales.toFixed(2)}</h3>
              </div>

              <div className="admin-stat-card">
                <span>🛍️</span>
                <p>Total Products</p>
                <h3>{products.length}</h3>
              </div>

              <div className="admin-stat-card">
                <span>⏳</span>
                <p>Pending Orders</p>
                <h3>{pendingOrders}</h3>
              </div>
            </div>

            {/* Admin Tabs */}
            <div className="admin-tabs">
              <button
                className={adminTab === 'orders' ? 'active' : ''}
                onClick={() => setAdminTab('orders')}
              >
                📦 Manage Orders
              </button>

              <button
                className={adminTab === 'products' ? 'active' : ''}
                onClick={() => setAdminTab('products')}
              >
                🛍️ Manage Products
              </button>
            </div>

            {/* Orders Management */}
            {adminTab === 'orders' && (
              <div className="admin-orders">
                <h3>Customer Orders</h3>

                {orders.length === 0 ? (
                  <p className="empty-orders">No customer orders yet.</p>
                ) : (
                  orders.map((order) => (
                    <div className="admin-order-card" key={order.id}>
                      <div className="admin-order-top">
                        <div>
                          <strong>{order.orderNumber}</strong>
                          <p>{formatDate(order.date)}</p>
                        </div>

                        <strong>${Number(order.total).toFixed(2)}</strong>
                      </div>

                      <div className="admin-customer-info">
                        <p><strong>Customer:</strong> {order.customer.name}</p>
                        <p><strong>Phone:</strong> {order.customer.phone}</p>
                        <p><strong>Address:</strong> {order.customer.address}</p>
                      </div>

                      <div className="admin-order-items">
                        {order.items.map((item) => (
                          <p key={item.id}>
                            {item.icon} {item.name} × {item.quantity}
                          </p>
                        ))}
                      </div>

                      <div className="admin-order-actions">
                        <label>Order Status</label>

                        <select
                          value={order.status}
                          onChange={(event) =>
                            updateOrderStatus(order.id, event.target.value)
                          }
                        >
                          <option value="Received">Received</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>

                        <button
                          className="admin-delete-button"
                          onClick={() => deleteOrder(order.id)}
                        >
                          Delete Order
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Products Management */}
            {adminTab === 'products' && (
              <div className="admin-products">
                <h3>
                  {editingProductId !== null
                    ? 'Edit Product'
                    : 'Add New Product'}
                </h3>

                <form
                  className="admin-product-form"
                  onSubmit={saveProduct}
                >
                  <label>Product Name</label>
                  <input
                    type="text"
                    name="name"
                    value={productForm.name}
                    onChange={handleProductChange}
                    placeholder="Enter product name"
                    required
                  />

                  <label>Category</label>
                  <select
                    name="category"
                    value={productForm.category}
                    onChange={handleProductChange}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Accessories">Accessories</option>
                  </select>

                  <label>Price ($)</label>
                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={productForm.price}
                    onChange={handleProductChange}
                    placeholder="Enter price"
                    required
                  />

                  <label>Product Icon (Emoji)</label>
                  <input
                    type="text"
                    name="icon"
                    value={productForm.icon}
                    onChange={handleProductChange}
                    placeholder="Example: 🎧"
                  />

                  <label>Product Badge</label>
                  <input
                    type="text"
                    name="badge"
                    value={productForm.badge}
                    onChange={handleProductChange}
                    placeholder="Example: New, Sale, Popular"
                  />

                  <label>Description</label>
                  <textarea
                    name="description"
                    value={productForm.description}
                    onChange={handleProductChange}
                    placeholder="Enter product description"
                  />

                  <div className="admin-form-actions">
                    <button type="submit" className="checkout-button">
                      {editingProductId !== null
                        ? 'Update Product'
                        : 'Add Product'}
                    </button>

                    {editingProductId !== null && (
                      <button
                        type="button"
                        className="admin-cancel-button"
                        onClick={resetProductForm}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <h3 className="admin-product-list-title">
                  Existing Products
                </h3>

                <div className="admin-product-list">
                  {products.map((product) => (
                    <div className="admin-product-card" key={product.id}>
                      <span className="admin-product-icon">
                        {product.icon}
                      </span>

                      <div className="admin-product-info">
                        <strong>{product.name}</strong>
                        <p>{product.category}</p>
                        <span>${Number(product.price).toFixed(2)}</span>
                      </div>

                      <div className="admin-product-actions">
                        <button onClick={() => editProduct(product)}>
                          Edit
                        </button>

                        <button onClick={() => deleteProduct(product.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              className="admin-logout-button"
              onClick={handleAdminLogout}
            >
              🔒 Logout
            </button>

            <button
              className="admin-close-button"
              onClick={() => setIsAdminOpen(false)}
            >
              Close Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App