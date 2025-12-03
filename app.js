// Jewellery Stock Management System
// To be filled with logic for CRUD and localStorage

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  const STORAGE_KEY = 'jewellery_stock_items';

  // UI Elements
  const itemForm = document.getElementById('item-form');
  const itemIdInput = document.getElementById('item-id');
  const nameInput = document.getElementById('name');
  const descriptionInput = document.getElementById('description');
  const priceInput = document.getElementById('price');
  const stockInput = document.getElementById('stock');
  const imageInput = document.getElementById('image');
  const previewImg = document.getElementById('preview');
  const saveBtn = document.getElementById('save-btn');
  const cancelEdit = document.getElementById('cancel-edit');
  const itemsList = document.getElementById('items-list');
  const formTitle = document.getElementById('form-title');

  function getItems() { return window.stockStorage.loadItems(); }
  function setItems(items) { window.stockStorage.saveItems(items); }
  function clearForm() {
    itemIdInput.value = '';
    nameInput.value = '';
    descriptionInput.value = '';
    priceInput.value = '';
    stockInput.value = '';
    imageInput.value = '';
    previewImg.src = '';
    previewImg.style.display = 'none';
    formTitle.textContent = 'Add Jewellery Item';
    saveBtn.textContent = 'Add Item';
    cancelEdit.style.display = 'none';
  }
  function renderItems() {
    const items = getItems();
    if (!items.length) {
      itemsList.innerHTML = '<div>No items in stock.</div>';
      return;
    }
    itemsList.innerHTML = items.map(item => `
      <div class="item-card">
        <img class="item-img" src="images/${item.image || 'placeholder.jpg'}" alt="${item.name}">
        <div class="details">
          <strong>${item.name}</strong>
          <span>${item.description || ''}</span><br>
          <span class="price">Price: ₹${parseFloat(item.price).toFixed(2)}</span><br>
          <span>Stock: ${item.stock}</span>
        </div>
        <div class="actions">
          <button class="sell-btn" data-id="${item.id}">Sell</button>
          <button class="edit-btn" data-id="${item.id}">Edit</button>
          <button class="delete-btn" data-id="${item.id}">Delete</button>
        </div>
      </div>
    `).join('');
  }
  function handleAddOrUpdate(e) {
    e.preventDefault();
    const id = itemIdInput.value ? parseInt(itemIdInput.value) : null;
    const name = nameInput.value.trim();
    const description = descriptionInput.value.trim();
    const price = priceInput.value;
    const stock = parseInt(stockInput.value);
    let imageFileName = '';
    if (imageInput.files && imageInput.files[0]) {
      imageFileName = imageInput.files[0].name;
      // The image should already be moved to /images/ by user.
    } else if (id) {
      // Editing, keep image if not changed
      const items = getItems();
      const oldItem = items.find(it => it.id === id);
      if (oldItem) imageFileName = oldItem.image;
    }
    if (!name || !price || !stock || stock < 1) return;
    let items = getItems();
    if (id) {
      // Edit
      items = items.map(it =>
        it.id === id ? { ...it, name, description, price, stock, image: imageFileName } : it
      );
    } else {
      // Add
      const newId = window.stockStorage.getNextId(items);
      items.push({ id: newId, name, description, price, stock, image: imageFileName });
    }
    setItems(items);
    clearForm();
    renderItems();
  }
  function handleListClick(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = parseInt(btn.dataset.id);
    let items = getItems();
    if (btn.classList.contains('sell-btn')) {
      items = items.map(it =>
        it.id === id ? { ...it, stock: Math.max(0, it.stock - 1) } : it
      );
      items = items.filter(it => it.stock > 0);
      setItems(items);
      renderItems();
    } else if (btn.classList.contains('edit-btn')) {
      const item = items.find(it => it.id === id);
      if (!item) return;
      itemIdInput.value = item.id;
      nameInput.value = item.name;
      descriptionInput.value = item.description || '';
      priceInput.value = item.price;
      stockInput.value = item.stock;
      previewImg.src = item.image ? `images/${item.image}` : '';
      previewImg.style.display = item.image ? '' : 'none';
      formTitle.textContent = 'Edit Jewellery Item';
      saveBtn.textContent = 'Update';
      cancelEdit.style.display = '';
    } else if (btn.classList.contains('delete-btn')) {
      items = items.filter(it => it.id !== id);
      setItems(items);
      renderItems();
    }
  }
  // Cancel edit
  cancelEdit.addEventListener('click', clearForm);

  // Form submit
  itemForm.addEventListener('submit', handleAddOrUpdate);

  // Image input preview
  imageInput.addEventListener('change', function () {
    if (imageInput.files && imageInput.files[0]) {
      const reader = new FileReader();
      reader.onload = e => {
        previewImg.src = e.target.result;
        previewImg.style.display = '';
      };
      reader.readAsDataURL(imageInput.files[0]);
    } else {
      previewImg.src = '';
      previewImg.style.display = 'none';
    }
  });

  // Actions (sell/edit/delete)
  itemsList.addEventListener('click', handleListClick);

  renderItems();
  clearForm();
});

const STORAGE_KEY = 'jewellery_stock_items';

function loadItems() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function getNextId(items) {
  return items.length ? Math.max(...items.map(it => it.id)) + 1 : 1;
}

// Later: Add, Edit, Delete, Sell functions that call saveItems()

// Export functions for other logic
window.stockStorage = { loadItems, saveItems, getNextId };

// On load, framework for UI rendering
