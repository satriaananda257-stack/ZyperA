
function initSearch() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  searchInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const q = searchInput.value.trim();
    if (!q) return;
    window.location.href = "/pages/product.html?q=" + encodeURIComponent(q);
  });

  const q = new URLSearchParams(window.location.search).get("q");
  if (q) searchInput.value = q;
}

document.addEventListener("DOMContentLoaded", initSearch);


function applySearchFilter(products) {
  const q = new URLSearchParams(window.location.search).get("q");
  const info = document.getElementById("search-info");

  if (!q) {
    if (info) info.classList.add("hidden");
    return products;
  }

  const keyword = q.toLowerCase().trim();
  const filtered = products.filter(p =>
    (p.title    && p.title.toLowerCase().includes(keyword)) ||
    (p.category && p.category.toLowerCase().includes(keyword))
  );

  if (info) {
    info.textContent = filtered.length > 0
      ? `${filtered.length} produk ditemukan untuk "${q}"`
      : `Tidak ada produk untuk "${q}"`;
    info.classList.remove("hidden");
  }

  return filtered;
}
