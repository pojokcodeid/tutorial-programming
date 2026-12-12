# ============================================================
# SimplePOS — image MariaDB khusus yang MEMBAWA migrasi & seeder.
#
# Mengapa membangun image sendiri, bukan bind mount
# `./migrations:/docker-entrypoint-initdb.d` seperti materi lain?
#
# Karena bind mount membaca berkas dari HOST lewat virtiofs milik
# podman machine. Daftar folder yang dibagikan ke VM hanya
# /Users, /private, /var/folders (bawaan) plus folder yang
# ditambahkan saat `podman machine init -v`. Folder proyek yang
# berada di luar daftar itu membuat compose gagal sebelum MariaDB
# sempat start, dengan galat khas:
#
#     statfs /.../migrations: no such file or directory
#
# Build image TIDAK punya masalah itu: konteks build dikirim ke
# engine lewat API sebagai arsip, bukan lewat sistem berkas VM.
# Mekanisme initdb-nya sendiri tetap sama persis — berkas di
# /docker-entrypoint-initdb.d tetap dijalankan urut (001, 002)
# hanya pada boot pertama saat datadir masih kosong.
#
# Jalankan dari folder `examples/simplepos/`:
#   podman compose up --build
# ============================================================
FROM docker.io/library/mariadb:11.4

# Disalin ke dalam image, lalu entrypoint MariaDB mengeksekusinya
# saat volume db-data masih kosong. Lihat migrations/*.sql.
COPY migrations/ /docker-entrypoint-initdb.d/

# Perbaiki izin SETELAH salin — jangan mengandalkan izin di host.
# Entryopoint MariaDB berjalan sebagai user 'mysql', jadi berkas harus
# terbaca oleh user lain. Pada host exFAT (umum pada disk eksternal)
# izin Unix tidak disimpan sama sekali, sehingga berkas masuk image
# dengan mode 700 dan initdb gagal: "Permission denied".
# Pembersih berkas AppleDouble macOS (._*.sql) juga dilakukan di sini
# sebagai jaring pengaman kedua setelah .dockerignore.
RUN chmod -R a+rX /docker-entrypoint-initdb.d/ \
 && find /docker-entrypoint-initdb.d -name '._*' -delete
