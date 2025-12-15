
        const STORAGE_KEY = 'products';
        let products = [];
        let isEditing = false;
        let currentEditingId = null;


        function loadProducts() {
            const data = localStorage.getItem(STORAGE_KEY);
            products = data ? JSON.parse(data) : [];
            displayProducts();
        }

        function saveProducts() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        }


        function displayProducts() {
            const listBody = document.querySelector('#product-list tbody');
            const noProductsMsg = document.getElementById('no-products-message');
            listBody.innerHTML = '';

            let filteredProducts = filterAndSearch(products);
            filteredProducts = sortProducts(filteredProducts);

            if (filteredProducts.length === 0) {
                noProductsMsg.classList.remove('hidden');
                return;
            }

            noProductsMsg.classList.add('hidden');

            filteredProducts.forEach(product => {
                addProductToList(product, listBody);
            });
        }

        function addProductToList(product, listBody) {
            const row = document.createElement('tr');
            row.setAttribute('data-id', product.id);

            row.innerHTML = `
                <td>${product.id.toString().slice(-4)}</td>
                <td><img src="${product.image}" alt="${product.title}" class="product-image" onerror="this.onerror=null;this.src='https://via.placeholder.com/50x50?text=No+Img';"></td>
                <td>${product.title}</td>
                <td>${product.category}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>
                    <button class="action-button edit-btn" onclick="editProduct('${product.id}')"><i class="fa-solid fa-pen-to-square"></i> Edit</button>
                    <button class="action-button delete-btn" onclick="deleteProduct('${product.id}')"><i class="fa-solid fa-trash"></i> Delete</button>
                </td>
            `;
            listBody.appendChild(row);
        }


        function handleSubmit(e) {
            e.preventDefault();

            const id = document.getElementById('product-id').value;
            const title = document.getElementById('title').value.trim();
            const price = parseFloat(document.getElementById('price').value);
            const category = document.getElementById('category').value;
            const image = document.getElementById('image').value.trim() || 'https://via.placeholder.com/200x200?text=Product';

            const validationMsg = document.getElementById('validation-message');

            if (!title || isNaN(price) || !category) {
                validationMsg.textContent = 'Please provide a valid Title, Price, and Category.';
                validationMsg.classList.remove('hidden');
                return;
            }
            validationMsg.classList.add('hidden');

            const newProduct = {
                id: isEditing ? id : Date.now().toString(),
                title,
                price,
                category,
                image
            };

            if (isEditing) {
                const index = products.findIndex(p => p.id === id);
                if (index !== -1) {
                    products[index] = newProduct;
                    isEditing = false;
                    currentEditingId = null;
                }
            } else {
                products.push(newProduct);
            }

            saveProducts();
            displayProducts();
            clearForm();
        }


        function editProduct(id) {
            const product = products.find(p => p.id === id);
            if (!product) return;


            document.getElementById('product-id').value = product.id;
            document.getElementById('title').value = product.title;
            document.getElementById('price').value = product.price;
            document.getElementById('category').value = product.category;
            document.getElementById('image').value = product.image === 'https://via.placeholder.com/200x200?text=Product' ? '' : product.image;

            isEditing = true;
            currentEditingId = id;
            document.getElementById('form-title').textContent = 'Edit Product';
            document.getElementById('submit-btn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Changes';
            document.getElementById('cancel-edit-btn').classList.remove('hidden');
        }

        function deleteProduct(id) {
            if (!confirm('Are you sure you want to delete this product?')) return;

            products = products.filter(p => p.id !== id);

            saveProducts();
            displayProducts();
        }

        function clearForm() {
            document.getElementById('product-form').reset();
            document.getElementById('product-id').value = '';
            document.getElementById('validation-message').classList.add('hidden');

            isEditing = false;
            currentEditingId = null;
            document.getElementById('form-title').textContent = 'Add New Product';
            document.getElementById('submit-btn').innerHTML = '<i class="fa-solid fa-plus"></i> Add Product';
            document.getElementById('cancel-edit-btn').classList.add('hidden');
        }

        function filterAndSearch(list) {
            const searchTerm = document.getElementById('search-input').value.toLowerCase();
            const filterValue = document.getElementById('filter-category').value;

            return list.filter(product => {

                const matchesSearch = product.title.toLowerCase().includes(searchTerm);

                const matchesFilter = filterValue === 'all' || product.category === filterValue;

                return matchesSearch && matchesFilter;
            });
        }
        function sortProducts(list) {
            const sortValue = document.getElementById('sort-price').value;

            if (sortValue === 'low-to-high') {
                return list.sort((a, b) => a.price - b.price);
            } else if (sortValue === 'high-to-low') {
                return list.sort((a, b) => b.price - a.price);
            }
            return list;
        }


        document.addEventListener('DOMContentLoaded', loadProducts);
        document.getElementById('product-form').addEventListener('submit', handleSubmit);
        document.getElementById('cancel-edit-btn').addEventListener('click', clearForm);
        document.getElementById('search-input').addEventListener('input', displayProducts);
        document.getElementById('filter-category').addEventListener('change', displayProducts);
        document.getElementById('sort-price').addEventListener('change', displayProducts);