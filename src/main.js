import './style.css';
import { createClient } from '@supabase/supabase-js';

// Vite reads these values from your local .env file.
// Never put a Supabase service_role or secret key in frontend code.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const statusElement = document.querySelector('#connectionStatus');
const messageElement = document.querySelector('#message');
const cartElement = document.querySelector('#cartItems');
const totalElement = document.querySelector('#total');

let supabase = null;

function showMessage(message, type = 'info') {
  messageElement.textContent = message;
  messageElement.className = `message message-${type}`;
}

function setStatus(message, type) {
  statusElement.textContent = message;
  statusElement.className = `status status-${type}`;
}

function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(value));
}

async function addToCart(productName, price) {
  if (!supabase) return;

  showMessage('Saving item to Supabase…');

  // INSERT: Supabase receives this request and PostgreSQL stores a new row.
  const { error } = await supabase
    .from('cart_items')
    .insert([{ product_name: productName, quantity: 1, price }]);

  if (error) {
    showMessage(error.message, 'error');
    return;
  }

  showMessage(`${productName} was saved in the database.`, 'success');
  await loadCart();
}

async function loadCart() {
  if (!supabase) return;

  cartElement.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'empty-state';
  loading.textContent = 'Loading items from PostgreSQL…';
  cartElement.append(loading);

  // SELECT: fetch the rows currently stored in the cart_items table.
  const { data, error } = await supabase
    .from('cart_items')
    .select('id, product_name, quantity, price, created_at')
    .order('id', { ascending: true });

  if (error) {
    cartElement.replaceChildren();
    showMessage(error.message, 'error');
    return;
  }

  cartElement.replaceChildren();
  let total = 0;

  if (data.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Your cart is empty. Add a product above.';
    cartElement.append(empty);
  }

  for (const item of data) {
    total += Number(item.price) * Number(item.quantity);

    const row = document.createElement('article');
    row.className = 'cart-row';

    const details = document.createElement('div');
    details.className = 'cart-details';

    const name = document.createElement('h3');
    name.textContent = item.product_name;

    const description = document.createElement('p');
    description.textContent = `Quantity: ${item.quantity} · ${formatPrice(item.price)} each`;

    details.append(name, description);

    const removeButton = document.createElement('button');
    removeButton.className = 'button button-danger';
    removeButton.type = 'button';
    removeButton.textContent = 'Remove';
    removeButton.addEventListener('click', () => removeItem(item.id));

    row.append(details, removeButton);
    cartElement.append(row);
  }

  totalElement.textContent = formatPrice(total);
  if (data.length > 0) showMessage(`Loaded ${data.length} item(s) from Supabase.`, 'success');
}

async function removeItem(itemId) {
  if (!supabase) return;

  // DELETE: remove one row using its unique id.
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', itemId);

  if (error) {
    showMessage(error.message, 'error');
    return;
  }

  showMessage('Item deleted from the database.', 'success');
  await loadCart();
}

function startApp() {
  if (!supabaseUrl || !supabaseKey ||
      supabaseUrl.includes('YOUR_PROJECT_REF') ||
      supabaseKey.includes('YOUR_SUPABASE')) {
    setStatus('Configuration needed', 'error');
    showMessage('Create a local .env file using .env.example, then add your Supabase Project URL and publishable key.', 'error');
    cartElement.replaceChildren();
    return;
  }

  supabase = createClient(supabaseUrl, supabaseKey);
  setStatus('Supabase client configured', 'success');

  document.querySelector('#addLaptop').addEventListener('click', () => addToCart('Laptop', 55000));
  document.querySelector('#addHeadphones').addEventListener('click', () => addToCart('Headphones', 1500));
  document.querySelector('#addKeyboard').addEventListener('click', () => addToCart('Keyboard', 2000));
  document.querySelector('#refreshCart').addEventListener('click', loadCart);

  loadCart();
}

startApp();