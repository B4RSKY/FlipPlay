# FlipPlay — Fullstack Web

Platform hiburan digital (movie & series) berbasis REST API Laravel + JWT dan frontend HTML/Tailwind CSS/Vanilla JavaScript.

## Akun Demo
- **Creator:** `creator@flipplay.test` / `password123`
- **User:** silakan registrasi lewat halaman Register (`register.html`), otomatis mendapat role `user`.

## Cara Menjalankan Backend (Laravel API)
1. Masuk ke folder `FlipPlay-api`
2. `composer install`
3. `cp .env.example .env` lalu sesuaikan konfigurasi database
4. `php artisan key:generate`
5. `php artisan jwt:secret`
6. `php artisan migrate --seed`
7. `php artisan storage:link`
8. `php artisan serve` (berjalan di `http://127.0.0.1:8000`)

## Cara Menjalankan Frontend
1. Buka folder `frontend-flipplay` di VS Code
2. Pastikan `API_BASE_URL` di `api.js` mengarah ke `http://127.0.0.1:8000/api`
3. Jalankan compile Tailwind jika ada perubahan class: `npx @tailwindcss/cli -i ./main.css -o ./output.css`
4. Klik kanan `index.html` → **Open with Live Server** (`http://127.0.0.1:5500`)

## Dokumentasi Endpoint API

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | Tidak | Public | Mendaftarkan akun baru (role default `user`) |
| POST | `/api/auth/login` | Tidak | Public | Login dan mengembalikan token JWT + data user |
| GET | `/api/auth/me` | Ya (Bearer) | User, Creator | Mengambil profil pengguna aktif |
| POST | `/api/auth/logout` | Ya (Bearer) | User, Creator | Logout dan menonaktifkan token JWT |
| GET | `/api/media` | Tidak | Public | Daftar media (mendukung `?search=` & pagination) |
| GET | `/api/media/{id}` | Tidak | Public | Detail satu media beserta relasi `users` |
| POST | `/api/media` | Ya (Bearer) | Creator | Tambah media baru (mendukung `FormData` upload `thumbnail`) |
| PATCH | `/api/media/{id}` | Ya (Bearer) | Creator | Update media (gunakan `POST` + `_method=PATCH` untuk upload file) |
| DELETE | `/api/media/{id}` | Ya (Bearer) | Creator | Menghapus media |
| GET | `/api/users/{id}` | Ya (Bearer) | User, Creator | Melihat profil user beserta koleksi media |
| POST | `/api/users/{id}/collection` | Ya (Bearer) | User, Creator | Menambahkan media ke koleksi user |
| DELETE | `/api/users/{id}/collection/{media}` | Ya (Bearer) | User, Creator | Menghapus media dari koleksi user |
