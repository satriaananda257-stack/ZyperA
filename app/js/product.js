let products = [];
const api =`https://dewbzxmfvjhcozrktayj.supabase.co/rest/v1/dataproduct_v1?select=*`

async function product() {
  try {
    let response = await fetch(api, {
      headers: {
        apikey:"sb_publishable_Cj5lUP8E-NjzXqSAxQNcyA_Hzh-b2lJ",
        Authorization : "sb_publishable_Cj5lUP8E-NjzXqSAxQNcyA_Hzh-b2lJ"
      }
    });
    if (!response.ok) throw new Error("Data tidak terbaca");
    products = await response.json();
    rekomendasi();

    const afterCategory = applyCategoryFilter(products);
    const afterSearch   = applySearchFilter(afterCategory);
    tampilkan(afterSearch);
  } catch (error) {
    console.log("Error :", error);
  }
}

function applyCategoryFilter(list) {
  const params   = new URLSearchParams(window.location.search);
  const category = params.get("category");
  const info     = document.getElementById("search-info");

  if (!category) return list;

  const keyword  = category.toLowerCase().trim();
  const filtered = list.filter(p =>
    p.category && p.category.toLowerCase().includes(keyword)
  );

  const q = params.get("q");
  if (!q && info) {
    const label = category.charAt(0).toUpperCase() + category.slice(1);
    info.textContent = filtered.length > 0
      ? `${filtered.length} produk dalam kategori "${label}"`
      : `Tidak ada produk dalam kategori "${label}"`;
    info.classList.remove("hidden");
  }

  return filtered;
}

function rekomendasi() {
  let container = document.getElementById("product-req");

  let req_products = [...products].slice(0, 4);

  let html = "";

  req_products.forEach((p) => {
    html += `
      <div class="w-full h-auto bg-white shadow-sm p-6">
        <a href="/pages/detail.html?id=${p.id}" class="flex flex-col flex-1 text-center">
          <div class="flex justify-center items-center mb-4">
            <img class="object-contain" src="${p.image_main}" alt="${p.title}">
          </div>
        </a>
      </div>
    `;
  });

  container.innerHTML = html;
}

function tampilkan(list) {
  let container = document.getElementById("product");
  const data = list || products;

  let html = "";
  data.forEach((p) => {
    const stars = Math.round(p.rating?.rate || 4);
    const starHTML = Array.from({ length: 1 }, (_, i) =>
      `<svg class="w-4 h-4 ${i < stars ? "text-yellow-400" : "text-gray-300"}" fill="currentColor" viewBox="0 0 24 24"><path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z"/></svg>`
    ).join("");
    let idr = Math.round(p.price)

if (idr >= 1000) {
  idr = idr.toLocaleString('id-ID');
} else {
  idr = idr;
}


    html += `
<div class=" bg-white px-2 border border-gray-200 rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md min-h-30">
  <a href="/pages/detail.html?id=${p.id}" class="flex flex-col flex-1">
    <div class="flex justify-center items-center mb-4 ">
      <img class="object-contain" src="${p.image_main}" alt="${p.title}" />
    </div>
    <h5 class="text-sm font-semibold text-gray-800 line-clamp-1 mb-1 flex-1">${p.title}</h5>    
    <h3 class="text-lg font-semibold text-gray-900">Rp${idr}</h3> 
     <div class="flex items-center gap-1 mb-2">
      ${starHTML}
      <p class="text-xs text-gray-500 ml-1">${p.rating_rate}</p>
      <p class="text-xs text-gray-500 ml-1 border-s pl-1">${p.rating_count} terjual</p>
    </div>
    <p class="text-xs text-gray-400 capitalize mb-3">${p.category}</p>
  </a>
</div>`;
  });
  container.innerHTML = html;
}

document.addEventListener("DOMContentLoaded", () => {
  product();
});
