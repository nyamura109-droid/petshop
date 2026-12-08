document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');

    const productForm = document.getElementById('productForm');
    const showProductForm = document.getElementById('showProductForm');
    const adminProducts = document.getElementById('adminProducts');
    const adminOrders = document.getElementById('adminOrders');
    const adminMessage = document.getElementById('adminMessage');

    if (!token) {
        document.querySelector('.admin-container').innerHTML =
            '<h1>Необходимо войти в аккаунт администратора</h1><a href="login.html">Войти</a>';
        return;
    }

    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    async function checkResponse(response) {
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Ошибка запроса');
        }

        return data;
    }

    async function loadProducts() {
        try {
            const response = await fetch('http://localhost:3000/api/products');
            const products = await checkResponse(response);

            adminProducts.innerHTML = '';

            if (products.length === 0) {
                adminProducts.textContent = 'Товары отсутствуют.';
                return;
            }

            products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'admin-product';

                const title = document.createElement('h3');
                title.textContent = product.name;

                const price = document.createElement('p');
                price.textContent = `Цена: ${product.price} ₽`;

                const stock = document.createElement('p');
                stock.textContent = `На складе: ${product.stock}`;

                const editButton = document.createElement('button');
                editButton.textContent = 'Редактировать';
                editButton.addEventListener('click', () => editProduct(product));

                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Удалить';
                deleteButton.addEventListener('click', () => deleteProduct(product.id));

                card.append(title, price, stock, editButton, deleteButton);
                adminProducts.appendChild(card);
            });

        } catch (error) {
            adminProducts.textContent = error.message;
        }
    }

    function editProduct(product) {
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productCategory').value = product.category || '';
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productImage').value = product.image || '';
        document.getElementById('productStock').value = product.stock;

        productForm.style.display = 'flex';
        showProductForm.textContent = 'Скрыть форму';
    }

    async function deleteProduct(id) {
        if (!confirm('Удалить этот товар?')) return;

        try {
            const response = await fetch(
                `http://localhost:3000/api/products/${id}`,
                {
                    method: 'DELETE',
                    headers
                }
            );

            await checkResponse(response);
            adminMessage.textContent = 'Товар удалён.';
            await loadProducts();

        } catch (error) {
            adminMessage.textContent = error.message;
        }
    }

    showProductForm.addEventListener('click', () => {
        if (productForm.style.display === 'none') {
            productForm.reset();
            document.getElementById('productId').value = '';
            productForm.style.display = 'flex';
            showProductForm.textContent = 'Скрыть форму';
        } else {
            productForm.style.display = 'none';
            showProductForm.textContent = 'Добавить товар';
        }
    });

    productForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const id = document.getElementById('productId').value;

        const product = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            category: document.getElementById('productCategory').value,
            price: Number(document.getElementById('productPrice').value),
            image: document.getElementById('productImage').value,
            stock: Number(document.getElementById('productStock').value)
        };

        try {
            const response = await fetch(
                id
                    ? `http://localhost:3000/api/products/${id}`
                    : 'http://localhost:3000/api/products',
                {
                    method: id ? 'PUT' : 'POST',
                    headers,
                    body: JSON.stringify(product)
                }
            );

            await checkResponse(response);

            adminMessage.textContent = id
                ? 'Товар обновлён.'
                : 'Товар добавлен.';

            productForm.reset();
            document.getElementById('productId').value = '';
            productForm.style.display = 'none';
            showProductForm.textContent = 'Добавить товар';

            await loadProducts();

        } catch (error) {
            adminMessage.textContent = error.message;
        }
    });

    async function loadOrders() {
        try {
            const response = await fetch('http://localhost:3000/api/orders', {
                headers
            });

            const orders = await checkResponse(response);

            adminOrders.innerHTML = '';

            if (orders.length === 0) {
                adminOrders.textContent = 'Заказов пока нет.';
                return;
            }

            orders.forEach(order => {
                const card = document.createElement('div');
                card.className = 'admin-order';

                const title = document.createElement('h3');
                title.textContent = `Заказ №${order.id}`;

                const total = document.createElement('p');
                total.textContent = `Сумма: ${order.total_price} ₽`;

                const status = document.createElement('p');
                status.textContent = `Статус: ${order.status}`;

                const select = document.createElement('select');

                ['Ожидает', 'Исполнен', 'Отклонён'].forEach(value => {
                    const option = document.createElement('option');
                    option.value = value;
                    option.textContent = value;
                    option.selected = value === order.status;
                    select.appendChild(option);
                });

                const updateButton = document.createElement('button');
                updateButton.textContent = 'Изменить статус';

                updateButton.addEventListener('click', async () => {
                    try {
                        const result = await fetch(
                            `http://localhost:3000/api/orders/${order.id}/status`,
                            {
                                method: 'PUT',
                                headers,
                                body: JSON.stringify({ status: select.value })
                            }
                        );

                        await checkResponse(result);
                        adminMessage.textContent = 'Статус заказа изменён.';
                        await loadOrders();

                    } catch (error) {
                        adminMessage.textContent = error.message;
                    }
                });

                card.append(title, total, status, select, updateButton);
                adminOrders.appendChild(card);
            });

        } catch (error) {
            adminOrders.textContent = error.message;
        }
    }

    loadProducts();
    loadOrders();
});
