document.addEventListener('DOMContentLoaded', async () => {
    const ordersList = document.getElementById('ordersList');
    const token = localStorage.getItem('token');

    if (!token) {
        ordersList.innerHTML = `
            <p>Для просмотра заказов необходимо войти в аккаунт.</p>
            <a href="login.html">Перейти ко входу</a>
        `;
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/api/orders/my', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Не удалось загрузить заказы');
        }

        ordersList.innerHTML = '';

        if (data.length === 0) {
            ordersList.innerHTML = '<p>У вас пока нет оформленных заказов.</p>';
            return;
        }

        data.forEach(order => {
            const card = document.createElement('div');
            card.className = 'order-card';

            const title = document.createElement('h3');
            title.textContent = `Заказ №${order.id}`;

            const date = document.createElement('p');
            date.textContent = `Дата: ${new Date(order.created_at).toLocaleDateString('ru-RU')}`;

            const total = document.createElement('p');
            total.textContent = `Сумма: ${order.total_price} ₽`;

            const status = document.createElement('p');
            status.textContent = `Статус: ${order.status}`;

            card.append(title, date, total, status);
            ordersList.appendChild(card);
        });

    } catch (error) {
        ordersList.innerHTML = `<p>${error.message}</p>`;
        console.error(error);
    }
});
