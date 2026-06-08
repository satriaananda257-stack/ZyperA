let hery = [];
let heroIndex = 0;
let artIndex = 0;

const api_slider = "https://dewbzxmfvjhcozrktayj.supabase.co/rest/v1/hero_slider?select=*";

async function hero() {
  try {
    const response = await fetch(api_slider, {
      headers: {
        apikey: "sb_publishable_Cj5lUP8E-NjzXqSAxQNcyA_Hzh-b2lJ",
        Authorization: "Bearer sb_publishable_Cj5lUP8E-NjzXqSAxQNcyA_Hzh-b2lJ",
      },
    });
    if (!response.ok) throw new Error("Data tidak terbaca");
    hery = await response.json();
    
    const heroImages = [];
    hery.forEach(item => {
      if (Array.isArray(item.image_hero)) {
        item.image_hero.forEach(img => heroImages.push(img));
      }
    });
    
    const artImages = [];
    hery.forEach(item => {
      if (Array.isArray(item.image_art)) {
        item.image_art.forEach(img => artImages.push(img));
      }
    });

    const applImages = [];
    hery.forEach(item => {
      if (Array.isArray(item.image_appl)) {
        item.image_appl.forEach(img => applImages.push(img));
      }
    });
    
    renderHeroSlider(heroImages);
    renderArtSlider(artImages);
    renderApplGrid(applImages);
    
    HeroSlider(heroImages);
    ArtSlider(artImages);
    
  } catch (error) {
    console.log("Error:", error);
  }
}

function renderHeroSlider(images) {
  const container = document.getElementById("hero");
  if (!container) return;
  container.innerHTML = `
    <div class="relative w-full h-full overflow-hidden mt-4">
      <div id="heroSlides" class="flex h-full transition-transform duration-500 ease-in-out">
        ${images.map(img => `
          <div class="min-w-full h-full">
            <img src="${img}" alt="" class="w-full h-full object-cover"/>
          </div>
        `).join("")}
      </div>
      <button id="heroPrev" class="absolute left-4 top-1/2 -translate-y-1/2 z-50 bg-black/50 px-4 py-2 rounded-full text-white">❮</button>
      <button id="heroNext" class="absolute right-4 top-1/2 -translate-y-1/2 z-50 bg-black/50 px-4 py-2 rounded-full text-white">❯</button>
    </div>
  `;
}
function HeroSlider(images) {
  const slidesContainer = document.getElementById("heroSlides");
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  
  function update() {
    slidesContainer.style.transform = `translateX(-${heroIndex * 100}%)`;
  }
  
  nextBtn.addEventListener("click", () => {
    heroIndex = (heroIndex + 1) % images.length;
    update();
  });
  prevBtn.addEventListener("click", () => {
    heroIndex = (heroIndex - 1 + images.length) % images.length;
    update();
  });
  
  setInterval(() => {
    heroIndex = (heroIndex + 1) % images.length;
    update();
  }, 5000);
}

function renderArtSlider(images) {
  const container = document.getElementById("image_art");
  if (!container) return;
  container.innerHTML = `
    <div class="relative w-full h-full overflow-hidden mt-4">
      <div id="artSlides" class="flex w-90 h-full -translate-x-35 transition-transform duration-500 ease-in-out">
        ${images.map(img => `
          <div class="flex min-w-150 h-full gap-2">
            <img src="${img}" alt="" class="w-140 h-100"/>
          </div>
        `).join("")}
      </div>
      <button id="artPrev" class="absolute left-4 top-1/2 -translate-y-1/2 z-50 bg-black/50 px-4 py-2 rounded-full text-white">❮</button>
      <button id="artNext" class="absolute right-4 top-1/2 -translate-y-1/2 z-50 bg-black/50 px-4 py-2 rounded-full text-white">❯</button>
    </div>
  `;
}


function ArtSlider(images) {
  const slidesContainer = document.getElementById("artSlides");
  const prevBtn = document.getElementById("artPrev");
  const nextBtn = document.getElementById("artNext");
  
  function update() {
    slidesContainer.style.transform = `translateX(-${artIndex * 165}%)`;
  }
  
  nextBtn.addEventListener("click", () => {
    artIndex = (artIndex + 1) % images.length;
    update();
  });
  prevBtn.addEventListener("click", () => {
    artIndex = (artIndex - 1 + images.length) % images.length;
    update();
  });
  
  setInterval(() => {
    artIndex = (artIndex + 1) % images.length;
    update();
  }, 5000);
}

function renderApplGrid(images) {
  const container = document.getElementById("image_applications");
  if (!container || images.length === 0) return;

  // Label per gambar (fallback ke kosong jika tidak cukup)
  const labels = [
    "Illustration", "Game Design", "Video Editing",
    "Education Design", "Industrial", "Fashion Design"
  ];

  container.innerHTML = images.map((img, i) => `
    <picture class="relative overflow-hidden text-center text-2xl font-semibold">
      <img src="${img}" class="block w-full h-150 object-cover transition-transform duration-900 hover:scale-110" alt="${labels[i] || ''}">
      <div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-linear-to-t from-dark-primary/60 to-dark-secondary/0"></div>
      <h1 class="absolute bottom-2 left-1/2 -translate-x-1/2 text-white font-semibold">${labels[i] || ''}</h1>
    </picture>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  hero();
});