// Satu variabel terpusat untuk base URL API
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

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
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
        // hapus token lokal meskipun request logout gagal
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userName");
        window.location.href = "./login.html";
    }
}

function clearFieldErrors(form) {
    form.querySelectorAll('[id^="error-"]').forEach((el) => {
        el.textContent = "";
    });
}

function showFieldErrors(form, errors = {}) {
    Object.entries(errors).forEach(([field, messages]) => {
        const errorEl = form.querySelector(`#error-${field}`);
        if (errorEl) {
            errorEl.textContent = Array.isArray(messages) ? messages[0] : messages;
        }
    });
}

function renderNavbar() {
    const authNav = document.getElementById("auth-nav");
    const creatorLink = document.getElementById("creator-studio-menu");
    if (!authNav) return;

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("userRole");
    const userName = localStorage.getItem("userName") || "Pengguna";

    if (creatorLink) {
        if (token && role === "creator") {
            creatorLink.classList.remove("hidden");
        } else {
            creatorLink.classList.add("hidden");
        }
    }

    if (token) {
        authNav.innerHTML = `
            <span class="text-sm text-gray-600">
                Halo, <strong>${aman(userName)}</strong>
                <span class="text-xs px-2 py-0.5 rounded bg-hero text-blue-600 font-semibold">${aman(role)}</span>
            </span>
            <button type="button" id="btn-logout" class="text-sm font-semibold px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition-colors cursor-pointer">
                Logout
            </button>
        `;
        document.getElementById("btn-logout").addEventListener("click", logoutUser);
    } else {
        authNav.innerHTML = `
            <a href="./login.html" class="text-sm font-semibold px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition-colors">
                Login
            </a>
            <a href="./register.html" class="text-sm font-semibold px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-hover transition-colors">
                Register
            </a>
        `;
    }
}

document.addEventListener("DOMContentLoaded", renderNavbar);