const mediaList = document.getElementById("media-list");
const statusMedia = document.getElementById("status-media");
const searchMedia = document.getElementById("search-media");
const filterButtons = document.querySelectorAll(".filter-btn");
const paginationEl = document.getElementById("pagination");

let mediaData = [];
let tipeAktif = "semua";
let searchTimer = null;

function renderMedia() {
    const hasil = mediaData.filter((item) => {
        if (tipeAktif === "semua") return true;
        return item.type === tipeAktif;
    });

    if (hasil.length === 0) {
        mediaList.innerHTML = "";
        statusMedia.textContent = "Konten belum tersedia atau tidak ditemukan.";
        return;
    }

    statusMedia.textContent = `Menampilkan ${hasil.length} konten`;

    mediaList.innerHTML = hasil.map((item) => {
        const infoTambahan = item.type === "movie"
            ? `Durasi: ${aman(item.duration ?? "-")} menit`
            : `Episode: ${aman(item.episodes ?? "-")}`;

        const gambar = item.thumbnail_url
            ? `<img src="${aman(item.thumbnail_url)}" alt="Thumbnail ${aman(item.title)}" class="w-full h-48 object-cover">`
            : `<div class="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500 text-sm">Tidak ada thumbnail</div>`;

        return `
            <article class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                ${gambar}
                <div class="p-5">
                    <span class="inline-block text-xs uppercase font-semibold px-2 py-0.5 rounded bg-hero text-blue-600 mb-2">
                        ${aman(item.type)}
                    </span>
                    <h3 class="text-lg font-bold mb-1 text-gray-900">
                        ${aman(item.title)}
                    </h3>
                    <p class="text-gray-600 text-sm mb-1">Genre: ${aman(item.genre || "-")}</p>
                    <p class="text-gray-600 text-sm mb-1">Tahun: ${aman(item.year || "-")}</p>
                    <p class="text-gray-600 text-sm">${infoTambahan}</p>
                </div>
            </article>
        `;
    }).join("");
}

function renderPagination(meta) {
    paginationEl.innerHTML = "";
    if (!meta || meta.last_page <= 1) return;

    if (meta.current_page > 1) {
        const prevBtn = document.createElement("button");
        prevBtn.textContent = "Sebelumnya";
        prevBtn.className = "px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 cursor-pointer";
        prevBtn.addEventListener("click", () => ambilMedia(meta.current_page - 1));
        paginationEl.appendChild(prevBtn);
    }

    if (meta.current_page < meta.last_page) {
        const nextBtn = document.createElement("button");
        nextBtn.textContent = "Berikutnya";
        nextBtn.className = "px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 cursor-pointer";
        nextBtn.addEventListener("click", () => ambilMedia(meta.current_page + 1));
        paginationEl.appendChild(nextBtn);
    }
}

async function ambilMedia(page = 1) {
    statusMedia.textContent = "Memuat konten FlipPlay...";
    mediaList.innerHTML = "";

    const keyword = searchMedia.value.trim();
    const query = new URLSearchParams({ page });
    if (keyword) query.set("search", keyword);

    try {
        const result = await apiFetch(`/media?${query.toString()}`);
        mediaData = Array.isArray(result.data) ? result.data : [];
        renderMedia();
        renderPagination(result.meta);
    } catch (error) {
        statusMedia.textContent = `Gagal memuat konten: ${error.message}`;
    }
}

searchMedia.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => ambilMedia(1), 300);
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        tipeAktif = button.dataset.type;

        filterButtons.forEach((item) => {
            item.classList.remove("bg-blue-600", "text-white");
            item.classList.add("bg-white", "border", "border-gray-300");
        });

        button.classList.remove("bg-white", "border", "border-gray-300");
        button.classList.add("bg-blue-600", "text-white");

        renderMedia();
    });
});

ambilMedia();