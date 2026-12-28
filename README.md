
# FlipPlay

### Your Entertainment, One Platform.

Satu platform untuk menikmati hiburan digital. Streaming film dan series, serta membaca novel dalam satu tempat.

![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Frontend-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

## 📖 Tentang FlipPlay

**FlipPlay** adalah platform hiburan digital yang menggabungkan katalog streaming video dan bacaan digital dalam satu aplikasi web.

Pengguna dapat menjelajahi berbagai kategori hiburan, mulai dari **Movie**, **Series**, hingga **Novel**. FlipPlay juga menyediakan fitur koleksi pribadi agar pengguna dapat menyimpan media favorit mereka.

Proyek ini dikembangkan secara bertahap sebagai bagian dari Praktikum Pemrograman Web Modul 1–6 dan dilanjutkan untuk memenuhi tugas akhir praktikum.

### 🏗️ Arsitektur Aplikasi

FlipPlay menggunakan arsitektur terpisah antara frontend dan backend:

| Komponen        | Teknologi                      | Deskripsi                                       |
| --------------- | ------------------------------ | ----------------------------------------------- |
| Backend         | Laravel 12                     | REST API untuk pengelolaan data dan autentikasi |
| Database        | MySQL                          | Penyimpanan data aplikasi                       |
| Authentication  | JWT                            | Autentikasi berbasis token                      |
| Authorization   | RBAC                           | Pembatasan akses berdasarkan role               |
| Frontend        | HTML, Tailwind CSS, JavaScript | Antarmuka pengguna                              |
| API Integration | Fetch API                      | Komunikasi frontend dengan backend              |
| API Testing     | Postman                        | Pengujian endpoint REST API                     |

---

## 📑 Daftar Isi

1. [Teknologi](#-teknologi-yang-digunakan)
2. [Struktur Proyek](#-struktur-proyek)
3. [Persyaratan Sistem](#-persyaratan-sistem)
4. [Instalasi dan Konfigurasi](#-instalasi-dan-konfigurasi)
5. [Akun Uji Coba](#-akun-uji-coba)
6. [Fitur Aplikasi](#-fitur-aplikasi)
7. [Dokumentasi Endpoint API](#-dokumentasi-endpoint-api)
8. [Pengujian API](#-pengujian-api-dengan-postman)

---

## 🛠️ Teknologi yang Digunakan

### Backend

- **PHP 8.2+**
- **Laravel 12**
- **MySQL**
- **Eloquent ORM**
- **JWT Authentication** — `php-open-source-saver/jwt-auth`
- **Laravel Storage** — penyimpanan file thumbnail melalui public disk.

### Frontend

- **HTML5**
- **Tailwind CSS**
- **Vanilla JavaScript (ES6+)**
- **Fetch API**
- **Google Fonts**
  - Bricolage Grotesque
  - Plus Jakarta Sans

### Development & Testing

- Visual Studio Code
- Laragon / XAMPP
- Composer
- Postman
- VS Code Live Server

---

## 📁 Struktur Proyek

```text
FlipPlay/
│
├── FlipPlay-api/                  # Backend REST API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/       # API Controllers
│   │   │   ├── Middleware/        # Role Middleware
│   │   │   └── Resources/         # API Resources
│   │   └── Models/                # Eloquent Models
│   │
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   │
│   ├── public/
│   ├── routes/
│   │   └── api.php
│   │
│   ├── storage/
│   ├── .env.example
│   ├── artisan
│   └── composer.json
│
├── frontend-flipplay/             # Frontend Website
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── creator.html
│   ├── styles.css
│   ├── main.css
│   ├── script.js
│   └── api.js
│
└── FlipPlay-Modul6.postman_collection.json
```

> Struktur di atas merupakan gambaran direktori utama proyek. Beberapa file atau folder tambahan dapat disesuaikan dengan implementasi aktual.

---

## 💻 Persyaratan Sistem

Pastikan perangkat sudah memiliki:

| Kebutuhan          | Versi / Keterangan                              |
| ------------------ | ----------------------------------------------- |
| PHP                | 8.2 atau lebih baru                             |
| Composer           | Versi terbaru                                   |
| MySQL              | Database server                                 |
| Node.js            | Jika diperlukan untuk proses build Tailwind CSS |
| Visual Studio Code | Code editor                                     |
| Live Server        | Menjalankan frontend                            |
| Postman            | Pengujian REST API                              |

---

## 🚀 Instalasi dan Konfigurasi

### 1. Clone Repository

```bash
git clone <repository-url>
cd FlipPlay
```

Jika project sudah tersedia secara lokal, cukup buka folder project menggunakan Visual Studio Code.

### 2. Setup Backend

Masuk ke direktori backend:

```bash
cd FlipPlay-api
```

**Install dependensi Laravel:**

```bash
composer install
```

**Buat file environment:**

```bash
cp .env.example .env
```

Pada Windows, file `.env.example` juga dapat disalin secara manual dan diubah namanya menjadi `.env`.

**Generate application key dan JWT secret:**

```bash
php artisan key:generate
php artisan jwt:secret
```

### 3. Konfigurasi Database

Buat database baru melalui MySQL, misalnya:

```sql
CREATE DATABASE flipplay_api;
```

Kemudian sesuaikan konfigurasi database pada file `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_api
DB_USERNAME=root
DB_PASSWORD=
```

> **Catatan keamanan:** Jangan membagikan file `.env` ke publik karena berisi kredensial database dan JWT secret. Gunakan `.env.example` untuk dokumentasi konfigurasi.

### 4. Migrasi dan Seeder

Jalankan perintah berikut untuk membuat tabel dan mengisi data awal:

```bash
php artisan migrate --seed
```

### 5. Konfigurasi Public Storage

Buat symbolic link agar file thumbnail yang disimpan pada public disk dapat diakses melalui URL:

```bash
php artisan storage:link
```

### 6. Jalankan Backend

```bash
php artisan serve
```

Backend API secara default berjalan pada:

```text
http://127.0.0.1:8000
```

### 7. Setup Frontend

Buka folder `frontend-flipplay` menggunakan Visual Studio Code.

Pastikan konfigurasi base URL API pada file JavaScript sudah mengarah ke backend yang aktif:

```javascript
http://127.0.0.1:8000/api
```

Sesuaikan konfigurasi CORS backend agar mengizinkan origin frontend, misalnya:

```text
http://127.0.0.1:5500
http://localhost:5500
```

Jika menggunakan konfigurasi CORS Laravel, periksa file `config/cors.php`.

### 8. Jalankan Frontend

1. Buka file `index.html`.
2. Klik kanan pada file tersebut.
3. Pilih **Open with Live Server**.

Frontend dapat diakses melalui alamat yang diberikan oleh Live Server.

---

## 👤 Akun Uji Coba

Akun berikut dapat digunakan untuk menguji fitur berdasarkan role pengguna.

| Role    | Email                       | Password                |
| ------- | --------------------------- | ----------------------- |
| Creator | `creator@flipplay.test`     | `password123`           |
| User    | Registrasi melalui aplikasi | Sesuai input registrasi |

**Catatan:** Sesuaikan akun creator dengan konfigurasi pada `database/seeders/CreatorSeeder.php` jika terdapat perbedaan.

---

## ✨ Fitur Aplikasi

### 1. 🔐 Authentication & Session Management

FlipPlay menggunakan JWT (JSON Web Token) sebagai mekanisme autentikasi pengguna.

| Fitur        | Endpoint             | Method |
| ------------ | -------------------- | ------ |
| Register     | `/api/auth/register` | POST   |
| Login        | `/api/auth/login`    | POST   |
| Profil aktif | `/api/auth/me`       | GET    |
| Logout       | `/api/auth/logout`   | POST   |

**Cara kerja autentikasi:**

1. Pengguna melakukan registrasi atau login.
2. Backend memvalidasi kredensial pengguna.
3. Backend menghasilkan JWT token ketika login berhasil.
4. Frontend menyimpan token di `localStorage`.
5. Token dikirim melalui header `Authorization: Bearer <token>` ketika mengakses endpoint yang dilindungi.
6. Logout akan mengakhiri token aktif dan menghapus sesi pada frontend.

### 2. 🎞️ Media Catalog

Pengguna dapat menjelajahi berbagai konten hiburan melalui katalog media.

**Kategori media:**

| Kategori | Deskripsi                          | Atribut    |
| -------- | ---------------------------------- | ---------- |
| Movie    | Film atau video berdurasi tertentu | `duration` |
| Series   | Serial dengan beberapa episode     | `episodes` |
| Novel    | Bacaan digital berbasis bab        | `chapters` |

**Fitur katalog:**

- Menampilkan seluruh media.
- Pencarian berdasarkan judul.
- Filter kategori menggunakan filter pills.
- Melihat detail media.
- Paginasi daftar media.
- Menampilkan statistik jumlah media berdasarkan kategori melalui endpoint statistik.

**Endpoint utama:**

```http
GET /api/media
GET /api/media?search=judul
GET /api/media/{id}
GET /api/media/stats
```

> Endpoint statistik digunakan pada bagian hero frontend. Pastikan implementasinya tersedia di backend.

### 3. ❤️ User Collection / Bookmark

Pengguna yang sudah login dapat menyimpan media ke dalam koleksi pribadi.

**Fitur:**

- Melihat daftar media yang dikoleksi.
- Menambahkan media ke koleksi.
- Menghapus media dari koleksi.
- Mencegah penambahan media yang sama secara berulang.

**Endpoint:**

```http
GET    /api/users/{user}
POST   /api/users/{user}/collection
DELETE /api/users/{user}/collection/{media}
```

Relasi koleksi menggunakan relasi many-to-many melalui tabel pivot:

```text
media_user
```

Operasi database yang digunakan:

- `attach()` untuk menambahkan media.
- `detach()` untuk menghapus media dari koleksi.

Jika media sudah tersimpan sebelumnya, backend mengembalikan respons `409 Conflict`.

### 4. 🎨 Creator Studio

Creator Studio merupakan halaman khusus untuk pengguna dengan role `creator`.

**Fitur utama:**

- Menambahkan media baru.
- Mengunggah thumbnail.
- Memperbarui informasi media.
- Mengganti thumbnail.
- Menghapus media.

**Sistem keamanan:**

Akses Creator Studio dilindungi oleh dua lapisan:

1. **Frontend Route Guard:** membatasi akses halaman `creator.html`.
2. **Backend Middleware:** menggunakan `auth:api` dan `role:creator`.

Pengguna dengan role `user` tidak memiliki izin untuk mengakses endpoint Creator Studio dan akan menerima respons `403 Forbidden`.

**Operasi CRUD media:**

| Operasi | Endpoint          | Method |
| ------- | ----------------- | ------ |
| Create  | `/api/media`      | POST   |
| Update  | `/api/media/{id}` | PATCH  |
| Delete  | `/api/media/{id}` | DELETE |

**Upload Thumbnail:**

Data media dan file thumbnail dikirim menggunakan `FormData`.

Validasi backend menangani:

- Input yang kosong atau tidak valid.
- Data media duplikat.
- File thumbnail yang tidak sesuai ketentuan.

Respons validasi yang gagal menggunakan status `422 Unprocessable Entity`.

**Update dengan Multipart Form Data:**

Untuk pengiriman form-data pada Postman, update dapat dilakukan menggunakan:

```text
Method  : POST
Field   : _method = PATCH
```

Laravel akan memproses method spoofing tersebut sebagai request `PATCH`.

---


## 📡 Dokumentasi Endpoint API

Berikut daftar endpoint REST API yang tersedia pada FlipPlay.

| Akses | Method | Endpoint | Keterangan |
|---|---|---|---|
| Public | POST | `/api/auth/register` | Registrasi pengguna baru |
| Public | POST | `/api/auth/login` | Login dan mendapatkan JWT |
| Public | GET | `/api/media` | Menampilkan daftar media |
| Public | GET | `/api/media/{id}` | Menampilkan detail media |
| Public | GET | `/api/media/stats` | Menampilkan statistik jumlah media berdasarkan kategori |
| Protected | GET | `/api/auth/me` | Menampilkan profil pengguna aktif |
| Protected | POST | `/api/auth/logout` | Logout pengguna |
| Protected | GET | `/api/users/{user}` | Menampilkan detail user dan koleksi |
| Protected | POST | `/api/users/{user}/collection` | Menambahkan media ke koleksi |
| Protected | DELETE | `/api/users/{user}/collection/{media}` | Menghapus media dari koleksi |
| Creator | POST | `/api/media` | Menambahkan media baru |
| Creator | PATCH | `/api/media/{id}` | Memperbarui data media |
| Creator | DELETE | `/api/media/{id}` | Menghapus media |


**Keterangan akses:**

- `Public` — dapat diakses tanpa autentikasi.
- `Protected` — memerlukan JWT token yang valid.
- `Creator` — memerlukan JWT token valid dan role `creator`.

---

## 🧪 Pengujian API dengan Postman

FlipPlay menyediakan koleksi Postman dengan nama:

```text
FlipPlay-Modul6.postman_collection.json
```

### Langkah Pengujian

1. Buka aplikasi Postman.
2. Pilih menu **Import**.
3. Pilih file `FlipPlay-Modul6.postman_collection.json`.
4. Pastikan setiap request menggunakan header:

```http
Accept: application/json
```

5. Jalankan pengujian berdasarkan urutan berikut:

| No. | Pengujian                      | Hasil yang Diharapkan              |
| --- | ------------------------------ | ---------------------------------- |
| 1   | Register pengguna              | Akun berhasil dibuat               |
| 2   | Login                          | Mendapatkan JWT token              |
| 3   | GET daftar media               | Data media ditampilkan             |
| 4   | Akses protected tanpa token    | `401 Unauthorized`                 |
| 5   | User mengakses Creator Studio  | `403 Forbidden`                    |
| 6   | Mengirim data tidak valid      | `422 Unprocessable Entity`         |
| 7   | Menambahkan koleksi duplikat   | `409 Conflict`                     |
| 8   | CRUD media menggunakan creator | Operasi berhasil                   |
| 9   | Upload thumbnail               | File tersimpan pada public storage |

---

## 🔒 Catatan Keamanan

Beberapa aspek keamanan yang diterapkan dalam FlipPlay:

- JWT digunakan untuk autentikasi pengguna.
- Role-Based Access Control (RBAC) membatasi hak akses berdasarkan role.
- Endpoint protected memerlukan Bearer Token.
- Endpoint Creator Studio dilindungi middleware backend.
- Validasi input dilakukan pada backend.
- Kredensial database dan JWT secret disimpan dalam file `.env`.
- File thumbnail dikelola melalui Laravel Storage.

---

# Pembaruan Fitur: Status Koleksi Pribadi (FlipPlay)

Pembaruan ini menambahkan manajemen status tontonan/bacaan pada fitur **Koleksi Pribadi (`Personal Collection`)** di proyek **FlipPlay** (Backend Laravel REST API + Frontend HTML/CSS/JS).

---

## Ringkasan Fitur Baru

1. **Menampilkan Koleksi Beserta Statusnya**
   - Setiap media yang tersimpan dalam koleksi pribadi pengguna kini menampilkan status masing-masing (`PLANNED`, `IN_PROGRESS`, atau `COMPLETED`).
2. **Penentuan Status Awal Otomatis (`PLANNED`)**
   - Saat pengguna menambahkan media baru ke koleksi pribadi, backend secara otomatis menetapkan status awal `PLANNED` (tidak menerima input status dari frontend) dan mengirimkan data media beserta status awalnya dalam respons JSON ke frontend.
3. **Mengubah Status Koleksi**
   - Pengguna dapat mengubah status media yang tersimpan di koleksi miliknya sendiri langsung dari frontend melalui panggilan API (`PATCH`).
4. **Menyaring Koleksi Berdasarkan Status**
   - Pengguna dapat memilih status tertentu (`PLANNED`, `IN_PROGRESS`, `COMPLETED`) atau memilih **Seluruh Koleksi** untuk menampilkan semua media tanpa filter. Penyaringan dilakukan langsung di backend melalui *query database*, bukan sekadar menyembunyikan elemen di frontend.

---

## Aturan Bisnis & Ketentuan Teknis

- **Pilihan Status Terbatas:** Hanya menerima 3 nilai status:
  - `PLANNED` — media sudah disimpan dan direncanakan untuk ditonton/dibaca.
  - `IN_PROGRESS` — media sedang ditonton/dibaca.
  - `COMPLETED` — media sudah selesai ditonton/dibaca.
- **Validasi Ketat:** Status di luar 3 pilihan di atas wajib ditolak oleh backend (`422 Unprocessable Entity`).
- **Otorisasi Kepemilikan:** Pengguna hanya dapat mengubah status media yang sudah tersimpan di koleksi miliknya sendiri (ditolak dengan `404 Not Found` jika tidak ada di koleksinya).
- **Batasan Scope:** Pada fitur koleksi pribadi tidak disertakan fitur pencarian, pagination, statistik koleksi, maupun pengelompokan tambahan.

---

## Dokumentasi API Koleksi Pribadi

Seluruh endpoint di bawah dilindungi middleware `auth:api` (JWT). Sertakan header berikut pada setiap *request*:

Accept: application/json
Authorization: Bearer <TOKEN_JWT>

## 🎯 Tujuan Pengembangan

FlipPlay dikembangkan sebagai implementasi materi Praktikum Pemrograman Web, mulai dari pembuatan antarmuka, integrasi JavaScript, pengelolaan database, REST API, autentikasi JWT, hingga otorisasi berbasis role.

Melalui proyek ini, diharapkan dapat memahami proses pengembangan aplikasi web secara terintegrasi, baik dari sisi frontend maupun backend.

---

<p align="center">
  <strong>FlipPlay — Your Entertainment, One Platform.</strong>
  <br>
  <sub>Developed as part of Web Programming Practicum Module 1–6.</sub>
</p>
