const mediaList = document.getElementById("media-list");
const statusMedia = document.getElementById("status-media");
const searchMedia = document.getElementById("search-media");
const searchClearBtn = document.getElementById("search-clear");
const filterButtons = document.querySelectorAll(".filter-btn");
const filterIndicator = document.getElementById("filter-indicator");
const paginationEl = document.getElementById("pagination");

// Elemen Koleksi Favorit
const koleksiSection = document.getElementById("koleksi");
const koleksiMenu = document.getElementById("koleksi-menu");
const mobileKoleksiMenu = document.getElementById("mobile-koleksi-menu");
const koleksiGrid = document.getElementById("koleksi-grid");
const koleksiEmpty = document.getElementById("koleksi-empty");
const koleksiCount = document.getElementById("koleksi-count");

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
const modalFavBtn = document.getElementById("modal-fav-btn");

const contactForm = document.getElementById("contact-form");

const koleksiStatusFilter = document.getElementById("koleksi-status-filter");

// State
let mediaData = [];
let koleksiData = [];
let favoriteIds = new Set();
let tipeAktif = "semua";
let searchTimer = null;
let spotlightItem = null;
let modalItemAktif = null;
let koleksiStatusAktif = "";

function sudahLogin() {
    return Boolean(localStorage.getItem("token"));
}

function sinkronTampilanFavorit() {
    const login = sudahLogin();
    if (koleksiSection) koleksiSection.classList.toggle("hidden", !login);
    if (koleksiMenu) koleksiMenu.classList.toggle("hidden", !login);
    if (mobileKoleksiMenu) mobileKoleksiMenu.classList.toggle("hidden", !login);
}

function pindahKeSection(idSection, namaNav) {
    const target = document.getElementById(idSection);
    if (!target || target.classList.contains("hidden")) return;

    if (namaNav && typeof setNavAktif === "function") setNavAktif(namaNav);
    target.scrollIntoView({ behavior: "smooth", block: "start" });

    history.replaceState(null, "", `${window.location.pathname}#${idSection}`);
}

function initScrollSpy() {
    const sections = [
        { id: "beranda", nav: "beranda" },
        { id: "katalog", nav: "katalog" },
        { id: "koleksi", nav: "koleksi" },
        { id: "kontak", nav: "kontak" },
    ];

    const cekPosisi = () => {
        const posisiScroll = window.scrollY + window.innerHeight * 0.35;
        let aktif = "beranda";

        sections.forEach((sec) => {
            const el = document.getElementById(sec.id);
            if (!el || el.classList.contains("hidden")) return;
            if (posisiScroll >= el.offsetTop) {
                aktif = sec.nav;
            }
        });

        if (typeof setNavAktif === "function") setNavAktif(aktif);
    };

    window.addEventListener("scroll", cekPosisi, { passive: true });
    cekPosisi();
}

document.querySelectorAll("[data-scroll]").forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        pindahKeSection(link.dataset.scroll, link.dataset.nav || link.dataset.scroll);
    });
});

// Fungsi Bantu Tampilan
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

const LABEL_STATUS_KOLEKSI = {
    PLANNED: "PLANNED",
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETED: "COMPLETED",
};

function getKelasStatus(status) {
    if (status === "COMPLETED") return "is-completed";
    if (status === "IN_PROGRESS") return "is-progress";
    return "is-planned";
}

function buatHtmlThumbnail(item) {
    if (item.thumbnail_url) {
        return `<img src="${aman(item.thumbnail_url)}" alt="Thumbnail ${aman(item.title)}" loading="lazy">`;
    }
    return `
        <div class="media-thumb-placeholder">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 9l5 3-5 3V9z"/></svg>
            <span>No Cover</span>
        </div>
    `;
}

function tampilkanSkeleton(jumlah = 8) {
    if (!mediaList) return;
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

// Koleksi / Favorit User
async function ambilKoleksi(status = koleksiStatusAktif) {
    sinkronTampilanFavorit();

    if (!sudahLogin()) {
        koleksiData = [];
        favoriteIds = new Set();
        if (koleksiGrid && koleksiEmpty) {
            koleksiGrid.innerHTML = "";
        }
        return;
    }

    if (!koleksiGrid) return;

    try {
        const endpoint = status
            ? `/collection?status=${encodeURIComponent(status)}`
            : "/collection";

        const result = await apiFetch(endpoint);
        koleksiData = Array.isArray(result?.data) ? result.data : [];

        // Perbarui Set favoriteIds hanya saat menampilkan seluruh koleksi (tanpa filter)
        if (!status) {
            favoriteIds = new Set(koleksiData.map((item) => item.id));
        }

        tampilkanKoleksi();
        if (mediaData.length > 0) tampilkanMedia();
    } catch (error) {
        koleksiData = [];
        tampilkanKoleksi("Gagal memuat koleksi favorit.");
    }
}

function tampilkanKoleksi(pesanKosong = null) {
    if (!koleksiGrid || !koleksiEmpty) return;

    if (koleksiData.length === 0) {
        koleksiGrid.innerHTML = "";
        koleksiEmpty.textContent =
            pesanKosong ||
            (koleksiStatusAktif
                ? `Belum ada media dengan status ${koleksiStatusAktif}.`
                : "Belum ada media di koleksi favorit.");
        koleksiEmpty.classList.remove("hidden");
        return;
    }

    koleksiEmpty.classList.add("hidden");
    koleksiGrid.innerHTML = koleksiData
        .map((item, idx) => {
            const kelasTipe = getKelasTipe(item.type);
            const status = item.status || "PLANNED";
            const kelasStatus = getKelasStatus(status);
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
                        ${buatHtmlThumbnail(item)}
                        <span class="type-badge floating ${kelasTipe}">${aman(item.type)}</span>
                        <span class="status-badge floating ${kelasStatus}">${aman(LABEL_STATUS_KOLEKSI[status] || status)}</span>
                    </div>
                    <div class="media-body">
                        <h3 class="media-title">${aman(item.title)}</h3>
                        <p class="media-meta">${aman(item.genre || "Umum")} &middot; ${aman(item.year || "-")}</p>
                        <div class="media-footer-row">
                            <span>${formatInfoMedia(item)}</span>
                            <span class="media-arrow" aria-hidden="true">&rarr;</span>
                        </div>

                        <div class="koleksi-card-controls">
                            <div class="custom-dropdown card-status-dropdown" data-status-id="${item.id}" data-value="${status}">
                                <button
                                    type="button"
                                    class="custom-dropdown-trigger ${kelasStatus}"
                                    aria-haspopup="listbox"
                                    aria-expanded="false"
                                    aria-label="Ubah status ${aman(item.title)}"
                                >
                                    <span class="dropdown-label">${aman(LABEL_STATUS_KOLEKSI[status] || status)}</span>
                                    <svg class="dropdown-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                </button>
                                <ul class="custom-dropdown-menu" role="listbox">
                                    <li role="option" data-value="PLANNED" class="${status === "PLANNED" ? "is-selected" : ""}">PLANNED</li>
                                    <li role="option" data-value="IN_PROGRESS" class="${status === "IN_PROGRESS" ? "is-selected" : ""}">IN_PROGRESS</li>
                                    <li role="option" data-value="COMPLETED" class="${status === "COMPLETED" ? "is-selected" : ""}">COMPLETED</li>
                                </ul>
                            </div>
                            <button type="button" class="fav-btn is-saved" data-fav-id="${item.id}">
                                Hapus
                            </button>
                        </div>
                    </div>
                </article>
            `;
        })
        .join("");

    // Klik kartu untuk buka modal (kecuali klik tombol Hapus atau Custom Dropdown)
    koleksiGrid.querySelectorAll(".media-card").forEach((card) => {
        const item = koleksiData.find((m) => m.id === Number(card.dataset.mediaId));
        if (!item) return;

        card.addEventListener("click", (e) => {
            if (e.target.closest(".fav-btn") || e.target.closest(".custom-dropdown")) return;
            bukaModal(item);
        });
        card.addEventListener("keydown", (e) => {
            if (e.target.closest(".fav-btn") || e.target.closest(".custom-dropdown")) return;
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                bukaModal(item);
            }
        });
    });

    // Interaksi custom dropdown ubah status di setiap kartu
    koleksiGrid.querySelectorAll(".card-status-dropdown").forEach((dropdown) => {
        const trigger = dropdown.querySelector(".custom-dropdown-trigger");
        const mediaId = Number(dropdown.dataset.statusId);

        trigger.addEventListener("click", (e) => {
            e.stopPropagation();
            const sedangBuka = dropdown.classList.contains("is-open");
            tutupSemuaDropdown();
            if (!sedangBuka) {
                dropdown.classList.add("is-open");
                trigger.setAttribute("aria-expanded", "true");
            }
        });

        dropdown.querySelectorAll("li").forEach((opt) => {
            opt.addEventListener("click", (e) => {
                e.stopPropagation();
                const statusBaru = opt.dataset.value;
                tutupSemuaDropdown();
                if (statusBaru !== dropdown.dataset.value) {
                    ubahStatusKoleksi(mediaId, statusBaru);
                }
            });
        });
    });

    koleksiGrid.querySelectorAll(".fav-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleFavorit(Number(btn.dataset.favId));
        });
    });
}

async function ubahStatusKoleksi(mediaId, statusBaru) {
    if (!sudahLogin()) return;

    try {
        await apiFetch(`/collection/${mediaId}`, {
            method: "PATCH",
            body: JSON.stringify({ status: statusBaru }),
        });

        if (typeof showToast === "function") {
            showToast(`Status berhasil diubah ke ${statusBaru}.`, "success");
        }

        await ambilKoleksi(koleksiStatusAktif);
    } catch (error) {
        if (typeof showToast === "function") {
            showToast(error.message || "Gagal mengubah status koleksi.", "error");
        }
        await ambilKoleksi(koleksiStatusAktif);
    }
}

function tutupSemuaDropdown() {
    document.querySelectorAll(".custom-dropdown.is-open").forEach((dd) => {
        dd.classList.remove("is-open");
        dd.querySelector(".custom-dropdown-trigger")?.setAttribute("aria-expanded", "false");
    });
}

// Tutup dropdown jika klik di luar
document.addEventListener("click", (e) => {
    if (!e.target.closest(".custom-dropdown")) {
        tutupSemuaDropdown();
    }
});

// Interaksi dropdown filter status di atas koleksi
const filterDropdown = document.getElementById("koleksi-filter-dropdown");
if (filterDropdown) {
    const trigger = filterDropdown.querySelector(".custom-dropdown-trigger");
    const label = filterDropdown.querySelector(".dropdown-label");

    trigger?.addEventListener("click", (e) => {
        e.stopPropagation();
        const sedangBuka = filterDropdown.classList.contains("is-open");
        tutupSemuaDropdown();
        if (!sedangBuka) {
            filterDropdown.classList.add("is-open");
            trigger.setAttribute("aria-expanded", "true");
        }
    });

    filterDropdown.querySelectorAll("li").forEach((opt) => {
        opt.addEventListener("click", (e) => {
            e.stopPropagation();
            koleksiStatusAktif = opt.dataset.value;
            filterDropdown.dataset.value = koleksiStatusAktif;
            if (label) label.textContent = opt.textContent;
            filterDropdown.querySelectorAll("li").forEach((li) => li.classList.remove("is-selected"));
            opt.classList.add("is-selected");
            tutupSemuaDropdown();
            ambilKoleksi(koleksiStatusAktif);
        });
    });
}

async function toggleFavorit(mediaId) {
    if (!sudahLogin()) {
        if (typeof showToast === "function") {
            showToast("Silakan login dulu untuk menyimpan ke favorit.", "error");
        }
        return;
    }

    const sudahAda = favoriteIds.has(mediaId);

    try {
        if (sudahAda) {
            await apiFetch(`/collection/${mediaId}`, { method: "DELETE" });
            favoriteIds.delete(mediaId);
            if (typeof showToast === "function") {
                showToast("Media dihapus dari favorit.", "success");
            }
        } else {
            const result = await apiFetch("/collection", {
                method: "POST",
                body: JSON.stringify({ media_id: mediaId }),
            });
            favoriteIds.add(mediaId);
            const statusAwal = result?.data?.status || "PLANNED";
            if (typeof showToast === "function") {
                showToast(`Ditambahkan ke koleksi dengan status ${statusAwal}!`, "success");
            }
        }

        await ambilKoleksi(koleksiStatusAktif);
        if (modalItemAktif && modalItemAktif.id === mediaId) {
            perbaruiTombolFavModal(modalItemAktif);
        }
        tampilkanMedia();
    } catch (error) {
        if (typeof showToast === "function") {
            showToast(error.message || "Gagal memperbarui favorit.", "error");
        }
    }
}

// Spotlight Hero (Dinamis dari API)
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
    if (heroMeta) {
        heroMeta.innerHTML = `
            <span>${aman(unggulan.genre || "Umum")}</span>
            <span class="sep">&middot;</span>
            <span>${aman(unggulan.year || "-")}</span>
            <span class="sep">&middot;</span>
            <span>${formatInfoMedia(unggulan)}</span>
        `;
    }
    if (heroDesc) {
        heroDesc.textContent = `Tersedia sekarang di katalog FlipPlay. Klik Lihat Detail untuk informasi lengkap ${unggulan.title}.`;
    }

    if (heroPrimaryBtn) {
        heroPrimaryBtn.innerHTML = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg>
            Lihat Detail
        `;
        heroPrimaryBtn.onclick = (e) => {
            e.preventDefault();
            bukaModal(spotlightItem);
        };
    }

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

function perbaruiTombolFavModal(item) {
    if (!modalFavBtn) return;

    if (!sudahLogin() || !item) {
        modalFavBtn.classList.add("hidden");
        return;
    }

    const sudahFav = favoriteIds.has(item.id);
    modalFavBtn.classList.remove("hidden");
    modalFavBtn.classList.toggle("is-saved", sudahFav);
    modalFavBtn.textContent = sudahFav ? "★ Hapus dari Favorit" : "☆ Tambah ke Favorit";
    modalFavBtn.onclick = () => toggleFavorit(item.id);
}

// Modal Detail Media
function bukaModal(item) {
    if (!modalBackdrop || !item) return;

    if (modalTitle) modalTitle.textContent = item.title || "-";
    if (modalType) {
        modalType.textContent = item.type || "media";
        modalType.className = `type-badge ${getKelasTipe(item.type)}`;
    }
    if (modalGenre) modalGenre.textContent = item.genre || "-";
    if (modalYear) modalYear.textContent = item.year || "-";

    if (modalExtraLabel && modalExtraValue) {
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
    }

    if (modalCover) {
        modalCover.innerHTML = item.thumbnail_url
            ? `<img src="${aman(item.thumbnail_url)}" alt="Cover ${aman(item.title)}">`
            : `<div class="media-thumb-placeholder">Tidak ada thumbnail</div>`;
    }

    modalItemAktif = item;
    perbaruiTombolFavModal(item);
    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function tutupModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    modalItemAktif = null;
}

// Render Katalog & Pagination
function tampilkanMedia() {
    if (!mediaList || !statusMedia) return;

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
            if (searchMedia) searchMedia.value = "";
            if (searchClearBtn) searchClearBtn.classList.add("hidden");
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
                        ${buatHtmlThumbnail(item)}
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
    if (!paginationEl) return;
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

// Ambil Data dari Backend Laravel
async function ambilMedia(page = 1) {
    if (!mediaList || !statusMedia) return;

    statusMedia.textContent = "Memuat katalog FlipPlay...";
    tampilkanSkeleton(8);

    const keyword = searchMedia ? searchMedia.value.trim() : "";
    const query = new URLSearchParams({ page });
    if (keyword) query.set("search", keyword);

    try {
        const result = await apiFetch(`/media?${query.toString()}`);
        mediaData = Array.isArray(result?.data) ? result.data : [];

        if (page === 1 && !keyword) {
            perbaruiStatistik(mediaData, result?.meta);
            perbaruiHero(mediaData);
        }

        tampilkanMedia();
        tampilkanPagination(result?.meta);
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

// Event Listener
searchMedia?.addEventListener("input", () => {
    searchClearBtn?.classList.toggle("hidden", !searchMedia.value.trim());
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => ambilMedia(1), 300);
});

koleksiStatusFilter?.addEventListener("change", () => {
    koleksiStatusAktif = koleksiStatusFilter.value;
    ambilKoleksi(koleksiStatusAktif);
});

searchClearBtn?.addEventListener("click", () => {
    if (!searchMedia) return;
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

modalCloseBtn?.addEventListener("click", tutupModal);
modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) tutupModal();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") tutupModal();
});

contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("nama")?.value.trim() || "teman";
    contactForm.reset();
    if (typeof showToast === "function") {
        showToast(`Terima kasih, ${nama}! Pesanmu sudah dikirim.`, "success");
    }
});

// Inisialisasi
sinkronTampilanFavorit();
geserIndikatorFilter();
initScrollSpy();
ambilMedia(1);
ambilKoleksi();