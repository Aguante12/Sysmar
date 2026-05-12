document.addEventListener('DOMContentLoaded', () => {
    // 1. Efecto Scroll en Navbar
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Estado del Carrito
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCountEl = document.querySelector('.cart-count');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.querySelector('.cart-items');
    const totalPriceEl = document.getElementById('total-price');
    const cartBtn = document.querySelector('.cart-btn');
    const closeCartBtn = document.getElementById('close-cart');
    const toast = document.getElementById('toast');
    let toastTimeout;

    // 3. Funciones del Carrito
    const updateCartUI = () => {
        // Actualizar contador
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
        localStorage.setItem('cart', JSON.stringify(cart));

        // Renderizar items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart">Tu carrito está vacío</div>';
            totalPriceEl.textContent = '$0.00';
        } else {
            cartItemsContainer.innerHTML = cart.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p class="price">$${parseFloat(item.price).toLocaleString('es-AR')} x ${item.quantity}</p>
                    </div>
                    <button class="remove-item" onclick="removeFromCart(${item.id})">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            `).join('');

            const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
            totalPriceEl.textContent = `$${total.toLocaleString('es-AR')}`;
        }

    };

    window.removeFromCart = (id) => {
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
    };

    const addToCart = (product) => {
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        updateCartUI();
        showToast();

        // Animación bump
        cartCountEl.classList.remove('bump');
        void cartCountEl.offsetWidth;
        cartCountEl.classList.add('bump');
    };

    const showToast = () => {
        if (toastTimeout) clearTimeout(toastTimeout);
        toast.classList.add('show');
        toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
    };

    // 4. Event Listeners
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.product-card');
            const product = {
                id: parseInt(card.dataset.id),
                name: card.dataset.name,
                price: card.dataset.price,
                image: card.querySelector('img').src
            };
            addToCart(product);

            // Visual feedback on button
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="ph ph-check"></i> Añadido';
            btn.classList.add('success');
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('success');
            }, 2000);
        });
    });

    cartBtn.addEventListener('click', () => {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('show');
    });

    const closeCart = () => {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('show');
    };

    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // 5. WhatsApp Checkout
    const confirmOrderBtn = document.getElementById('confirm-order');
    confirmOrderBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Tu carrito está vacío');
            return;
        }

        const phoneNumber = '3464590442'; // Número actualizado
        let message = 'Hola Eliana Magali! Me gustaría realizar el siguiente pedido:\n\n';

        cart.forEach(item => {
            message += `- ${item.name} (x${item.quantity}) - $${(parseFloat(item.price) * item.quantity).toLocaleString('es-AR')}\n`;
        });

        const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
        message += `\n*Total: $${total.toLocaleString('es-AR')}*`;

        message += '\n\nMuchas gracias!';

        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    });

    // Inicializar UI
    updateCartUI();
});
