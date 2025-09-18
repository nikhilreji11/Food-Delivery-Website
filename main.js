// Main application script: render menu from JS, handle cart UI
document.addEventListener('DOMContentLoaded', function() {
    if (typeof Swiper !== 'undefined') {
        try {
            new Swiper(".mySwiper", {
                loop: true,
                navigation: {
                    nextEl: "#next",
                    prevEl: "#prev",
                },
            });
        } catch (err) {
            // swallow slider init errors so cart logic still runs
            console.warn('Swiper init failed:', err);
        }
    }

    // Cart panel toggle logic
    const cartIcon = document.getElementById('cartIcon');
    const cartPanel = document.getElementById('cartPanel');

    function showCart() {
        if (!cartPanel) return;
        cartPanel.classList.add('active');
        cartPanel.classList.remove('hide');
        cartPanel.setAttribute('aria-hidden', 'false');
    }

    function hideCart() {
        if (!cartPanel) return;
        cartPanel.classList.remove('active');
        cartPanel.classList.add('hide');
        cartPanel.setAttribute('aria-hidden', 'true');
    }

    if (cartIcon && cartPanel) {
        cartIcon.addEventListener('click', function (e) {
            e.preventDefault();
            // toggle if already visible
            if (cartPanel.classList.contains('active')) {
                hideCart();
            } else {
                showCart();
            }
        });
    }

    // --- Products data (embedded) ---
    const productList = [
        { id: 1, name: "Double Cheese Burger", price: 199, image: "images/burger.png" },
        { id: 2, name: "Veggie Pizza", price: 250, image: "images/pizza.png" },
        { id: 3, name: "Fried Chicken", price: 150, image: "images/fried-chicken.png" },
        { id: 4, name: "Chicken Roll", price: 399, image: "images/chicken-roll.png" },
        { id: 5, name: "Sub Sandwich", price: 249, image: "images/sandwich.png" },
        { id: 6, name: "Chicken Lasagna", price: 399, image: "images/lasagna.png" },
        { id: 7, name: "Italian Spaghetti", price: 299, image: "images/spaghetti.png" },
        { id: 8, name: "Spring Roll", price: 199, image: "images/spring-roll.png" }
    ];

    // render menu cards into .order-cards-container
    const menuContainer = document.querySelector('.order-cards-container');
    function formatPrice(value){
        const n = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9\.]/g,'')) || 0;
        return 'Rs : ' + n.toFixed(2);
    }

    function renderMenu(){
        if(!menuContainer) return;
        menuContainer.innerHTML = '';
        productList.forEach(p => {
            const card = document.createElement('div');
            card.className = 'order-card';
            card.innerHTML = `
                <img src="${p.image}" alt="${p.name}">
                <div class="order-card-title">${p.name}</div>
                <div class="order-card-price">${formatPrice(p.price)}</div>
                <button class="add-to-cart-btn" data-id="${p.id}">Add to Cart</button>
            `;
            menuContainer.appendChild(card);
        });
    }

    // Cart state and UI
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotalBar = document.querySelector('.cart-total-bar');
    const cartValueBadge = document.querySelector('.cart-value');
    const cartState = {}; // id -> { product, qty }

    function updateBadge(){
        const totalQty = Object.values(cartState).reduce((s,i)=>s+i.qty,0);
        if(cartValueBadge) cartValueBadge.textContent = totalQty;
    }

    function updateCartUI(){
        if(!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';
        let total = 0;
        Object.values(cartState).forEach(item => {
            const price = parseFloat(String(item.product.price).replace(/[^0-9\.]/g,'')) || 0;
            total += price * item.qty;

            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <img src="${item.product.image}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.product.name}</div>
                    <div class="cart-item-price">${formatPrice(item.product.price)}</div>
                </div>
                <div class="cart-item-qty">
                    <button class="cart-qty-btn" data-action="decrease" data-id="${item.product.id}">−</button>
                    <span class="cart-qty-value">${item.qty}</span>
                    <button class="cart-qty-btn" data-action="increase" data-id="${item.product.id}">+</button>
                </div>
            `;
            cartItemsContainer.appendChild(div);
        });
        if(cartTotalBar) cartTotalBar.textContent = 'Total: ' + 'Rs ' + (total).toFixed(2);
        updateBadge();
    }

    function addToCart(id){
        const product = productList.find(p=>p.id==id);
        if(!product) return;
        if(!cartState[id]) cartState[id] = { product, qty: 0 };
        cartState[id].qty += 1;
        updateCartUI();
        showCart();
    }

    function changeQty(id, delta){
        if(!cartState[id]) return;
        cartState[id].qty += delta;
        if(cartState[id].qty <= 0) delete cartState[id];
        updateCartUI();
    }

    // handle add-to-cart clicks (event delegation)
    document.body.addEventListener('click', function(e){
        const addBtn = e.target.closest && e.target.closest('.add-to-cart-btn');
        if(addBtn){
            const id = addBtn.getAttribute('data-id');
            addToCart(Number(id));
        }

        const qtyBtn = e.target.closest && e.target.closest('.cart-qty-btn');
        if(qtyBtn){
            const action = qtyBtn.getAttribute('data-action');
            const id = Number(qtyBtn.getAttribute('data-id'));
            if(action === 'increase') changeQty(id, 1);
            if(action === 'decrease') changeQty(id, -1);
        }
    });

    // initial render
    renderMenu();
    updateCartUI();

    // Close buttons inside cart
    document.querySelectorAll('.cart-action-btn, .close-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            // if it's a real link/button, prevent navigating
            if (e && typeof e.preventDefault === 'function') e.preventDefault();
            // prefer to hide
            hideCart();
        });
    });

    // allow Esc key to close panel
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && cartPanel && cartPanel.classList.contains('active')) {
            hideCart();
        }
    });
});
 