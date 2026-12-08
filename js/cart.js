document.addEventListener('DOMContentLoaded', () => {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutButton = document.getElementById('checkoutButton');

    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function renderCart() {
        cartItems.innerHTML = '';

        if (cart.length === 0) {
            cartItems.innerHTML = '<p>Корзина пока пуста.</p>';
            cartTotal.textContent = '0 ₽';
            return;
        }

        let total = 0;

        cart.forEach((product, index) => {
            const item = document.createElement('div');
            item.className = 'cart-item';

            const image = document.createElement('img');
            image.src = product.image || 'https://placehold.co/120x120?text=PetShop';
            image.alt = product.name;

            const info = document.createElement('div');
            info.className = 'cart-item-info';

            const name = document.createElement('h3');
            name.textContent = product.name;

            const price = document.createElement('p');
            price.textContent = `${product.price} ₽ за шт.`;

            const quantity = document.createElement('div');
            quantity.className = 'quantity-controls';

            const minus = document.createElement('button');
            minus.textContent = '−';
            minus.addEventListener('click', () => {
                if (product.quantity > 1) {
                    product.quantity--;
                } else {
                    cart.splice(index, 1);
                }
                saveCart();
                renderCart();
            });

            const count = document.createElement('span');
            count.textContent = product.quantity;

            const plus = document.createElement('button');
            plus.textContent = '+';
            plus.addEventListener('click', () => {
                product.quantity++;
                saveCart();
                renderCart();
            });

            const remove = document.createElement('button');
            remove.textContent = 'Удалить';
            remove.className = 'remove-button';
            remove.addEventListener('click', () => {
                cart.splice(index, 1);
                saveCart();
                renderCart();
            });

            quantity.append(minus, count, plus);

            info.append(name, price, quantity, remove);
            item.append(image, info);
            cartItems.appendChild(item);

            total += Number(product.price) * product.quantity;
        });

        cartTotal.textContent = `${total.toFixed(2)} ₽`;
    }

    
checkoutButton.addEventListener('click', async () => {
    if (cart.length === 0) {
        alert('Корзина пуста!');
        return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
        alert('Для оформления заказа необходимо войти в аккаунт.');
        window.location.href = 'login.html';
        return;
    }

    try {
        checkoutButton.disabled = true;
        checkoutButton.textContent = 'Оформление заказа...';

        const response = await fetch('http://localhost:3000/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Не удалось оформить заказ');
        }

        localStorage.removeItem('cart');
        cart = [];
        renderCart();

        alert('Заказ успешно оформлен!');

    } catch (error) {
        alert(error.message);
    } finally {
        checkoutButton.disabled = false;
        checkoutButton.textContent = 'Оформить заказ';
    }
});
    renderCart();
});
