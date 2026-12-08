const productsContainer = document.getElementById('productsContainer');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

let products = [];

async function loadProducts() {
    try {
        const response = await fetch('http://localhost:3000/api/products');

        if (!response.ok) {
            throw new Error('Не удалось загрузить товары');
        }

        products = await response.json();
        displayProducts(products);

    } catch (error) {
        productsContainer.innerHTML =
            '<p>Ошибка загрузки товаров. Проверьте работу сервера.</p>';

        console.error(error);
    }
}

function displayProducts(items) {
    productsContainer.innerHTML = '';

    if (items.length === 0) {
        productsContainer.innerHTML =
            '<p>Товары пока отсутствуют.</p>';
        return;
    }

    items.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        const image = document.createElement('img');
        image.src = product.image || 'https://placehold.co/300x220?text=PetShop';
        image.alt = product.name;

        const name = document.createElement('h3');
        name.textContent = product.name;

        const description = document.createElement('p');
        description.textContent = product.description || '';

        const price = document.createElement('p');
        price.className = 'product-price';
        price.textContent = `${product.price} ₽`;

        const stock = document.createElement('p');
        stock.textContent = `В наличии: ${product.stock}`;

        const button = document.createElement('button');
        button.textContent = 'Добавить в корзину';
        button.disabled = Number(product.stock) <= 0;

        button.addEventListener('click', () => {
            addToCart(product);
        });

        card.append(image, name, description, price, stock, button);
        productsContainer.appendChild(card);
    });
}

function addToCart(product) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');

    const existingProduct = cart.find(
        item => item.id === product.id
    );

    if (existingProduct) {
        if (existingProduct.quantity >= Number(product.stock)) {
            alert('Недостаточно товара на складе');
            return;
        }

        existingProduct.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Товар добавлен в корзину');
}

function filterProducts() {
    const searchValue = searchInput.value.toLowerCase();
    const categoryValue = categoryFilter.value;

    const filteredProducts = products.filter(product => {
        const matchesName = product.name
            .toLowerCase()
            .includes(searchValue);

        const matchesCategory = !categoryValue ||
            product.category === categoryValue;

        return matchesName && matchesCategory;
    });

    displayProducts(filteredProducts);
}

searchInput.addEventListener('input', filterProducts);
categoryFilter.addEventListener('change', filterProducts);

loadProducts();
