/* ============================================================
   Pelajaran Axum — 03: Extractor Request: Path, Query, Json & Custom
   (Fase 3.1: Extractor)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'extractor-request-axum',
  title: 'Extractor Request: Path, Query, Json & Custom Extractor',
  chapter: 'Extractor & Response',
  duration: '16 menit',
  intro: [
    '<b>Extractor</b> adalah fitur paling khas di Axum: alih-alih membaca request mentah secara manual di dalam setiap handler, Anda cukup mendeklarasikan parameter fungsi yang diinginkan—seperti <code>Path&lt;u64&gt;</code>, <code>Query&lt;Filter&gt;</code>, <code>HeaderMap</code>, atau <code>Json&lt;Payload&gt;</code>—dan Axum akan mengekstraknya sebelum handler dijalankan.',
    'Secara internal, Axum membedakan dua keluarga trait: <code>FromRequestParts</code> (hanya membaca method, URI, header, atau state tanpa menyentuh body) dan <code>FromRequest</code> (mengonsumsi body request yang hanya bisa dibaca satu kali). Pemahaman ini krusial karena menentukan urutan parameter handler yang valid saat dikompilasi.',
    'Pada pelajaran ini Anda mempelajari extractor bawaan Axum, cara mengontrol kegagalan extractor, serta cara menulis extractor kustom Anda sendiri.'
  ],
  objectives: [
    'Menggunakan Path, Query, Json, HeaderMap, dan State pada parameter fungsi handler',
    'Menjelaskan aturan urutan extractor: FromRequestParts sebelum extractor pengonsumsi body (FromRequest)',
    'Menangani kegagalan parsing extractor (rejection) agar tetap ramah bagi client API',
    'Membuat extractor kustom dengan mengimplementasikan trait FromRequestParts'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dua Jenis Extractor: FromRequestParts vs FromRequest</h3><p>HTTP request body di Hyper berupa stream byte yang hanya bisa dibaca sekali. Oleh sebab itu, compiler Rust memaksa aturan penting: <b>semua extractor yang hanya membaca header/URL/state (<code>FromRequestParts</code>) wajib ditulis sebelum extractor yang membaca body (<code>FromRequest</code>)</b>, dan maksimal hanya boleh ada satu extractor pengonsumsi body di sebuah handler.</p><table><thead><tr><th>Extractor</th><th>Trait</th><th>Sumber Data</th><th>Konsumsi Body?</th></tr></thead><tbody><tr><td><code>Path&lt;T&gt;</code></td><td><code>FromRequestParts</code></td><td>Segmen URL (<code>/{id}</code>)</td><td>Tidak</td></tr><tr><td><code>Query&lt;T&gt;</code></td><td><code>FromRequestParts</code></td><td>Query string (<code>?page=1</code>)</td><td>Tidak</td></tr><tr><td><code>HeaderMap</code></td><td><code>FromRequestParts</code></td><td>Seluruh HTTP header</td><td>Tidak</td></tr><tr><td><code>State&lt;S&gt;</code></td><td><code>FromRequestParts</code></td><td>Application state bersama</td><td>Tidak</td></tr><tr><td><code>Json&lt;T&gt;</code></td><td><code>FromRequest</code></td><td>Request body JSON</td><td><b>Ya (wajib paling akhir)</b></td></tr><tr><td><code>String</code> / <code>Bytes</code></td><td><code>FromRequest</code></td><td>Request body mentah</td><td><b>Ya (wajib paling akhir)</b></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Menggabungkan Path, Query, HeaderMap, dan Json dalam Handler',
      lang: 'rust',
      output: false,
      code: `use axum::{
    extract::{Path, Query},
    http::HeaderMap,
    Json,
};
use serde::Deserialize;

#[derive(Deserialize)]
pub struct SearchQuery {
    pub keyword: Option<String>,
    pub page: Option<u32>,
}

#[derive(Deserialize)]
pub struct UpdateItemPayload {
    pub name: String,
    pub stock: i32,
}

// BENAR: Path, Query, HeaderMap ditulis lebih dulu; Json di paling akhir!
pub async fn update_item(
    Path(id): Path<u64>,
    Query(q): Query<SearchQuery>,
    headers: HeaderMap,
    Json(body): Json<UpdateItemPayload>,
) -> String {
    let client = headers
        .get("user-agent")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("unknown");

    format!(
        "id={id}, keyword={:?}, page={}, client={client}, item={} ({})",
        q.keyword,
        q.page.unwrap_or(1),
        body.name,
        body.stock
    )
}`,
      explain: [
        '<code>Path(id)</code> dan <code>Query(q)</code> memakai <code>serde::Deserialize</code> untuk mengubah teks URL/query langsung menjadi struct atau angka bertipe aman.',
        'Jika <code>Json(body)</code> diletakkan sebelum <code>Path(id)</code>, compiler Rust akan menolak dengan pesan trait bound <code>FromRequestParts</code> tidak terpenuhi.'
      ]
    },
    {
      type: 'example',
      title: 'Membuat Extractor Kustom dengan FromRequestParts',
      lang: 'rust',
      output: false,
      code: `use axum::{
    extract::FromRequestParts,
    http::{request::Parts, StatusCode},
};

pub struct ClientRequestId(pub String);

impl<S> FromRequestParts<S> for ClientRequestId
where
    S: Send + Sync,
{
    type Rejection = (StatusCode, &'static str);

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        let val = parts
            .headers
            .get("x-request-id")
            .and_then(|h| h.to_str().ok())
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .ok_or((StatusCode::BAD_REQUEST, "Header x-request-id wajib diisi"))?;

        Ok(ClientRequestId(val.to_string()))
    }
}

// Pemakaian di handler sangat bersih:
pub async fn trace_me(ClientRequestId(req_id): ClientRequestId) -> String {
    format!("Request ID terdeteksi: {req_id}")
}`,
      explain: [
        'Extractor kustom memindahkan logika berulang (seperti membaca header <code>x-request-id</code> atau memverifikasi token JWT) keluar dari handler.',
        'Jika header hilang atau kosong, Axum otomatis membatalkan pemanggilan handler dan langsung mengirim <code>Rejection</code> (<code>400 Bad Request</code>) ke client.'
      ]
    },
    {
      type: 'example',
      title: 'Menangani kegagalan extractor JSON menggunakan Option atau Result',
      lang: 'rust',
      output: false,
      code: `use axum::{extract::rejection::JsonRejection, Json};
use serde::Deserialize;

#[derive(Deserialize)]
pub struct Note {
    pub text: String,
}

// Gunakan Result<Json<T>, JsonRejection> bila ingin memformat sendiri error JSON-nya
pub async fn create_note(
    payload: Result<Json<Note>, JsonRejection>,
) -> Result<String, (axum::http::StatusCode, String)> {
    match payload {
        Ok(Json(note)) => Ok(format!("Tersimpan: {}", note.text)),
        Err(rejection) => Err((
            axum::http::StatusCode::BAD_REQUEST,
            format!("Format JSON salah: {rejection}"),
        )),
    }
}`,
      explain: [
        'Secara bawaan, kegagalan <code>Json&lt;T&gt;</code> mengembalikan teks polos <code>400</code> atau <code>422</code>. Dengan membungkusnya memakai <code>Result&lt;Json&lt;T&gt;, JsonRejection&gt;</code> (atau membuat custom extractor <code>ValidatedJson&lt;T&gt;</code>), Anda bisa mengembalikan error JSON terstruktur.',
        'Demikian pula <code>Option&lt;Json&lt;T&gt;&gt;</code> berguna ketika body JSON bersifat opsional, seperti pada endpoint <code>POST /logout</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Validator Urutan Extractor Handler Axum',
      lang: 'html',
      hint: 'Susun urutan parameter handler untuk melihat apakah kombinasi extractor valid saat dikompilasi oleh Axum.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 10px 0; }
  select { width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }
  .badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-weight: 700; font-size: 12px; }
  .ok { background: #dcfce7; color: #166534; }
  .err { background: #fee2e2; color: #991b1b; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 8px; }
</style>
</head>
<body>
  <div class="card">
    <b>Cek Validitas Urutan Parameter Handler</b>
    <div class="row">
      <div><small>Param 1</small><select id="p1"></select></div>
      <div><small>Param 2</small><select id="p2"></select></div>
      <div><small>Param 3</small><select id="p3"></select></div>
    </div>
    <div>Status Kompilasi: <span id="st" class="badge"></span></div>
    <pre id="msg"></pre>
  </div>
  <script>
    var opts = [
      { v: 'State', body: false, label: 'State<AppState>' },
      { v: 'Path', body: false, label: 'Path<u64>' },
      { v: 'Query', body: false, label: 'Query<Filter>' },
      { v: 'HeaderMap', body: false, label: 'HeaderMap' },
      { v: 'Json', body: true, label: 'Json<Payload> (Body)' },
      { v: 'String', body: true, label: 'String (Body)' }
    ];
    ['p1','p2','p3'].forEach(function(id, idx) {
      var sel = document.getElementById(id);
      opts.forEach(function(o) {
        var op = document.createElement('option');
        op.value = o.v; op.textContent = o.label;
        sel.appendChild(op);
      });
      sel.selectedIndex = idx === 0 ? 1 : (idx === 1 ? 2 : 4);
      sel.onchange = check;
    });
    function isBody(v) { return v === 'Json' || v === 'String'; }
    function check() {
      var vals = [p1.value, p2.value, p3.value];
      var bodies = vals.filter(isBody).length;
      var bodyIdx = vals.findIndex(isBody);
      var st = document.getElementById('st');
      var msg = document.getElementById('msg');
      var sig = 'async fn handler(' + vals.join(', ') + ')';
      if (bodies > 1) {
        st.className = 'badge err'; st.textContent = 'COMPILE ERROR';
        msg.textContent = sig + '\\n\\nError: Hanya boleh ada SATU extractor pengonsumsi body (Json/String)!';
      } else if (bodyIdx !== -1 && bodyIdx < vals.length - 1) {
        st.className = 'badge err'; st.textContent = 'COMPILE ERROR';
        msg.textContent = sig + '\\n\\nError: Extractor body (' + vals[bodyIdx] + ') wajib diletakkan di parameter PALING AKHIR!';
      } else {
        st.className = 'badge ok'; st.textContent = 'VALID COMPILES';
        msg.textContent = sig + '\\n\\nSemua FromRequestParts dieksekusi dulu, lalu body dibaca sekali.';
      }
    }
    check();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Type-Safe Wrapper untuk Path & Query',
      text: '<p>Untuk endpoint dengan beberapa path parameter seperti <code>/orgs/{org_id}/users/{user_id}</code>, Anda dapat langsung mengekstraknya memakai tuple <code>Path((org_id, user_id)): Path&lt;(String, u64)&gt;</code> atau struct bernama yang mengimplementasikan <code>Deserialize</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Perhatikan Header Content-Type saat Mengirim Json<T>',
      text: '<p>Extractor <code>Json&lt;T&gt;</code> secara ketat memeriksa keberadaan header <code>Content-Type: application/json</code>. Jika client mengirim body JSON tanpa header tersebut (misalnya lupa flag <code>-H "Content-Type: application/json"</code> di <code>curl</code>), Axum akan menolak dengan status <code>415 Unsupported Media Type</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Extractor', 'Tipe parameter handler yang otomatis mengurai bagian request HTTP sebelum fungsi handler dijalankan.'],
        ['FromRequestParts', 'Trait untuk extractor yang hanya membaca metadata request (URL, query, header, state) tanpa membaca body.'],
        ['FromRequest', 'Trait untuk extractor yang dapat mengonsumsi stream body request dan wajib berada di parameter terakhir.'],
        ['Rejection', 'Tipe error yang dikembalikan extractor dan langsung diubah Axum menjadi HTTP response ketika ekstraksi gagal.'],
        ['HeaderMap', 'Struktur peta header HTTP dari crate http untuk membaca header seperti Authorization atau User-Agent.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan contoh Fase 3 dengan perintah <code>cargo run --example fase03_extractor_response</code> di <code>examples/axum-podman</code>.</li><li>Uji endpoint pencarian memakai query string: <code>curl "http://localhost:3000/orgs/acme/users?keyword=budi&amp;page=2"</code>.</li><li>Uji endpoint <code>POST /register</code> tanpa header <code>Content-Type</code> dan perhatikan status <code>415 Unsupported Media Type</code>, lalu ulangi dengan <code>-H "Content-Type: application/json"</code>.</li><li><b>Checkpoint:</b> Anda memahami aturan urutan extractor dan cara membuat custom extractor berbasis <code>FromRequestParts</code>.</li></ol>'
    }
  ],
  recap: [
    'Extractor membuat handler Axum ringkas dan type-safe tanpa parsing manual di setiap endpoint.',
    'Extractor FromRequestParts (Path, Query, HeaderMap, State) selalu ditulis sebelum extractor pengonsumsi body (Json, Bytes, String).',
    'Kegagalan ekstraksi menghasilkan Rejection yang dapat disesuaikan formatnya menggunakan Result<Extractor, Rejection>.',
    'Implementasi FromRequestParts memungkinkan pembuatan extractor kustom seperti ClientRequestId atau AuthUser.'
  ]
});
