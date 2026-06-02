const CART_KEY = 'kshStudioCart';

function getCart() {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount() {
    const countElement = document.getElementById('cart-count');
    if (!countElement) return;
    const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = count;
}

function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast-message';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(window._toastTimer);
    window._toastTimer = window.setTimeout(() => {
        toast.classList.remove('visible');
    }, 2500);
}

function parseProduct(button) {
    const card = button.closest('.product-card');
    if (!card) return null;

    const title = card.querySelector('h3')?.textContent?.trim() || 'Product';
    const priceText = card.querySelector('.price')?.textContent || '0';
    const price = Number(priceText.replace(/[^0-9.]/g, '')) || 0;
    const image = card.querySelector('img')?.getAttribute('src') || '';

    return { title, price, image };
}

function addToCart(product) {
    if (!product) return;
    const cart = getCart();
    const existing = cart.find(item => item.title === product.title);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart(cart);
    updateCartCount();
    showToast(`Added ${product.title} to cart`);
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const totalElement = document.getElementById('cart-total');
    const cart = getCart();

    if (!container || !totalElement) return;
    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <h2>Your cart is empty</h2>
                <p>Browse our collection and add stylish pieces to make your order complete.</p>
                <a href="products.html" class="buy-btn">Shop Products</a>
            </div>
        `;
        totalElement.textContent = '₹0';
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `
            <img src="${item.image}" alt="${item.title}">
            <div class="cart-item-info">
                <h3>${item.title}</h3>
                <p>₹${item.price.toLocaleString('en-IN')}</p>
                <div class="quantity-controls">
                    <button class="qty-decrease" data-index="${index}">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-increase" data-index="${index}">+</button>
                    <button class="remove-item" data-index="${index}">Remove</button>
                </div>
            </div>
            <div>
                <p><strong>₹${(item.price * item.quantity).toLocaleString('en-IN')}</strong></p>
            </div>
        `;
        container.appendChild(row);
        total += item.price * item.quantity;
    });

    totalElement.textContent = `₹${total.toLocaleString('en-IN')}`;
    container.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', () => {
            removeCartItem(Number(button.dataset.index));
        });
    });

    container.querySelectorAll('.qty-increase').forEach(button => {
        button.addEventListener('click', () => {
            changeQuantity(Number(button.dataset.index), 1);
        });
    });

    container.querySelectorAll('.qty-decrease').forEach(button => {
        button.addEventListener('click', () => {
            changeQuantity(Number(button.dataset.index), -1);
        });
    });
}

function removeCartItem(index) {
    const cart = getCart();
    if (index < 0 || index >= cart.length) return;
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
    showToast('Item removed from cart');
}

function changeQuantity(index, delta) {
    const cart = getCart();
    const item = cart[index];
    if (!item) return;
    item.quantity = Math.max(1, item.quantity + delta);
    saveCart(cart);
    renderCart();
    updateCartCount();
}

function initProductPage() {
    document.querySelectorAll('.cart-btn').forEach(button => {
        button.addEventListener('click', () => {
            const product = parseProduct(button);
            addToCart(product);
        });
    });

    document.querySelectorAll('.buy-btn').forEach(button => {
        button.addEventListener('click', () => {
            const product = parseProduct(button);
            addToCart(product);
            window.location.href = 'cart.html';
        });
    });

    updateCartCount();
}

function initCartPage() {
    renderCart();
    updateCartCount();

    const checkoutButton = document.getElementById('checkout-btn');
    if (!checkoutButton) return;

    checkoutButton.addEventListener('click', () => {
        const cart = getCart();
        if (cart.length === 0) {
            showToast('Your cart is empty');
            return;
        }

        const lines = cart.map(item => `${item.title} x${item.quantity} = ₹${(item.price * item.quantity).toLocaleString('en-IN')}`);
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const message = `Hello KSH Studio, I would like to place an order:\n${lines.join('\n')}\n\nTotal: ₹${total.toLocaleString('en-IN')}`;
        window.open(`https://wa.me/917042412263?text=${encodeURIComponent(message)}`, '_blank');
    });
}

window.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('products-page')) {
        initProductPage();
    }

    if (document.body.classList.contains('cart-page')) {
        initCartPage();
    }

    if (!document.body.classList.contains('products-page') && !document.body.classList.contains('cart-page')) {
        updateCartCount();
    }
});
