const API_BASE_URL = "http://127.0.0.1:8000/api";

function aman(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, (huruf) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    }[huruf]));
}

async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        Accept: "application/json",
        ...options.headers,
    };

    if (!(options.body instanceof FormData) && options.body) {
        headers["Content-Type"] = "application/json";
    }

    // Kirim token JWT jika user sudah login
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401 && endpoint !== "/auth/login") {
        handleExpiredSession();
        const err = new Error("Sesi kamu telah berakhir, silakan login kembali.");
        err.status = 401;
        throw err;
    }

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const error = new Error(errorBody?.message || `Terjadi kesalahan (HTTP ${response.status})`);
        error.status = response.status;
        error.body = errorBody;
        throw error;
    }

    if (response.status === 204) return null;
    return response.json();
}

function handleExpiredSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    sessionStorage.setItem("authNotice", "Sesi kamu telah berakhir, silakan login kembali.");

    if (!window.location.pathname.endsWith("login.html")) {
        window.location.href = "./login.html";
    }
}

async function logoutUser() {
    try {
        await apiFetch("/auth/logout", { method: "POST" });
    } catch (_) {
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userName");
        window.location.href = "./login.html";
    }
}

async function loadMediaStats() {
    try {
        const stats = await apiFetch("/media/stats");
        const totalEl = document.querySelector("#stat-total");
        const movieEl = document.querySelector("#stat-movies");
        const seriesEl = document.querySelector("#stat-series");
        const novelEl = document.querySelector("#stat-novels");

        if (totalEl) totalEl.textContent = stats.total;
        if (movieEl) movieEl.textContent = stats.movie;
        if (seriesEl) seriesEl.textContent = stats.series;
        if (novelEl) novelEl.textContent = stats.novel;
    } catch (error) {
        console.error("Gagal memuat counter:", error.message);
    }
}

function clearFieldErrors(form) {
    form.querySelectorAll('[id^="error-"]').forEach((el) => {
        el.textContent = "";
    });
    form.querySelectorAll(".has-error").forEach((el) => {
        el.classList.remove("has-error");
    });
}

function showFieldErrors(form, errors = {}) {
    let inputPertama = null;

    Object.entries(errors).forEach(([field, messages]) => {
        const errorEl = form.querySelector(`#error-${field}`);
        if (errorEl) {
            errorEl.textContent = Array.isArray(messages) ? messages[0] : messages;
        }

        const inputEl = form.querySelector(`[name="${field}"], #${field}`);
        if (inputEl) {
            inputEl.classList.add("has-error");
            if (!inputPertama) inputPertama = inputEl;
        }
    });

    if (inputPertama) {
        inputPertama.focus();
        inputPertama.classList.remove("shake");
        void inputPertama.offsetWidth;
        inputPertama.classList.add("shake");
    }
}

function showToast(pesan, tipe = "info", durasi = 3000) {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        container.className = "toast-container";
        container.setAttribute("aria-live", "polite");
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast ${tipe}`;
    toast.textContent = pesan;
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("is-visible"));

    setTimeout(() => {
        toast.classList.remove("is-visible");
        setTimeout(() => toast.remove(), 260);
    }, durasi);
}

function setNavAktif(namaMenu) {
    document.querySelectorAll("[data-nav]").forEach((link) => {
        const aktif = link.dataset.nav === namaMenu;
        link.classList.toggle("is-active", aktif);
        if (aktif) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
}

function renderNavbar() {
    const authNav = document.getElementById("auth-nav");
    const mobileAuthNav = document.getElementById("mobile-auth-nav");
    const creatorMenu = document.getElementById("creator-studio-menu");
    const mobileCreatorMenu = document.getElementById("mobile-creator-menu");
    const koleksiMenu = document.getElementById("koleksi-menu");
    const mobileKoleksiMenu = document.getElementById("mobile-koleksi-menu");
    const koleksiSection = document.getElementById("koleksi");

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("userRole") || "user";
    const userName = localStorage.getItem("userName") || "Pengguna";
    const inisial = userName.trim().charAt(0).toUpperCase() || "P";
    const isLoggedIn = Boolean(token);
    const isCreator = Boolean(token && role === "creator");

    if (koleksiMenu) koleksiMenu.classList.toggle("hidden", !isLoggedIn);
    if (mobileKoleksiMenu) mobileKoleksiMenu.classList.toggle("hidden", !isLoggedIn);
    if (koleksiSection) koleksiSection.classList.toggle("hidden", !isLoggedIn);

    if (creatorMenu) creatorMenu.classList.toggle("hidden", !isCreator);
    if (mobileCreatorMenu) mobileCreatorMenu.classList.toggle("hidden", !isCreator);

    const htmlAuth = isLoggedIn
        ? `
            <span class="user-pill">
                <span class="user-avatar" aria-hidden="true">${aman(inisial)}</span>
                <strong>${aman(userName)}</strong>
                <span class="role-tag">${aman(role)}</span>
            </span>
            <button type="button" class="btn btn-outline btn-sm" data-logout-btn>
                Logout
            </button>
        `
        : `
            <a href="./login.html" class="btn btn-outline btn-sm">Login</a>
            <a href="./register.html" class="btn btn-primary btn-sm">Register</a>
        `;

    if (authNav) authNav.innerHTML = htmlAuth;
    if (mobileAuthNav) mobileAuthNav.innerHTML = htmlAuth;

    document.querySelectorAll("[data-logout-btn]").forEach((btn) => {
        btn.addEventListener("click", logoutUser);
    });
}

function initNavbarInteractions() {
    const nav = document.querySelector(".fp-nav");
    if (nav && !nav.classList.contains("is-solid")) {
        const cekScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
        cekScroll();
        window.addEventListener("scroll", cekScroll, { passive: true });
    }

    const toggle = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (toggle && drawer) {
        const aturDrawer = (buka) => {
            toggle.classList.toggle("is-open", buka);
            drawer.classList.toggle("is-open", buka);
            toggle.setAttribute("aria-expanded", String(buka));
        };

        toggle.addEventListener("click", () => aturDrawer(!drawer.classList.contains("is-open")));
        drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => aturDrawer(false)));
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") aturDrawer(false);
        });
        window.addEventListener("resize", () => {
            if (window.innerWidth > 820) aturDrawer(false);
        });
    }
}

function initScrollReveal() {
    const elemen = document.querySelectorAll(".reveal");
    if (!elemen.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    elemen.forEach((el) => observer.observe(el));
}

function initPasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.togglePassword);
            if (!input) return;

            const tampil = input.type === "password";
            input.type = tampil ? "text" : "password";
            btn.setAttribute("aria-label", tampil ? "Sembunyikan password" : "Tampilkan password");
            btn.innerHTML = tampil
                ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
                : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderNavbar();
    initNavbarInteractions();
    initScrollReveal();
    initPasswordToggles();
});