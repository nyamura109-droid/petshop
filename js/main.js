document.addEventListener('DOMContentLoaded', () => {

    const track = document.getElementById('popularProducts');
    const prevButton = document.getElementById('prevButton');
    const nextButton = document.getElementById('nextButton');

    async function loadPopularProducts() {
        try {
            const response = await fetch(
                'http://localhost:3000/api/products'
            );

            if (!response.ok) {
                throw new Error('Ошибка загрузки товаров');
            }

            const products = await response.json();

            track.innerHTML = '';

            if (products.length === 0) {
                track.innerHTML = '<p>Товары пока отсутствуют.</p>';
                return;
            }

            products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'carousel-card';

                const image = document.createElement('img');
                image.src = product.image || 'https://placehold.co/300x190?text=PetShop';
                image.alt = product.name;

                const name = document.createElement('h3');
                name.textContent = product.name;

                const description = document.createElement('p');
                description.textContent = product.description || '';

                const price = document.createElement('p');
                price.className = 'carousel-price';
                price.textContent = `${product.price} ₽`;

                card.appendChild(image);
                card.appendChild(name);
                card.appendChild(description);
                card.appendChild(price);

                track.appendChild(card);
            });

        } catch (error) {
            track.innerHTML =
                '<p>Не удалось загрузить товары.</p>';

            console.error(error);
        }
    }

    prevButton.addEventListener('click', () => {
        track.scrollBy({
            left: -track.clientWidth,
            behavior: 'smooth'
        });
    });

    nextButton.addEventListener('click', () => {
        track.scrollBy({
            left: track.clientWidth,
            behavior: 'smooth'
        });
    });

    loadPopularProducts();

});
