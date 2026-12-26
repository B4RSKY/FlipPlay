// ==========================================
// 1. Ambil Elemen HTML
// ==========================================
const mediaList = document.getElementById("media-list");
const statusMedia = document.getElementById("status-media");
const searchMedia = document.getElementById("search-media");
const searchClearBtn = document.getElementById("search-clear");
const filterButtons = document.querySelectorAll(".filter-btn");
const filterIndicator = document.getElementById("filter-indicator");
const paginationEl = document.getElementById("pagination");

// Elemen Hero
const heroBackdrop = document.getElementById("hero-backdrop");
const heroEyebrow = document.getElementById("hero-eyebrow");
const heroTitle = document.getElementById("hero-title");
const heroMeta = document.getElementById("hero-meta");
const heroDesc = document.getElementById("hero-desc");
const heroPrimaryBtn = document.getElementById("hero-primary-btn");
const statTotal = document.getElementById("stat-total");
const statMovies = document.getElementById("stat-movies");
const statSeries = document.getElementById("stat-series");
const statNovels = document.getElementById("stat-novels");

// Elemen Modal Detail
const modalBackdrop = document.getElementById("media-modal");
const modalCloseBtn = document.getElementById("modal-close");
const modalCover = document.getElementById("modal-cover");
const modalType = document.getElementById("modal-type");
const modalTitle = document.getElementById("modal-title");
const modalGenre = document.getElementById("modal-genre");
const modalYear = document.getElementById("modal-year");
const modalExtraLabel = document.getElementById("modal-extra-label");
const modalExtraValue = document.getElementById("modal-extra-value");

const contactForm = document.getElementById("contact-form");

// State
let mediaData = [];
let tipeAktif = "semua";
let searchTimer = null;
let spotlightItem = null;

// ==========================================
// 2. Fungsi Navigasi Halus & Scroll Spy
//    (Navbar ikut berubah saat diklik / discroll, URL tetap bersih tanpa '#')
// ==========================================
function pindahKeSection(idSection, namaNav) {
    const target = document.getElementById(idSection);
    if (!target) return;

    if (namaNav) setNavAktif(namaNav);
    target.scrollIntoView({ behavior: "smooth", block: "start" });

    // Bersihkan hash di URL agar tetap rapi
    if (window.location.hash) {
        history.replaceState(null, "", window.location.pathname);
    }
}

function initScrollSpy() {
    const sections = [
        { id: "beranda", nav: "beranda" },
        { id: "katalog", nav: "katalog" },
        { id: "kontak", nav: "kontak" },
    ];

    const cekPosisi = () => {
        const posisiScroll = window.scrollY + window.innerHeight * 0.35;
        let aktif = "beranda";

        sections.forEach((sec) => {
            const el = document.getElementById(sec.id);
            if (el && posisiScroll >= el.offsetTop) {
                aktif = sec.nav;
            }
        });

        setNavAktif(aktif);
    };

    window.addEventListener("scroll", cekPosisi, { passive: true });
    cekPosisi();
}

// Pasang event klik pada semua link navigasi section
document.querySelectorAll("[data-scroll]").forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        pindahKeSection(link.dataset.scroll, link.dataset.nav || link.dataset.scroll);
    });
});

// ==========================================
// 3. Fungsi Bantu Tampilan
// ==========================================
function formatInfoMedia(item) {
    if (item.type === "movie") {
        return `${aman(item.duration ?? "-")} menit`;
    }
    if (item.type === "novel") {
        return `${aman(item.chapters ?? item.episodes ?? "-")} bab`;
    }
    return `${aman(item.episodes ?? "-")} episode`;
}

function getKelasTipe(type) {
    if (type === "series") return "series";
    if (type === "novel") return "novel";
    return "";
}

function tampilkanSkeleton(jumlah = 8) {
    mediaList.innerHTML = Array.from({ length: jumlah })
        .map(
            () => `
            <div class="skeleton-card" aria-hidden="true">
                <div class="skeleton-block skeleton-thumb"></div>
                <div class="skeleton-lines">
                    <div class="skeleton-block skeleton-line" style="width: 72%;"></div>
                    <div class="skeleton-block skeleton-line" style="width: 48%;"></div>
                    <div class="skeleton-block skeleton-line" style="width: 34%; margin-top: 6px;"></div>
                </div>
            </div>
        `
        )
        .join("");
}

function geserIndikatorFilter() {
    const idx = Array.from(filterButtons).findIndex((btn) => btn.dataset.type === tipeAktif);
    if (filterIndicator && idx >= 0) {
        filterIndicator.style.transform = `translateX(calc(${idx} * (100% + 2px)))`;
    }
    filterButtons.forEach((btn) => {
        const aktif = btn.dataset.type === tipeAktif;
        btn.classList.toggle("is-active", aktif);
        btn.setAttribute("aria-pressed", String(aktif));
    });
}

// ==========================================
// 4. Spotlight Hero (Dinamis dari API)
// ==========================================
function perbaruiStatistik(list, meta) {
    const jumlahMovie = list.filter((item) => item.type === "movie").length;
    const jumlahSeries = list.filter((item) => item.type === "series").length;
    const jumlahNovel = list.filter((item) => item.type === "novel").length;
    const total = meta?.total ?? list.length;

    if (statTotal) statTotal.textContent = String(total);
    if (statMovies) statMovies.textContent = String(jumlahMovie);
    if (statSeries) statSeries.textContent = String(jumlahSeries);
    if (statNovels) statNovels.textContent = String(jumlahNovel);
}

function perbaruiHero(list) {
    if (!heroTitle || list.length === 0) return;

    const unggulan = list.find((item) => Boolean(item.thumbnail_url)) || list[0];
    spotlightItem = unggulan;

    if (heroEyebrow) {
        const labelTipe = { movie: "Sorotan Movie", series: "Sorotan Series", novel: "Sorotan Novel" };
        heroEyebrow.textContent = labelTipe[unggulan.type] || "Sorotan FlipPlay";
    }
    heroTitle.textContent = unggulan.title || "FlipPlay";
    heroMeta.innerHTML = `
        <span>${aman(unggulan.genre || "Umum")}</span>
        <span class="sep">&middot;</span>
        <span>${aman(unggulan.year || "-")}</span>
        <span class="sep">&middot;</span>
        <span>${formatInfoMedia(unggulan)}</span>
    `;
    heroDesc.textContent = `Tersedia sekarang di katalog FlipPlay. Klik Lihat Detail untuk informasi lengkap ${unggulan.title}.`;

    heroPrimaryBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg>
        Lihat Detail
    `;
    heroPrimaryBtn.onclick = (e) => {
        e.preventDefault();
        bukaModal(spotlightItem);
    };

    if (heroBackdrop && unggulan.thumbnail_url) {
        const img = new Image();
        img.src = unggulan.thumbnail_url;
        img.alt = `Banner ${unggulan.title}`;
        img.onload = () => {
            heroBackdrop.innerHTML = "";
            heroBackdrop.appendChild(img);
            requestAnimationFrame(() => img.classList.add("is-loaded"));
        };
    }
}

// ==========================================
// 5. Modal Detail Media
// ==========================================
function bukaModal(item) {
    if (!modalBackdrop || !item) return;

    modalTitle.textContent = item.title || "-";
    modalType.textContent = item.type || "media";
    modalType.className = `type-badge ${getKelasTipe(item.type)}`;
    modalGenre.textContent = item.genre || "-";
    modalYear.textContent = item.year || "-";

    if (item.type === "movie") {
        modalExtraLabel.textContent = "Durasi";
        modalExtraValue.textContent = item.duration ? `${item.duration} menit` : "-";
    } else if (item.type === "novel") {
        const bab = item.chapters ?? item.episodes;
        modalExtraLabel.textContent = "Bab";
        modalExtraValue.textContent = bab ? `${bab} bab` : "-";
    } else {
        modalExtraLabel.textContent = "Episode";
        modalExtraValue.textContent = item.episodes ? `${item.episodes} episode` : "-";
    }

    modalCover.innerHTML = item.thumbnail_url
        ? `<img src="${aman(item.thumbnail_url)}" alt="Cover ${aman(item.title)}">`
        : `<div class="media-thumb-placeholder">Tidak ada thumbnail</div>`;

    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function tutupModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

// ==========================================
// 6. Render Katalog & Pagination
// ==========================================
function tampilkanMedia() {
    const hasil = mediaData.filter((item) => {
        if (tipeAktif === "semua") return true;
        return item.type === tipeAktif;
    });

    if (hasil.length === 0) {
        statusMedia.textContent = "";
        mediaList.innerHTML = `
            <div class="empty-state">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" style="margin: 0 auto; color: var(--text-muted);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <h3>Konten tidak ditemukan</h3>
                <p>Coba kata kunci lain atau ubah filter tipe media.</p>
                <button type="button" class="btn btn-outline btn-sm" id="reset-filter-btn">Reset Filter</button>
            </div>
        `;
        document.getElementById("reset-filter-btn")?.addEventListener("click", () => {
            searchMedia.value = "";
            searchClearBtn.classList.add("hidden");
            tipeAktif = "semua";
            geserIndikatorFilter();
            ambilMedia(1);
        });
        return;
    }

    statusMedia.textContent = `Menampilkan ${hasil.length} judul`;

    mediaList.innerHTML = hasil
        .map((item, idx) => {
            const kelasTipe = getKelasTipe(item.type);
            const gambar = item.thumbnail_url
                ? `<img src="${aman(item.thumbnail_url)}" alt="Thumbnail ${aman(item.title)}" loading="lazy">`
                : `
                    <div class="media-thumb-placeholder">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 9l5 3-5 3V9z"/></svg>
                        <span>No Cover</span>
                    </div>
                `;

            return `
                <article
                    class="media-card"
                    style="--i: ${idx}"
                    tabindex="0"
                    role="button"
                    aria-label="Lihat detail ${aman(item.title)}"
                    data-media-id="${item.id}"
                >
                    <div class="media-thumb">
                        ${gambar}
                        <span class="type-badge floating ${kelasTipe}">${aman(item.type)}</span>
                        <span class="play-hint" aria-hidden="true">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg>
                        </span>
                    </div>
                    <div class="media-body">
                        <h3 class="media-title">${aman(item.title)}</h3>
                        <p class="media-meta">${aman(item.genre || "Umum")} &middot; ${aman(item.year || "-")}</p>
                        <div class="media-footer-row">
                            <span>${formatInfoMedia(item)}</span>
                            <span class="media-arrow" aria-hidden="true">&rarr;</span>
                        </div>
                    </div>
                </article>
            `;
        })
        .join("");

    // Buka modal saat kartu diklik atau ditekan Enter/Space
    mediaList.querySelectorAll(".media-card").forEach((card) => {
        const item = mediaData.find((m) => m.id === Number(card.dataset.mediaId));
        if (!item) return;

        card.addEventListener("click", () => bukaModal(item));
        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                bukaModal(item);
            }
        });
    });
}

function tampilkanPagination(meta) {
    paginationEl.innerHTML = "";
    if (!meta || meta.last_page <= 1) return;

    const pindahHalaman = (page) => {
        ambilMedia(page);
        pindahKeSection("katalog", "katalog");
    };

    const tombolPrev = document.createElement("button");
    tombolPrev.type = "button";
    tombolPrev.textContent = "Sebelumnya";
    tombolPrev.className = "page-btn";
    tombolPrev.disabled = meta.current_page <= 1;
    tombolPrev.addEventListener("click", () => pindahHalaman(meta.current_page - 1));
    paginationEl.appendChild(tombolPrev);

    for (let p = 1; p <= meta.last_page; p++) {
        const tombolAngka = document.createElement("button");
        tombolAngka.type = "button";
        tombolAngka.textContent = String(p);
        tombolAngka.className = `page-btn ${p === meta.current_page ? "is-active" : ""}`;
        tombolAngka.addEventListener("click", () => pindahHalaman(p));
        paginationEl.appendChild(tombolAngka);
    }

    const tombolNext = document.createElement("button");
    tombolNext.type = "button";
    tombolNext.textContent = "Berikutnya";
    tombolNext.className = "page-btn";
    tombolNext.disabled = meta.current_page >= meta.last_page;
    tombolNext.addEventListener("click", () => pindahHalaman(meta.current_page + 1));
    paginationEl.appendChild(tombolNext);
}

// ==========================================
// 7. Ambil Data dari Backend Laravel
// ==========================================
async function ambilMedia(page = 1) {
    statusMedia.textContent = "Memuat katalog FlipPlay...";
    tampilkanSkeleton(8);

    const keyword = searchMedia.value.trim();
    const query = new URLSearchParams({ page });
    if (keyword) query.set("search", keyword);

    try {
        const result = await apiFetch(`/media?${query.toString()}`);
        mediaData = Array.isArray(result.data) ? result.data : [];

        if (page === 1 && !keyword) {
            perbaruiStatistik(mediaData, result.meta);
            perbaruiHero(mediaData);
        }

        tampilkanMedia();
        tampilkanPagination(result.meta);
    } catch (error) {
        statusMedia.textContent = "";
        mediaList.innerHTML = `
            <div class="empty-state">
                <h3>Gagal memuat katalog</h3>
                <p>${aman(error.message)}</p>
                <button type="button" class="btn btn-primary btn-sm" id="retry-btn">Coba Lagi</button>
            </div>
        `;
        document.getElementById("retry-btn")?.addEventListener("click", () => ambilMedia(page));
    }
}

// ==========================================
// 8. Event Listener
// ==========================================
searchMedia.addEventListener("input", () => {
    searchClearBtn.classList.toggle("hidden", !searchMedia.value.trim());
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => ambilMedia(1), 300);
});

searchClearBtn.addEventListener("click", () => {
    searchMedia.value = "";
    searchClearBtn.classList.add("hidden");
    searchMedia.focus();
    ambilMedia(1);
});

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        tipeAktif = btn.dataset.type;
        geserIndikatorFilter();
        tampilkanMedia();
    });
});

modalCloseBtn.addEventListener("click", tutupModal);
modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) tutupModal();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") tutupModal();
});

contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("nama").value.trim() || "teman";
    contactForm.reset();
    showToast(`Terima kasih, ${nama}! Pesanmu sudah dikirim.`, "success");
});

// Jalankan pertama kali saat halaman dibuka
geserIndikatorFilter();
initScrollSpy();
ambilMedia(1);
