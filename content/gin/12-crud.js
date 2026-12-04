/* ============================================================
   Pelajaran Gin — 12: CRUD Lengkap
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-crud',
  title: 'CRUD Lengkap',
  chapter: 'Database',
  duration: '14 menit',
  intro: [
    'Create, Read, Update, Delete adalah tulang punggung hampir semua API. Tapi antrean "bikin endpoint" yang asal jadi menghasilkan API tanpa pagination, tanpa soft delete, dan dengan status code acak-acakan.',
    'Pelajaran ini menyusun CRUD produk yang utuh: <b>daftar + filter + pagination</b>, detail, create, update sebagian (<code>PATCH</code>), dan delete — lengkap dengan validasi, otorisasi, response envelope, serta perbandingan hard delete vs soft delete.'
  ],
  objectives: [
    'Membuat endpoint daftar dengan filter & pagination',
    'Membuat, membaca, dan memperbarui data dengan status code tepat',
    'Memilih antara hard delete dan soft delete',
    'Menangani keunikan data (konflik 409)',
    'Menjaga konsistensi response di seluruh operasi CRUD'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta endpoint CRUD</h3>'
    },
    {
      type: 'example',
      title: 'Endpoint produk pada sample project',
      lang: 'text',
      output: false,
      code: `GET    /api/v1/products           -> daftar (publik, filter + pagination)
GET    /api/v1/products/:id       -> detail (publik)
POST   /api/v1/admin/products     -> buat (admin)          -> 201
PUT    /api/v1/admin/products/:id -> ganti penuh (admin)
DELETE /api/v1/admin/products/:id -> hapus (admin)         -> 204

Method   arti                 status sukses
GET      baca                 200
POST     buat                 201
PUT      ganti seluruh field  200
PATCH    ganti sebagian       200
DELETE   hapus                204 (tanpa body)`,
      explain: [
        'Endpoint publik dipisah dari <code>/admin</code> — RBAC menempel pada group (Pelajaran 10).',
        'Setiap method dipetakan ke status suksesnya — klien bisa menebak hasil tanpa membaca body.',
        'Kombinasi <code>GET /products</code> dan <code>POST /admin/products</code> memisahkan keamanan sejak URL.'
      ]
    },
    {
      type: 'text',
      html: '<h3>1. Daftar + filter + pagination</h3><p>Tanpa pagination, endpoint daftar akan mengembalikan seluruh tabel suatu hari:</p>'
    },
    {
      type: 'example',
      title: 'Handler daftar',
      lang: 'go',
      output: false,
      code: `type ListQuery struct {
\tPage   int    \`form:"page" binding:"omitempty,min=1"\`
\tLimit  int    \`form:"limit" binding:"omitempty,min=1,max=100"\`
\tStatus string \`form:"status" binding:"omitempty,oneof=active inactive"\`
\tQ      string \`form:"q" binding:"omitempty,max=100"\`
\tSort   string \`form:"sort" binding:"omitempty,oneof=name price created_at"\`
\tOrder  string \`form:"order" binding:"omitempty,oneof=asc desc"\`
}

func (h *ProductHandler) List(c *gin.Context) {
\tvar q dto.ListQuery
\tif err := c.ShouldBindQuery(&q); err != nil {
\t\tresponse.ValidationError(c, err)
\t\treturn
\t}
\tif q.Page == 0 { q.Page = 1 }
\tif q.Limit == 0 { q.Limit = 10 }

\titems, total, err := h.products.List(c.Request.Context(), q)
\tif err != nil {
\t\tresponse.RespondError(c, err)
\t\treturn
\t}
\tresponse.List(c, "daftar produk", items, gin.H{
\t\t"page": q.Page, "limit": q.Limit, "total": total,
\t})
}`,
      explain: [
        'Binding query memakai tag <code>form</code> (bukan <code>json</code>).',
        '<code>oneof</code> pada <code>sort</code> <b>mencegah injeksi kolom</b> — hanya nama kolom yang diizinkan yang bisa masuk ke ORDER BY.',
        '<code>meta</code> berisi <code>page</code>, <code>limit</code>, <code>total</code> agar klien menghitung halaman.'
      ]
    },
    {
      type: 'example',
      title: 'Query daftar dengan filter dinamis',
      lang: 'go',
      output: false,
      code: `func (r *Repo) List(ctx context.Context, q dto.ListQuery) ([]model.Product, int, error) {
\tsql := "FROM products WHERE deleted_at IS NULL"
\targs := []any{}

\tif q.Status != "" {
\t\tsql += " AND status = ?"
\t\targs = append(args, q.Status)
\t}
\tif q.Q != "" {
\t\tsql += " AND name LIKE ?"
\t\targs = append(args, "%"+q.Q+"%")
\t}

\t// Total untuk pagination
\tvar total int
\tif err := r.db.QueryRowContext(ctx, "SELECT COUNT(*) "+sql, args...).Scan(&total); err != nil {
\t\treturn nil, 0, err
\t}

\t// ORDER BY dari pilihan aman (sudah dibatasi oneof)
\tsql += " ORDER BY " + q.Sort + " " + strings.ToUpper(q.Order) + " LIMIT ? OFFSET ?"
\targs = append(args, q.Limit, (q.Page-1)*q.Limit)

\t// ... jalankan query, scan ke []model.Product
}`,
      explain: [
        'Klausa <b>ditambahkan dinamis</b> dengan placeholder <code>?</code> — nilainya tetap parameterized.',
        '<code>%q%</code> adalah pola LIKE (pencarian mengandung).',
        '<code>OFFSET = (page-1) * limit</code> adalah rumus pagination standar.',
        '<code>q.Sort</code>/<code>q.Order</code> aman karena sudah dibatasi <code>oneof</code> di binding.'
      ]
    },
    {
      type: 'text',
      html: '<h3>2. Detail</h3>'
    },
    {
      type: 'example',
      title: 'GET by ID',
      lang: 'go',
      output: false,
      code: `func (h *ProductHandler) Get(c *gin.Context) {
\tvar p dto.IDParam
\tif err := c.ShouldBindUri(&p); err != nil {
\t\tresponse.ValidationError(c, err)
\t\treturn
\t}
\tproduct, err := h.products.Get(c.Request.Context(), p.ID)
\tif err != nil {
\t\tresponse.RespondError(c, err) // ErrNotFound -> 404
\t\treturn
\t}
\tresponse.OK(c, "detail produk", product)
}`,
      explain: [
        '<code>ShouldBindUri</code> mengubah <code>:id</code> menjadi <code>int64</code> sekaligus memvalidasinya.',
        'ID tidak ada → <code>sql.ErrNoRows</code> → <code>ErrNotFound</code> → <b>404</b> otomatis lewat <code>RespondError</code>.',
        'Tidak ada logika lain di handler — binding, panggil service, response.'
      ]
    },
    {
      type: 'text',
      html: '<h3>3. Create</h3>'
    },
    {
      type: 'example',
      title: 'POST dengan penanganan konflik',
      lang: 'go',
      output: false,
      code: `func (h *ProductHandler) Create(c *gin.Context) {
\tvar in dto.CreateProductRequest
\tif err := c.ShouldBindJSON(&in); err != nil {
\t\tresponse.ValidationError(c, err)
\t\treturn
\t}
\tclaims := middleware.ClaimsFrom(c)

\tproduct, err := h.products.Create(c.Request.Context(), claims.UserID, model.Product{
\t\tName: in.Name, Price: in.Price, Stock: in.Stock, Status: in.Status,
\t})
\tif err != nil {
\t\tresponse.RespondError(c, err) // ErrConflict -> 409, sisanya -> 500
\t\treturn
\t}
\tresponse.Created(c, "produk dibuat", product)
}`,
      explain: [
        'Status sukses create adalah <b>201 Created</b>, bukan 200.',
        'Nama unik yang bentrok menghasilkan <code>ErrConflict</code> → <b>409</b> (Pelajaran 8).',
        'ID dan timestamp tidak diterima dari klien — server yang menentukan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>4. Update (PUT &amp; PATCH)</h3>'
    },
    {
      type: 'example',
      title: 'Perbedaan PUT dan PATCH',
      lang: 'go',
      output: false,
      code: `// PUT — seluruh field wajib, mengganti total
type UpdateProductRequest struct {
\tName   string \`json:"name"   binding:"required,min=3"\`
\tPrice  int64  \`json:"price"  binding:"required,gt=0"\`
\tStock  int    \`json:"stock"  binding:"required,gte=0"\`
\tStatus string \`json:"status" binding:"required,oneof=active inactive"\`
}

// PATCH — semua field OPSIONAL, hanya yang dikirim yang berubah
type PatchProductRequest struct {
\tName   string \`json:"name"   binding:"omitempty,min=3"\`
\tPrice  int64  \`json:"price"  binding:"omitempty,gt=0"\`
\tStock  *int   \`json:"stock"  binding:"omitempty,gte=0"\` // pointer: membedakan "tidak dikirim" vs 0
\tStatus string \`json:"status" binding:"omitempty,oneof=active inactive"\`
}`,
      explain: [
        'PATCH memakai <code>omitempty</code> — field yang tidak dikirim dilewati, bukan menimpa dengan nol.',
        '<code>Stock *int</code> berupa pointer: <code>nil</code> berarti tidak dikirim, <code>&amp;0</code> berarti set stok jadi 0.',
        'PUT cocok untuk form edit penuh; PATCH untuk perubahan sebagian (mis. ubah status saja).'
      ]
    },
    {
      type: 'text',
      html: '<h3>5. Delete: hard vs soft</h3>'
    },
    {
      type: 'example',
      title: 'Dua strategi menghapus',
      lang: 'go',
      output: false,
      code: `// HARD DELETE — baris benar-benar hilang
"DELETE FROM products WHERE id = ?"

// SOFT DELETE — ditandai, data tetap ada (sample project memakai ini)
"UPDATE products SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL"

// Seluruh SELECT wajib menyaring:
"SELECT ... WHERE id = ? AND deleted_at IS NULL"`,
      explain: [
        '<b>Soft delete</b> mempertahankan riwayat (audit, order lama tetap merujuk produk).',
        'Setiap query pembacaan <b>wajib</b> menambahkan <code>AND deleted_at IS NULL</code> — lupa satu saja, data terhapus muncul kembali.',
        'Hard delete lebih ringan dan mengembalikan unique constraint, tapi tidak bisa dibatalkan.'
      ]
    },
    {
      type: 'example',
      title: 'Handler delete (204 tanpa body)',
      lang: 'go',
      output: false,
      code: `func (h *ProductHandler) Delete(c *gin.Context) {
\tvar p dto.IDParam
\tif err := c.ShouldBindUri(&p); err != nil {
\t\tresponse.ValidationError(c, err)
\t\treturn
\t}
\tif err := h.products.Delete(c.Request.Context(), p.ID); err != nil {
\t\tresponse.RespondError(c, err)
\t\treturn
\t}
\tc.Status(http.StatusNoContent) // 204 — tidak ada body sama sekali
}`,
      explain: [
        '<code>c.Status(204)</code> mengirim status tanpa body — klien menganggap penghapusan sukses.',
        'Bila data tidak ada, <code>ErrNotFound</code> → 404 — menghapus dua kali tidak dianggap sukses kedua kalinya.',
        'Pilihan 204 vs 200+JSON adalah konvensi; yang penting <b>konsisten</b> di seluruh API.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Ringkasan status code CRUD</h3><table><thead><tr><th>Aksi</th><th>Sukses</th><th>Data tak ada</th><th>Input salah</th><th>Tak berizin</th></tr></thead><tbody><tr><td>Daftar</td><td><code>200</code></td><td>—</td><td><code>400</code></td><td><code>401/403</code></td></tr><tr><td>Detail</td><td><code>200</code></td><td><code>404</code></td><td><code>400</code></td><td><code>401/403</code></td></tr><tr><td>Buat</td><td><code>201</code></td><td>—</td><td><code>400</code></td><td><code>401/403</code></td></tr><tr><td>Update</td><td><code>200</code></td><td><code>404</code></td><td><code>400</code></td><td><code>401/403</code></td></tr><tr><td>Hapus</td><td><code>204</code></td><td><code>404</code></td><td><code>400</code></td><td><code>401/403</code></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Lab: CRUD penuh di sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")
AUTH="Authorization: Bearer $TOKEN"

# CREATE -> 201
curl -s -X POST http://localhost:8080/api/v1/admin/products \\
  -H "$AUTH" -H "Content-Type: application/json" \\
  -d '{"name":"Keyboard Mekanik","price":750000,"stock":10,"status":"active"}'

# READ daftar + filter + pagination -> 200 + meta
curl -s "http://localhost:8080/api/v1/products?page=1&limit=2&sort=price&order=desc"

# READ detail -> 200 / 404
curl -s http://localhost:8080/api/v1/products/1
curl -i http://localhost:8080/api/v1/products/99999

# UPDATE -> 200
curl -s -X PUT http://localhost:8080/api/v1/admin/products/1 \\
  -H "$AUTH" -H "Content-Type: application/json" \\
  -d '{"name":"Laptop Pro","price":12000000,"stock":5,"status":"active"}'

# DELETE -> 204
curl -i -X DELETE http://localhost:8080/api/v1/admin/products/1 -H "$AUTH"`,
      explain: [
        'Lima perintah mencakup seluruh siklus CRUD beserta status code-nya.',
        'Perhatikan daftar memakai <code>meta</code> sedangkan delete tidak memakai body sama sekali.',
        'Coba ulangi DELETE — harusnya 404, membuktikan data benar-benar terhapus (atau ter-soft-delete).'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Endpoint daftar tanpa pagination → satu hari mengembalikan seluruh tabel.</li><li>ORDER BY dari input mentah tanpa <code>oneof</code> → SQL injection lewat kolom.</li><li>CREATE membalas 200, DELETE membalas 200+body → klien bingung.</li><li>Soft delete tapi lupa menyaring <code>deleted_at</code> di SELECT → data terhapus muncul lagi.</li><li>PATCH dengan field non-pointer → field yang tidak dikirim tertimpa nol.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['CRUD', 'Create, Read, Update, Delete.'],
        ['Pagination', 'Membagi daftar menjadi halaman.'],
        ['Hard delete', 'Menghapus baris secara permanen.'],
        ['Soft delete', 'Menandai baris sebagai terhapus.'],
        ['PUT vs PATCH', 'Ganti total vs ganti sebagian.'],
        ['409 Conflict', 'Benturan aturan data unik.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat endpoint <code>GET /users?page=&amp;limit=</code> dengan default aman.</li><li>Kenapa kolom <code>sort</code> harus dibatasi <code>oneof</code>?</li><li>Bandingkan kelebihan hard delete dan soft delete untuk data order.</li><li>Bagaimana membedakan "field tidak dikirim" dan "field dikirim 0" pada PATCH?</li><li>Status code apa yang tepat bila DELETE mengenai data yang sudah tidak ada?</li></ol>'
    }
  ],
  recap: [
    'CRUD memetakan method → status: GET 200, POST 201, PUT/PATCH 200, DELETE 204.',
    'Daftar wajib <b>pagination</b> + <code>meta</code>; <code>sort</code> dibatasi <code>oneof</code>.',
    'Data tidak ada → 404; bentrok unik → 409; input salah → 400.',
    '<b>Soft delete</b> menyimpan riwayat tapi menuntut filter <code>deleted_at</code> di semua SELECT.',
    'PATCH memakai <code>omitempty</code> + pointer untuk membedakan tidak-dikirim vs nol.'
  ]
});
