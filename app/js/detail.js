const API_BASE = "https://dewbzxmfvjhcozrktayj.supabase.co/rest/v1/dataproduct_v1";
const API_KEY  = "sb_publishable_Cj5lUP8E-NjzXqSAxQNcyA_Hzh-b2lJ";
const HEADERS  = { apikey: API_KEY, authorization: API_KEY };

function starHTML(rate) {
  const stars = Math.round(rate || 4);
  return Array.from({ length: 5 }, (_, i) =>
    `<svg class="w-4 h-4 ${i < stars ? "text-yellow-400" : "text-gray-600"}" fill="currentColor" viewBox="0 0 24 24">
      <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z"/>
    </svg>`
  ).join("");
}

async function showDetail() {
  const container = document.getElementById("detail");
  if (!container) return;

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    container.innerHTML = "<p class='text-center text-gray-400 py-20'>Produk tidak ditemukan.</p>";
    return;
  }

  container.innerHTML = `
    <div class="flex justify-center items-center py-32">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>`;

  try {
    const [detailRes, rekoRes] = await Promise.all([
      fetch(`${API_BASE}?select=*&id=eq.${id}`, { headers: HEADERS }),
      fetch(`${API_BASE}?select=*&id=neq.${id}&limit=6`, { headers: HEADERS }),
    ]);

    const data  = await detailRes.json();
    const rekos = await rekoRes.json();

    if (!data || data.length === 0) throw new Error("Produk tidak ditemukan");
    const p = data[0];

    const subImages  = Array.isArray(p.image_sub) ? p.image_sub : p.image_sub ? [p.image_sub] : [];
    const allImages  = [p.image_main, ...subImages].filter(Boolean);
    const total      = allImages.length;

    const slidesHTML = allImages.map((img, i) =>
      `<div class="min-w-full h-full flex justify-center items-center p-4">
        <img src="${img}" alt="slide ${i+1}" class="w-full h-full object-contain" />
      </div>`
    ).join("");

const thumbsHTML = total > 1 ? allImages.map((img, i) =>
  `<img src="${img}" data-index="${i}"
    class="thumb-btn w-16 h-16 object-contain border border-gray-200 bg-white p-1 cursor-pointer hover:border-primary transition" />`
).join("") : "";

    const navHTML = total > 1
      ? `<button id="btn-prev" class="absolute left-3 top-1/2 -translate-y-1/2 bg-black/10  rounded-full w-9 h-9 flex items-center justify-center text-dark-primary transition z-10">
          <iconify-icon icon="ph:caret-left-bold" class="text-base"></iconify-icon>
        </button>
        <button id="btn-next" class="absolute right-3 top-1/2 -translate-y-1/2 bg-black/10  rounded-full w-9 h-9 flex items-center justify-center text-dark-primary transition z-10">
          <iconify-icon icon="ph:caret-right-bold" class="text-base"></iconify-icon>
        </button>` : "";

const rekoHTML = rekos.length ? `
  <section class="w-full max-w-7xl mx-auto px-6 pb-16">

    <h2 class="text-xl font-bold text-dark-primary mb-6">
      Rekomendasi Produk
    </h2>

    <div class="relative">

      <div class="flex gap-4 overflow-x-auto pb-4 scroll-smooth scrollbar-hide">

        ${rekos.map(r => `
          <a href="/pages/detail.html?id=${r.id}"
            class="flex-none w-56 group bg-white border border-gray-200 rounded-2xl overflow-hidden">

            <div class="aspect-square overflow-hidden">
              <img src="${r.image_main}" alt="${r.title}"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>

          </a>
        `).join("")}

      </div>

    </div>

  </section>
` : "";
    const idr = Math.round(p.price).toLocaleString("id-ID");

    container.innerHTML = `
      <section class="max-w-7xl mx-auto px-6 py-10 flex flex-row  gap-12">

        <div class="w-1/2 flex flex-col gap-4">
          <div class="relative bg-white border border-white/90 rounded-2xl overflow-hidden w-full h-96 shadow-2xl">
            <div id="carousel-track" class="flex h-full transition-transform duration-300 ease-in-out">
              ${slidesHTML}
            </div>
            ${navHTML}
          </div>
          ${total > 1 ? `<div class="flex gap-2 flex-wrap">${thumbsHTML}</div>` : ""}
        </div>

        <div class="w-1/2 flex flex-col gap-5 justify-start">
          <h1 class="text-3xl font-bold text-dark-primary leading-snug">${p.title}</h1>

          <div class="flex items-center gap-2">
            <div class="flex">${starHTML(p.rating_rate)}</div>
            <span class="text-sm text-gray-400">${p.rating_rate} · ${p.rating_count} ulasan</span>
          </div>

          <p class="text-4xl font-extrabold text-dark-secondary">Rp${idr}</p>

          <div class="w-full h-px bg-white/10"></div>

          ${p.deskripsi_main ? `<p class="text-gray-900 text-sm leading-relaxed">${p.deskripsi_main}</p>` : ""}

          ${p.deskripsi_sub
            ? `<ul class="flex flex-col gap-2">
                ${(Array.isArray(p.deskripsi_sub) ? p.deskripsi_sub : [p.deskripsi_sub])
                  .map(item => `<li class="text-gray-600 text-sm flex gap-1">${item}</li>`)
                  .join("")}
              </ul>`
            : ""}

          <div class="flex gap-3 text-20 mt-4">
            <button
              onclick='addToCartFromDetail(${JSON.stringify(p).replace(/'/g, "&#39;")})'
              class="flex-1 inline-flex justify-center items-center gap-2 text-whitey bg-primary hover:bg-primary/98 font-semibold py-3.5 rounded-xl transition-all duration-200 active:scale-95 shadow-lg shadow-primary/30">
              + Keranjang
            </button>
            <button
              onclick='buyNow(${JSON.stringify(p).replace(/'/g, "&#39;")})'
              class="flex-1 inline-flex justify-center items-center gap-2 font-semibold py-3.5 rounded-xl border-2 border-primary text-primary hover:bg-primary/98 hover:text-white transition-all duration-200 active:scale-95">
              Beli Langsung
            </button>
          </div>
        </div>
      </section>

      <!-- Rekomendasi -->
      ${rekoHTML}
    `;

    // Carousel logic
    let current = 0;
    const track     = document.getElementById("carousel-track");
    const thumbBtns = document.querySelectorAll(".thumb-btn");

    function goTo(index) {
      current = (index + total) % total;
      track.style.transform = `translateX(-${current * 100}%)`;
      thumbBtns.forEach((t, i) => {
        t.classList.toggle("ring-2", i === current);
        t.classList.toggle("ring-primary", i === current);
      });
    }

    document.getElementById("btn-prev")?.addEventListener("click", () => goTo(current - 1));
    document.getElementById("btn-next")?.addEventListener("click", () => goTo(current + 1));
    thumbBtns.forEach(t => t.addEventListener("click", () => goTo(+t.dataset.index)));

    if (typeof updateCartBadge === "function") updateCartBadge();

  } catch (err) {
    console.error("Detail error:", err);
    container.innerHTML = `<p class="text-center text-red-400 py-20">${err.message}</p>`;
  }
}

showDetail();
