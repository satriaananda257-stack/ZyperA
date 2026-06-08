let siswa = [];
async function loadData() {
  try {
    const res = await fetch("/app/data/user.json");
    if (!res.ok) throw new Error("Gagal fetch: " + res.status);
    siswa = await res.json();
  } catch (err) {
    console.error("Gagal load data:", err);
  }
}
function login() {
  if (siswa.length === 0) {
    alert("Data belum siap, coba lagi");
    return;
  }

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  const user = siswa.find(u => u.email === email && u.password === password);

  if (user) {
    localStorage.setItem("loggedIn", JSON.stringify(user));
    const redirect = sessionStorage.getItem("redirect_after_login");
    if (redirect) {
      sessionStorage.removeItem("redirect_after_login");
      window.location.href = redirect;
    } else {
      window.location.href = "../pages/home.html";
    }
  } else {
    const hasil = document.getElementById("hasil");
    if (hasil) hasil.textContent = "Email atau password salah.";
  }
}

function register(name, email, password) {
  const users = JSON.parse(localStorage.getItem("users") || "[]");

  const exists =
    users.find(u => u.email === email) ||
    siswa.find(u => u.email === email);

  if (exists) {
    return { success: false, error: "Email sudah terdaftar." };
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    password
  };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("loggedIn", JSON.stringify(newUser));

  return { success: true };
}

function isLoggedIn() {
  return !!localStorage.getItem("loggedIn");
}

function getLoggedInUser() {
  const data = localStorage.getItem("loggedIn");
  return data ? JSON.parse(data) : null;
}

function logout() {
  localStorage.removeItem("loggedIn");
  window.location.href = "/index.html";
}
function requireLogin() {
  if (!isLoggedIn()) {
    sessionStorage.setItem("redirect_after_login", window.location.href);
    window.location.href = "/pages/login.html";
  }
}

function authGuard() {
  requireLogin();
}

function guardCartActions() {
  const _origAdd = window.addToCart;

  if (typeof _origAdd === "function") {
    window.addToCart = function (produk) {
      if (!isLoggedIn()) {
        sessionStorage.setItem("redirect_after_login", "/pages/cart.html");
        window.location.href = "/pages/login.html";
        return;
      }
      _origAdd(produk);
    };
  }

  const _origCheckout = window.goToCheckout;

  if (typeof _origCheckout === "function") {
    window.goToCheckout = function () {
      if (!isLoggedIn()) {
        sessionStorage.setItem("redirect_after_login", "/pages/checkout.html");
        window.location.href = "/pages/login.html";
        return;
      }
      _origCheckout();
    };
  }
}

function initNavAuth() {
  const user = getLoggedInUser();
  const navAccount = document.getElementById("nav-account");
  if (!navAccount) return;

  if (user) {
    const avatar = "/images/profil.jpg";

    navAccount.innerHTML = `
      <div class="relative group">
        <button class="flex items-center gap-2">
          <img
            src="${avatar}"
            class="w-8 h-8 rounded-full object-cover"
            alt="profile"
          />
        </button>

        <div class="absolute right-0 top-full mt-3 w-44 bg-dark-secondary border border-white/10 rounded-xl shadow-xl opacity-0 invisible translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 z-50">

          <div class="px-4 py-3 border-b border-white/10">
            <p class="text-sm font-semibold text-white truncate">${user.name}</p>
            <p class="text-xs text-gray-500 truncate">${user.email}</p>
          </div>

          <a href="/pages/profile.html" class="block px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition">
            Profil
          </a>

          <button onclick="logout()" class="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-white/5 hover:text-red-300 rounded-b-xl transition">
            Keluar
          </button>

        </div>
      </div>
    `;
  } else {
    navAccount.innerHTML = `
      <div class="relative group">
        <button class="flex items-center text-gray-400 hover:text-white transition">
          <iconify-icon icon="mdi:account-outline" class="text-2xl"></iconify-icon>
        </button>

        <div class="absolute right-0 top-full mt-3 w-40 bg-dark-secondary border border-white/10 rounded-xl shadow-xl opacity-0 invisible translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 z-50">

          <a href="/pages/login.html" class="block px-4 py-3 text-sm text-gray-300 hover:bg-white/5 rounded-t-xl transition">
            Login
          </a>

          <a href="/pages/signup.html" class="block px-4 py-3 text-sm text-gray-300 hover:bg-white/5 rounded-b-xl transition">
            Sign Up
          </a>

        </div>
      </div>
    `;
  }
}

function setupToggle(btnId, inputId) {
  const btn = document.getElementById(btnId);
  const input = document.getElementById(inputId);
  if (!btn || !input) return;

  const icon = btn.querySelector("iconify-icon");

  btn.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";

    if (icon) {
      icon.setAttribute("icon", show ? "mdi:eye" : "mdi:eye-off");
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadData();

  setupToggle("togglePassword", "password");
  setupToggle("toggleConfirmPassword", "confirmPassword");

  initNavAuth();

  setTimeout(guardCartActions, 100);

  const redirect = sessionStorage.getItem("redirect_after_login");
  if (redirect && isLoggedIn()) {
    sessionStorage.removeItem("redirect_after_login");
    window.location.href = redirect;
  }
});