
const API_URL = '/api/products';

const productForm = document.getElementById('productForm');
const productTableBody = document.getElementById('productTableBody');
const searchInput = document.getElementById('searchInput');
const messageBox = document.getElementById('messageBox');

const productId = document.getElementById('productId');
const productName = document.getElementById('productName');
const productUnit = document.getElementById('productUnit');
const productCategory = document.getElementById('productCategory');

const formTitle = document.getElementById('formTitle');
const saveButton = document.getElementById('saveButton');
const cancelButton = document.getElementById('cancelButton');
const productCount = document.getElementById('productCount');


let products = [];


function showMessage(message, type) {

    messageBox.innerHTML = '';

    const alert = document.createElement('div');

    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    messageBox.appendChild(alert);

}


async function loadProducts() {

    try {

        const response = await fetch(API_URL);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load products');
        }

        products = data.products.filter(product =>
            product.active !== 0 && product.active !== false
        );

        displayProducts(products);

    } catch (error) {

        productTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-danger">
                    Failed to load products.
                </td>
            </tr>
        `;

        showMessage(error.message, 'danger');

    }

}


function displayProducts(productList) {

    productTableBody.innerHTML = '';

    productCount.textContent = `${productList.length} Products`;

    if (productList.length === 0) {

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 5;
        cell.className = 'text-center text-muted py-4';
        cell.textContent = 'No products found.';

        row.appendChild(cell);
        productTableBody.appendChild(row);

        return;

    }


    productList.forEach(product => {

        const row = document.createElement('tr');

        const idCell = document.createElement('td');
        idCell.textContent = product.id;

        const nameCell = document.createElement('td');
        nameCell.textContent = product.name;

        const unitCell = document.createElement('td');
        unitCell.textContent = product.unit;

        const categoryCell = document.createElement('td');
        categoryCell.textContent = product.category || '-';


        const actionCell = document.createElement('td');

        const editButton = document.createElement('button');

        editButton.textContent = 'Edit';
        editButton.className = 'btn btn-warning btn-sm me-2';

        editButton.addEventListener('click', function () {
            editProduct(product.id);
        });


        const deleteButton = document.createElement('button');

        deleteButton.textContent = 'Deactivate';
        deleteButton.className = 'btn btn-danger btn-sm';

        deleteButton.addEventListener('click', function () {
            deleteProduct(product.id);
        });


        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);


        row.appendChild(idCell);
        row.appendChild(nameCell);
        row.appendChild(unitCell);
        row.appendChild(categoryCell);
        row.appendChild(actionCell);

        productTableBody.appendChild(row);

    });

}


productForm.addEventListener('submit', async function (event) {

    event.preventDefault();

    const id = productId.value;

    const productData = {

        name: productName.value.trim(),
        unit: productUnit.value.trim(),
        category: productCategory.value.trim()

    };


    if (!productData.name || !productData.unit) {

        showMessage('Product name and unit are required.', 'danger');

        return;

    }


    try {

        let response;

        if (id) {

            response = await fetch(`${API_URL}/${id}`, {

                method: 'PUT',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(productData)

            });

        } else {

            response = await fetch(API_URL, {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(productData)

            });

        }


        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || 'Operation failed');

        }


        if (id) {

            showMessage('Product updated successfully!', 'success');

        } else {

            showMessage('Product added successfully!', 'success');

        }


        resetForm();

        await loadProducts();


    } catch (error) {

        showMessage(error.message, 'danger');

    }

});


function editProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) {
        return;
    }


    productId.value = product.id;

    productName.value = product.name;

    productUnit.value = product.unit;

    productCategory.value = product.category || '';


    formTitle.textContent = 'Update Product';

    saveButton.textContent = 'Update Product';

    cancelButton.classList.remove('d-none');


    productForm.scrollIntoView({
        behavior: 'smooth'
    });

}


async function deleteProduct(id) {

    const confirmDelete = confirm(
        'Are you sure you want to deactivate this product?'
    );

    if (!confirmDelete) {
        return;
    }


    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: 'DELETE'

        });


        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || 'Unable to deactivate product');

        }


        showMessage('Product deactivated successfully!', 'success');

        await loadProducts();


    } catch (error) {

        showMessage(error.message, 'danger');

    }

}


function resetForm() {

    productForm.reset();

    productId.value = '';

    formTitle.textContent = 'Add New Product';

    saveButton.textContent = 'Add Product';

    cancelButton.classList.add('d-none');

}


cancelButton.addEventListener('click', function () {

    resetForm();

});


searchInput.addEventListener('input', function () {

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredProducts = products.filter(product => {

        return (

            product.name.toLowerCase().includes(searchText) ||

            product.unit.toLowerCase().includes(searchText) ||

            (product.category || '').toLowerCase().includes(searchText)

        );

    });


    displayProducts(filteredProducts);

});


loadProducts();
