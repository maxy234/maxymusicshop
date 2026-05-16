// ========== PRODUCTS ARRAY (12 items) ==========
const products = [
    { id: 1, name: "Ableton Live 11 Suite", category: "software", price: 1, imageUrl: "images/ableton.jpg" },
    { id: 2, name: "FL Studio Producer Edition", category: "software", price: 250, imageUrl: "images/flstudio.jpg" },
    { id: 3, name: "Yamaha P-125 Digital Piano", category: "instruments", price: 4200, imageUrl: "images/yamaha-piano.jpg" },
    { id: 4, name: "Fender Stratocaster", category: "instruments", price: 5500, imageUrl: "images/fender.jpg" },
    { id: 5, name: "Focusrite Scarlett 2i2", category: "gadgets", price: 950, imageUrl: "images/focusrite.jpg" },
    { id: 6, name: "Sony WH-1000XM5", category: "gadgets", price: 2100, imageUrl: "images/sony.jpg" },
    { id: 7, name: "Native Instruments Komplete 14", category: "software", price: 300, imageUrl: "images/native-instruments.jpg" },
    { id: 8, name: "Roland TD-1KV Drums", category: "instruments", price: 4800, imageUrl: "images/roland-drums.jpg" },
    { id: 9, name: "AKAI MPK Mini MK3", category: "gadgets", price: 780, imageUrl: "images/akai.jpg" },
    { id: 10, name: "Shure SM7B Mic", category: "gadgets", price: 2300, imageUrl: "images/shure.jpg" },
    { id: 11, name: "Logic Pro X", category: "software", price: 240, imageUrl: "images/logic.jpg" },
    { id: 12, name: "Gibson Les Paul", category: "instruments", price: 7200, imageUrl: "images/gibson.jpg" }
];

let cart = [];  // each item: { id, name, price, quantity }
let activeCategory = "all";
let searchQuery = "";

// DOM elements
const productsGrid = document.getElementById("products-grid");
const cartCountSpan = document.getElementById("cart-count");
const cartModal = document.getElementById("cart-modal");
const summaryModal = document.getElementById("summary-modal");
const cartItemsContainer = document.getElementById("cart-items-container");
const cartTotalSpan = document.getElementById("cart-total");
const searchInput = document.getElementById("search-input");
const searchToggle = document.getElementById("search-toggle");

// Helper: format GHS
const formatGHS = (amount) => `₵${amount.toFixed(2)}`;

// Render products based on category & search
function renderProducts() {
    let filtered = products.filter(p => activeCategory === "all" || p.category === activeCategory);
    if (searchQuery.trim()) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    productsGrid.innerHTML = filtered.map(p => {
        const inCart = cart.some(item => item.id === p.id);
        return `
            <div class="product-card" data-id="${p.id}">
                <div class="product-img">
                    <img src="${p.imageUrl}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 16px;">
                </div>
                <h3 class="product-title">${p.name}</h3>
                <p class="product-category">${p.category.toUpperCase()}</p>
                <p class="product-price">${formatGHS(p.price)}</p>
                <button class="add-to-cart ${inCart ? 'remove-mode' : ''}" data-id="${p.id}">${inCart ? 'Remove from Cart' : 'Add to Cart'}</button>
            </div>
        `;
    }).join("");
    attachProductEvents();
}
function attachProductEvents() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = parseInt(btn.dataset.id);
            const product = products.find(p => p.id === productId);
            const existing = cart.find(item => item.id === productId);
            if (existing) {
                cart = cart.filter(item => item.id !== productId);
                btn.textContent = 'Add to Cart';
                btn.classList.remove('remove-mode');
            } else {
                cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
                btn.textContent = 'Remove from Cart';
                btn.classList.add('remove-mode');
            }
            updateCartUI();
            renderProducts(); // re-render to sync remove mode for all products (due to search/filter)
        });
    });
}

function updateCartUI() {
    cartCountSpan.innerText = cart.length;
    renderCartModal();
    saveToLocalStorage();
}

function renderCartModal() {
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
        cartTotalSpan.innerText = formatGHS(0);
        return;
    }
    let total = 0;
    let itemsHtml = '';
    cart.forEach((item, idx) => {
        const product = products.find(p => p.id === item.id);
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemsHtml += `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-img">
                    <img src="${product.imageUrl}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 12px;">
                </div>
                <div class="cart-item-details">
                    <strong>${item.name}</strong><br>
                    ${formatGHS(item.price)} each
                </div>
                <div class="quantity-controls">
                    <button class="qty-decr" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-incr" data-id="${item.id}">+</button>
                    <button class="remove-item-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                </div>
                <div>${formatGHS(itemTotal)}</div>
            </div>
        `;
    });
    cartItemsContainer.innerHTML = itemsHtml;
    cartTotalSpan.innerText = formatGHS(total);
    // ... rest of the function remains the same
}

function changeQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) {
            cart = cart.filter(i => i.id !== id);
        } else {
            item.quantity = newQty;
        }
        updateCartUI();
        renderProducts();
    }
}

// Form validation
function validateUserForm() {
    let valid = true;
    const name = document.getElementById('user-name').value.trim();
    const email = document.getElementById('user-email').value.trim();
    const phone = document.getElementById('user-phone').value.trim();
    document.getElementById('name-error').innerText = name ? '' : 'Name required';
    if (!name) valid = false;
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    document.getElementById('email-error').innerText = (email && emailRegex.test(email)) ? '' : 'Valid email required';
    if (!email || !emailRegex.test(email)) valid = false;
    const phoneRegex = /^[0-9]{10,12}$/;
    document.getElementById('phone-error').innerText = (phone && phoneRegex.test(phone)) ? '' : 'Valid phone (10-12 digits)';
    if (!phone || !phoneRegex.test(phone)) valid = false;
    return valid;
}

// Paystack Checkout
function payWithPaystack() {
    if (!validateUserForm()) return;
    if (cart.length === 0) { alert("Cart is empty"); return; }
    const totalKobo = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0) * 100;
    const email = document.getElementById('user-email').value;
    const phone = document.getElementById('user-phone').value;
    const name = document.getElementById('user-name').value;
    const handler = PaystackPop.setup({
        key: 'pk_live_eaccd6908452f06a64169fc02a9cc4b266e3f486',  // <-- Replace with your Paystack public key
        email: email,
        amount: totalKobo,
        currency: 'GHS',
        metadata: { name, phone, cart: JSON.stringify(cart) },
        callback: function(response) {
            // show summary modal
            showSummaryModal(name);
            // clear cart and data after success
            cart = [];
            updateCartUI();
            renderProducts();
            document.getElementById('cart-user-form').reset();
            cartModal.style.display = 'none';
        },
        onClose: function() { alert('Transaction canceled'); }
    });
    handler.openIframe();
}

function showSummaryModal(userName) {
    const summaryDiv = document.getElementById('summary-details');
    let itemsList = cart.map(i => `${i.name} x ${i.quantity}`).join(', ');
    summaryDiv.innerHTML = `
        <h2><i class="fas fa-check-circle" style="color:#4CAF50"></i> Payment Successful!</h2>
        <p>Thank you ${userName} for your purchase at MAXYKEYS LIFEMUSIC.</p>
        <p><strong>Order Summary:</strong> ${itemsList || 'No items'}</p>
        <p>Your music gear is on the way! 🎵</p>
    `;
    summaryModal.style.display = 'block';
}

// Event listeners & modal handling
document.getElementById('cart-btn').onclick = () => { renderCartModal(); cartModal.style.display = 'flex'; };
document.querySelector('.close-modal').onclick = () => cartModal.style.display = 'none';
document.querySelector('.close-summary').onclick = () => { summaryModal.style.display = 'none'; location.reload(); };
document.getElementById('ok-summary-btn').onclick = () => { summaryModal.style.display = 'none'; location.reload(); };
document.getElementById('continue-shopping').onclick = () => cartModal.style.display = 'none';
document.getElementById('checkout-btn').onclick = () => { if(validateUserForm() && cart.length) payWithPaystack(); else alert('Fill details & cart not empty'); };
window.onclick = (e) => { if(e.target === cartModal) cartModal.style.display = 'none'; if(e.target === summaryModal) summaryModal.style.display = 'none'; };

// Search & filters
searchToggle.addEventListener('click', () => {
    document.querySelector('.search-wrapper').classList.toggle('active');
    if(document.querySelector('.search-wrapper').classList.contains('active')) searchInput.focus();
});
searchInput.addEventListener('input', (e) => { searchQuery = e.target.value; renderProducts(); });
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.dataset.category;
        renderProducts();
    });
});

// WhatsApp chat
function openWhatsApp() { window.open('https://wa.me/233503139412', '_blank'); }
document.getElementById('whatsapp-chat')?.addEventListener('click', openWhatsApp);
document.getElementById('whatsapp-chat-mobile')?.addEventListener('click', openWhatsApp);

// Mobile nav toggle
document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    const nav = document.getElementById('mobile-nav');
    nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
});

// initial load
renderProducts();
updateCartUI();

// Save to localStorage optional
function saveToLocalStorage() { localStorage.setItem('musicCart', JSON.stringify(cart)); }
function loadCart() { const saved = localStorage.getItem('musicCart'); if(saved) cart = JSON.parse(saved); updateCartUI(); renderProducts(); }
loadCart();