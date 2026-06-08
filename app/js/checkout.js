function getCheckoutItems() {
  const mode = sessionStorage.getItem("checkout_mode") || "cart";

  if (mode === "direct") {
    try {
      const item = JSON.parse(sessionStorage.getItem("checkout_direct"));
      return item ? [item] : [];
    } catch {
      return [];
    }
  }

  try {
    const cart = JSON.parse(localStorage.getItem("keranjang")) || [];
    return cart.filter((i) => i.checked);
  } catch {
    return [];
  }
}

function renderCheckout() {
  const items = getCheckoutItems();
  const summaryEl = document.getElementById("checkout-summary");
  const emptyEl = document.getElementById("checkout-empty");
  const formSection = document.getElementById("checkout-form-section");

  if (!summaryEl) return;

  if (items.length === 0) {
    emptyEl?.classList.remove("hidden");
    formSection?.classList.add("hidden");
    summaryEl.innerHTML = "";
    return;
  }

  emptyEl?.classList.add("hidden");
  formSection?.classList.remove("hidden");

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const ongkir = 15000;
  const total = subtotal + ongkir;

  summaryEl.innerHTML = `
    <div class="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      <div class="px-5 py-4 border-b border-gray-100">
        <h2 class="text-base font-bold text-gray-800">Ringkasan Pesanan</h2>
      </div>

      <ul class="divide-y divide-gray-100 max-h-72 overflow-y-auto">
        ${items
          .map(
            (item) => `
          <li class="flex items-center gap-3 px-5 py-3">
            <img src="${item.image}" class="w-12 h-12 object-contain rounded-lg border border-gray-100 shrink-0" />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-800 line-clamp-2">${item.title}</p>
              <p class="text-xs text-gray-500 mt-0.5">
                Rp${Math.round(item.price).toLocaleString("id-ID")} × ${item.qty}
              </p>
            </div>
            <span class="text-sm font-semibold text-gray-800 shrink-0">
              Rp${Math.round(item.price * item.qty).toLocaleString("id-ID")}
            </span>
          </li>`
          )
          .join("")}
      </ul>

      <div class="px-5 py-4 border-t border-gray-100 bg-gray-50">
        <div class="flex justify-between text-base font-bold text-gray-900">
          <span>Total Pembayaran</span>
          <span class="text-dark-primary">Rp${Math.round(subtotal).toLocaleString("id-ID")}</span>
        </div>
      </div>

      <div class="px-5 py-4">
        <button
          onclick="submitOrder()"
          class="w-full bg-primary hover:bg-primary/60 active:scale-95 transition-all text-white font-semibold py-3 rounded-xl">
          Bayar Sekarang
        </button>
      </div>
    </div>`;
}

function submitOrder() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const nama = document.getElementById("field-nama")?.value.trim();
  const telepon = document.getElementById("field-telepon")?.value.trim();
  const alamat = document.getElementById("field-alamat")?.value.trim();
  const kota = document.getElementById("field-kota")?.value.trim();
  const kodepos = document.getElementById("field-kodepos")?.value.trim();
  const metode = document.querySelector('input[name="metode"]:checked')?.value;

  if (!metode) {
    alert("Pilih metode pembayaran terlebih dahulu.");
    return;
  }

  const items = getCheckoutItems();
  const mode = sessionStorage.getItem("checkout_mode") || "cart";

  const order = {
    id: "ORD-" + Date.now(),
    tanggal: new Date().toISOString(),
    items,
    alamat: { nama, telepon, alamat, kota, kodepos },
    metode,
    total: items.reduce((s, i) => s + i.price * i.qty, 0),
  };

  const orders = (() => {
    try {
      return JSON.parse(localStorage.getItem("orders")) || [];
    } catch {
      return [];
    }
  })();

  orders.push(order);
  localStorage.setItem("orders", JSON.stringify(orders));

  if (mode === "cart") {
    try {
      const cart = JSON.parse(localStorage.getItem("keranjang")) || [];
      const remaining = cart.filter((i) => !i.checked);
      localStorage.setItem("keranjang", JSON.stringify(remaining));
    } catch {}
  }

  sessionStorage.removeItem("checkout_mode");
  sessionStorage.removeItem("checkout_direct");

  showOrderSuccess(order);
}

function showOrderSuccess(order) {
  const main = document.getElementById("checkout-main");
  if (!main) return;

  const totalIDR = Math.round(order.total);

  main.innerHTML = `
    <div class="max-w-lg mx-auto px-4 py-16 flex flex-col items-center text-center gap-6">
      <div class="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
        <svg class="w-10 h-10 text-green-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
        </svg>
      </div>

      <div>
        <h2 class="text-2xl font-bold text-gray-900">Pesanan Berhasil!</h2>
        <p class="text-gray-500 text-sm mt-1">Terima kasih, pesananmu sedang diproses.</p>
      </div>

      <div class="w-full bg-white border border-gray-200 rounded-2xl p-5 text-left space-y-2 shadow-sm">
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">No. Pesanan</span>
          <span class="font-semibold text-gray-800">${order.id}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">Metode Bayar</span>
          <span class="font-semibold text-gray-800 capitalize">${order.metode}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">Dikirim ke</span>
          <span class="font-semibold text-gray-800 text-right max-w-[60%]">${order.alamat.nama}, ${order.alamat.kota}</span>
        </div>
        <div class="flex justify-between text-sm font-bold text-gray-900 border-t pt-2 mt-2">
          <span>Total Dibayar</span>
          <span class="text-dark-primary">Rp${totalIDR.toLocaleString("id-ID")}</span>
        </div>
      </div>

      <div class="flex gap-3 w-full">
        <a href="/pages/home.html"
          class="flex-1 text-center border border-primary text-primary hover:bg-blue-50 font-semibold py-3 rounded-xl transition text-sm">
          Lanjut Belanja
        </a>
        <a href="/pages/cart.html"
          class="flex-1 text-center bg-primary hover:bg-primary/70 text-white font-semibold py-3 rounded-xl transition text-sm">
          Lihat Keranjang
        </a>
      </div>
    </div>`;
}

renderCheckout();