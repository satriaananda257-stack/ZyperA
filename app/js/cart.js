function getCart() {
  try {
    return JSON.parse(localStorage.getItem("keranjang")) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("keranjang", JSON.stringify(cart));
  updateCartBadge();
  if (typeof syncCartPreview === "function") syncCartPreview();
}

function updateCartBadge() {
  const badge = document.getElementById("OutputKeranjang");
  if (!badge) return;
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  if (total > 0) {
    badge.textContent = total;
    badge.classList.remove("hidden");
    badge.classList.add("flex");
  } else {
    badge.textContent = "";
    badge.classList.add("hidden");
    badge.classList.remove("flex");
  }
}

function addToCart(produk) {
  let cart = getCart();
  const index = cart.findIndex((item) => item.id === produk.id);
  if (index !== -1) {
    cart[index].qty += 1;
  } else {
    cart.push({
      id: produk.id,
      title: produk.title,
      price: produk.price,
      image: produk.image_main || produk.image || "",
      qty: 1,
      checked: true,
    });
  }
  saveCart(cart);
  showToast("Produk berhasil ditambahkan ke keranjang ");
}

function addToCartFromDetail(produk) {
  if (typeof isLoggedIn === "function" && !isLoggedIn()) {
    sessionStorage.setItem("redirect_after_login", window.location.href);
    window.location.href = "/pages/login.html";
    return;
  }
  addToCart(produk);
}

function buyNow(produk) {
  if (typeof isLoggedIn === "function" && !isLoggedIn()) {
    sessionStorage.setItem("redirect_after_login", "/pages/checkout.html");
    window.location.href = "/pages/login.html";
    return;
  }

  let cart = getCart();
  const index = cart.findIndex((item) => item.id === produk.id);

  if (index !== -1) {
    cart[index].qty += 1;
    cart[index].checked = true;
  } else {
    cart.push({
      id: produk.id,
      title: produk.title,
      price: produk.price,
      image: produk.image_main || produk.image,
      qty: 1,
      checked: true,
    });
  }

  cart = cart.map((item) => ({
    ...item,
    checked: item.id === produk.id,
  }));

  saveCart(cart);
  sessionStorage.setItem("checkout_mode", "buynow");
  window.location.href = "/pages/checkout.html";
}

function toggleCheck(id) {
  id = Number(id);
  let cart = getCart();
  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) return;
  cart[index].checked = !cart[index].checked;
  saveCart(cart);
  renderCartSummary(cart);
}

function toggleCheckAll(checked) {
  let cart = getCart();
  cart = cart.map((item) => ({ ...item, checked }));
  saveCart(cart);
  showCart();
}

function changeQty(id, delta) {
  id = Number(id);
  let cart = getCart();
  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart(cart);
  showCart();
}

function removeItem(id) {
  id = Number(id);
  let cart = getCart().filter((item) => item.id !== id);
  saveCart(cart);
  showCart();
}

function removeCheckedItems() {
  let cart = getCart().filter((item) => !item.checked);
  saveCart(cart);
  showCart();
}

function showCart() {
  const container = document.getElementById("produk-keranjang");
  const summaryEl = document.getElementById("cart-summary");
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="col-span-full flex flex-col items-center justify-center py-20 text-gray-400">
        <svg class="w-16 h-16 mb-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round"
            d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-1.684 2.032-3.5 2.032-5.25 0-1.5-.75-2.25-2.25-2.25H6.75L5.106 5.272"/>
        </svg>
        <p class="text-lg font-medium">Keranjang masih kosong</p>
        <a href="/pages/home.html" class="mt-4 text-blue-600 hover:underline text-sm">Kembali belanja</a>
      </div>`;
    if (summaryEl) summaryEl.innerHTML = "";
    return;
  }

  const allChecked = cart.every((item) => item.checked);

  const headerHTML = `
    <div class="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
      <input type="checkbox" id="check-all" ${allChecked ? "checked" : ""} onchange="toggleCheckAll(this.checked)" class="w-4 h-4 accent-blue-600 cursor-pointer" />
      <label for="check-all" class="text-sm font-medium text-gray-700 cursor-pointer select-none">
        Pilih Semua
      </label>
      ${cart.some((i) => i.checked) ? `
      <button onclick="removeCheckedItems()" class="ml-auto text-xs text-red-500 hover:text-red-700 transition font-medium">
        Hapus Dipilih
      </button>` : ""}
    </div>`;

  const itemsHTML = cart.map((item) => `
    <div class="flex gap-3 items-center bg-white border ${item.checked ? "border-blue-300" : "border-gray-200"} rounded-xl p-4 shadow-sm transition-all">
      <input type="checkbox" ${item.checked ? "checked" : ""} onchange="toggleCheck(${item.id})" class="w-4 h-4 accent-blue-600 cursor-pointer shrink-0 mt-1" />

      <a href="/pages/detail.html?id=${item.id}" class="shrink-0">
        <img src="${item.image || ""}" class="h-20 w-20 object-contain rounded-lg bg-gray-50" alt="${item.title}" />
      </a>

      <div class="flex-1 min-w-0">
        <a href="/pages/detail.html?id=${item.id}">
          <p class="text-sm font-semibold text-gray-800 line-clamp-2 hover:text-blue-600 transition">${item.title}</p>
        </a>
        <p class="text-primary font-bold mt-1 text-sm">Rp${Math.round(item.price).toLocaleString("id-ID")}</p>
        <p class="text-xs text-gray-400 mt-0.5">Subtotal: Rp${Math.round(item.price * item.qty).toLocaleString("id-ID")}</p>
      </div>

      <div class="flex flex-col items-center gap-2 shrink-0">
        <div class="flex items-center border border-gray-300 rounded-lg overflow-hidden">
          <button onclick="changeQty(${item.id}, -1)" class="px-3 py-1 text-lg font-bold text-gray-600 hover:bg-gray-100">−</button>
          <span class="px-3 py-1 text-sm font-semibold text-gray-800 min-w-8 text-center">${item.qty}</span>
          <button onclick="changeQty(${item.id}, 1)" class="px-3 py-1 text-lg font-bold text-gray-600 hover:bg-gray-100">+</button>
        </div>
        <button onclick="removeItem(${item.id})" class="text-xs text-red-500 hover:text-red-700">Hapus</button>
      </div>
    </div>`).join("");

  container.innerHTML = headerHTML + itemsHTML;
  renderCartSummary(cart);
}

function renderCartSummary(cart) {
  const summaryEl = document.getElementById("cart-summary");
  if (!summaryEl) return;

  const checkedItems = cart.filter((item) => item.checked);
  const totalQty = checkedItems.reduce((sum, item) => sum + item.qty, 0);
  const total = checkedItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  summaryEl.innerHTML = `
    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm sticky top-24">
      <h2 class="text-lg font-bold text-gray-800 mb-4">Ringkasan Pesanan</h2>
      <div class="flex justify-between text-sm text-gray-600 mb-2">
        <span>Item dipilih</span>
        <span>${checkedItems.length} produk (${totalQty} item)</span>
      </div>
      <div class="flex justify-between text-base font-bold text-gray-900 border-t pt-3 mt-3">
        <span>Total</span>
        <span>Rp${Math.round(total).toLocaleString("id-ID")}</span>
      </div>
      <button ${checkedItems.length === 0 ? "disabled" : "onclick=\"goToCheckout()\""} class="mt-4 w-full ${checkedItems.length === 0 ? "bg-gray-300 cursor-not-allowed" : "bg-primary hover:bg-primary active:scale-95 cursor-pointer"} text-white font-semibold py-3 rounded-xl transition">
        Beli langsung
      </button>
      <a href="/pages/home.html" class="block text-center text-sm text-dark hover:underline mt-3">Lanjut belanja</a>
    </div>`;
}

function syncCartPreview() {
  const itemsEl = document.getElementById("cart-preview-items");
  const emptyEl = document.getElementById("cart-preview-empty");
  const footerEl = document.getElementById("cart-preview-footer");
  const totalEl = document.getElementById("cart-preview-total");
  if (!itemsEl) return;

  const cart = getCart();

  if (cart.length === 0) {
    itemsEl.innerHTML = "";
    emptyEl?.classList.remove("hidden");
    footerEl?.classList.add("hidden");
    return;
  }

  emptyEl?.classList.add("hidden");
  footerEl?.classList.remove("hidden");

  itemsEl.innerHTML = cart.map((item) => `
    <div class="flex items-center gap-3">
      <img src="${item.image || ""}" class="w-10 h-10 object-contain rounded-md border border-gray-100 bg-gray-50" />
      <div class="flex-1 min-w-0">
        <p class="text-xs font-medium text-gray-800 line-clamp-1">${item.title}</p>
        <p class="text-xs text-gray-500">Rp${Math.round(item.price).toLocaleString("id-ID")} × ${item.qty}</p>
      </div>
      <span class="text-xs font-semibold text-gray-800">Rp${Math.round(item.price * item.qty).toLocaleString("id-ID")}</span>
    </div>`).join("");

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  if (totalEl) totalEl.textContent = "Rp" + Math.round(total).toLocaleString("id-ID");
}

function goToCheckout() {
  const cart = getCart();
  const checked = cart.filter((i) => i.checked);
  if (checked.length === 0) {
    alert("Pilih minimal satu produk untuk checkout.");
    return;
  }
  sessionStorage.setItem("checkout_mode", "cart");
  window.location.href = "/pages/checkout.html";
}

function syncBadge() {
  updateCartBadge();
}

window.addEventListener("storage", () => {
  syncBadge();
  syncCartPreview();
});

function showToast(msg) {
  let toast = document.getElementById("toast-notif");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast-notif";
    toast.className =
      "fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50 transition-opacity duration-300";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = "1";
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.style.opacity = "0";
  }, 2500);
}

updateCartBadge();
showCart();
syncBadge();
syncCartPreview();

const dropdown = document.getElementById("cart-hover-dropdown");
const cartGroup = dropdown?.closest(".group");
if (cartGroup) {
  cartGroup.addEventListener("mouseenter", syncCartPreview);
}