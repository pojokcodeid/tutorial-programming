/* ============================================================
   Pelajaran Fase 5 — Iterators
   Sumber: materi/rust/19-iterators.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "iterators",
  title: "Iterators",
  chapter: "Fase 5 — Fungsional & Konkurensi",
  duration: "20 menit",
  intro: [
    "Bayangkan lini produksi roti. <b>Iterator adalah konveyor</b> yang mengangkut adonan satu per satu. <b>Adapter</b> (<code>map</code>, <code>filter</code>, ...) adalah stasiun di atas konveyor yang <b>tidak bekerja selama konveyor belum dinyalakan</b>; <b>konsumen</b> (<code>collect</code>, <code>sum</code>, <code>for</code>) adalah tuas yang menghidupkan mesin. Itulah inti iterasi Rust: <b>perencanaan murah, eksekusi sekali jalan, tanpa array sementara yang membuang memori.</b>",
    "Seluruh kekuatan iterasi bertumpu pada satu trait dari <code>std</code>:"
  ],
  objectives: [
    "Menjelaskan trait <code>Iterator</code> dan fungsi inti <code>fn next(&amp;mut self) -&gt; Option&lt;Self::Item&gt;</code>.",
    "Membedakan <code>iter()</code> (<code>&amp;T</code>), <code>iter_mut()</code> (<code>&amp;mut T</code>), dan <code>into_iter()</code> (<code>T</code>).",
    "Memakai adapter malas: <code>map</code>, <code>filter</code>, <code>enumerate</code>, <code>zip</code>, <code>take</code>, <code>skip</code>, <code>chain</code>, <code>flat_map</code>, <code>peekable</code>.",
    "Memakai konsumen: <code>collect</code>, <code>sum</code>, <code>count</code>, <code>fold</code>, <code>any</code>, <code>all</code>, <code>find</code>, <code>position</code>, <code>max_by_key</code>, <code>min_by_key</code>.",
    "Menulis iterasi sendiri dengan <code>impl Iterator for StructKamu</code>.",
    "Menjelaskan kenapa iterasi Rust disebut <i>zero-cost abstraction</i>."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 18 (Closures), Pelajaran 13 (Vec &amp; collection), kenalan dengan trait dari Pelajaran 14</p>"
    },
    {
      type: "text",
      html: "<h3>Trait <code>Iterator</code>: satu fungsi saja</h3>"
    },
    {
      type: "example",
      title: "Contoh — Trait Iterator: satu fungsi saja",
      lang: "rust",
      output: false,
      code: `pub trait Iterator {
    type Item;
    fn next(&mut self) -> Option<Self::Item>;
}`,
      explain: [
        "<code>next()</code> mengembalikan <code>Some(item)</code> kalau masih ada elemen, dan <code>None</code> kalau sudah habis — semua metode lain (<code>map</code>, <code>filter</code>, <code>sum</code>, ...) hanya perpanjangan yang ditulis di atas <code>next()</code>. Paling dasar, <code>for</code> loop hanyalah pemanggil <code>next()</code> berulang:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Trait Iterator: satu fungsi saja",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let angka = vec![10, 20, 30];\n    let mut it = angka.iter(); // `mut` wajib: next() butuh &mut self\n    while let Some(x) = it.next() {\n        println!(\"{}\", x); // mencetak 10, 20, 30\n    }\n}"
    },
    {
      type: "text",
      html: "<h3>Tiga cara memulai iterasi</h3><p>Metode pembuka menentukan <b>bentuk yang kamu terima</b> di dalam loop:</p><table><thead><tr><th>Metode</th><th>Item yang dihasilkan</th><th>Kepemilikan</th></tr></thead><tbody><tr><td><code>iter()</code></td><td><code>&amp;T</code></td><td>meminjam, collection masih milikmu</td></tr><tr><td><code>iter_mut()</code></td><td><code>&amp;mut T</code></td><td>meminjam mutabel, boleh diubah</td></tr><tr><td><code>into_iter()</code></td><td><code>T</code></td><td><b>memindahkan</b> collection ke iterasi</td></tr></tbody></table>"
    },
    {
      type: "example",
      title: "Contoh — Tiga cara memulai iterasi",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut angka = vec![1, 2, 3];

    for x in angka.iter() { print!("{} ", x); }       // x: &i32
    println!();

    for x in angka.iter_mut() { *x *= 2; }            // boleh mengubah isi
    println!("{:?}", angka); // [2, 4, 6]

    for x in angka.into_iter() { print!("{} ", x); }  // x: i32, angka sudah "dimakan"
    println!();
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">1 2 3
[2, 4, 6]
2 4 6</pre>`
      ]
    },
    {
      type: "text",
      html: "<blockquote><code>for x in v</code> pada <code>Vec</code> sama saja dengan <code>for x in v.into_iter()</code> — loop memindahkan koleksi. Kalau tidak ingin itu terjadi, tulis <code>v.iter()</code>.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Adapter: malas tapi powerful</h3><p>Adapter <b>mengubah</b> iterasi menjadi iterasi baru, dan <b>tidak mengerjakan apa pun</b> sampai ada konsumen. Ini disebut <i>lazy</i> (malas).</p>"
    },
    {
      type: "example",
      title: "Contoh — Adapter: malas tapi powerful",
      lang: "rust",
      output: false,
      code: `fn main() {
    let angka = vec![1, 2, 3];
    println!("sebelum dikonsumsi:");
    let hasil = angka.iter().map(|x| {
        println!("  map memproses {}", x);
        x * 2
    });
    println!("setelah menulis .map(), belum ada yang diproses");
    let total: Vec<i32> = hasil.collect(); // di sini mesin dinyalakan
    println!("{:?}", total);
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">sebelum dikonsumsi:
setelah menulis .map(), belum ada yang diproses
  map memproses 1
  map memproses 2
  map memproses 3
[2, 4, 6]</pre>`,
        "Adapter yang wajib kamu hafal:"
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Adapter</th><th>Fungsi</th></tr></thead><tbody><tr><td><code>map(f)</code></td><td>ubah tiap elemen</td></tr><tr><td><code>filter(p)</code></td><td>buang elemen yang tidak lolos predikat</td></tr><tr><td><code>enumerate()</code></td><td>tambahkan nomor urut <code>(index, item)</code></td></tr><tr><td><code>zip(other)</code></td><td>satukan dua iterasi jadi pasangan</td></tr><tr><td><code>take(n)</code></td><td>ambil n elemen pertama lalu berhenti</td></tr><tr><td><code>skip(n)</code></td><td>lewati n elemen pertama</td></tr><tr><td><code>chain(other)</code></td><td>sambungkan iterasi lain di belakangnya</td></tr><tr><td><code>flat_map(f)</code></td><td><code>map</code> lalu ratakan (hasilnya iterasi dalam iterasi)</td></tr><tr><td><code>peekable()</code></td><td>izinkan <code>peek()</code> melihat elemen berikutnya tanpa memakannya</td></tr></tbody></table>"
    },
    {
      type: "example",
      title: "Contoh — Adapter: malas tapi powerful",
      lang: "rust",
      output: false,
      code: `fn main() {
    let a = vec![1, 2, 3];
    let b = vec![4, 5];

    // chain + map: sambung, lalu kalikan
    let gabung: Vec<i32> = a.iter().chain(b.iter()).map(|&x| x * 2).collect();
    println!("{:?}", gabung); // [2, 4, 6, 8, 10]

    // zip: dua vec jadi satu pasangan
    let nama = vec!["Andi", "Budi", "Citra"];
    let nilai = vec![90, 85, 88];
    let pasangan: Vec<(&str, i32)> = nama.into_iter().zip(nilai).collect();
    println!("{:?}", pasangan); // [("Andi", 90), ("Budi", 85), ("Citra", 88)]

    // flat_map: ratakan hasil map
    let berlapis = vec![vec![1, 2], vec![3, 4]];
    let datar: Vec<i32> = berlapis.into_iter().flatten().collect();
    println!("{:?}", datar); // [1, 2, 3, 4]
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">[2, 4, 6, 8, 10]
[("Andi", 90), ("Budi", 85), ("Citra", 88)]
[1, 2, 3, 4]</pre>`
      ]
    },
    {
      type: "text",
      html: "<h3>Konsumen: titik eksekusi</h3><p>Adapter menyusun rencana; <b>konsumen menarik tuas</b> dan menghasilkan nilai akhir.</p>"
    },
    {
      type: "example",
      title: "Contoh — Konsumen: titik eksekusi",
      lang: "rust",
      output: false,
      code: `fn main() {
    let angka = vec![5, 2, 9, 1, 7];

    let total: i32 = angka.iter().sum();                 // 24
    let jumlah = angka.iter().count();                   // 5 (usize)
    let lipat = angka.iter().fold(0, |acc, x| acc + x);  // 24
    let ada_genap = angka.iter().any(|&x| x % 2 == 0);   // true
    let semua_besar = angka.iter().all(|&x| x > 3);      // false
    let pertama = angka.iter().find(|&&x| x > 6);        // Some(&9)
    let posisi = angka.iter().position(|&x| x == 1);     // Some(3)
    let terbesar = angka.iter().max_by_key(|&&x| x);     // Some(&9)
    let terkecil = angka.iter().min_by_key(|&&x| x);     // Some(&1)

    println!("total={total} jumlah={jumlah} lipat={lipat} ada={ada_genap} semua={semua_besar}");
    println!("{pertama:?} {posisi:?} {terbesar:?} {terkecil:?}");
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">total=24 jumlah=5 lipat=24 ada=true semua=false
pertama=Some(&amp;9) posisi=Some(3) terbesar=Some(&amp;9) terkecil=Some(&amp;1)</pre>`,
        "Dua catatan penting:"
      ]
    },
    {
      type: "text",
      html: "<ul><li><b><code>_</code> pada <code>collect::&lt;Vec&lt;_&gt;&gt;()</code></b> artinya \"biarkan compiler menebak tipe elemennya\" dari rantai adapter-nya, mis. <code>let hasil: Vec&lt;_&gt; = angka.iter().map(|x| x * 2).collect();</code>.</li><li><b><code>count()</code> menghasilkan <code>usize</code></b>, bukan <code>i32</code> — salah tipe akan ditolak compiler:</li></ul><p>``<code>text error[E0308]: mismatched types --&gt; src/main.rs:4:26 | 4 |     let jumlah: i32 = angka.iter().count(); |            ------   ^^^^^^^^^^^^^^^^^^^^^^ expected </code>i32<code>, found </code>usize<code> </code>``</p><p><code>fold</code> layak diberi sorotan: ia mesin serba bisa (akumulator + aksi per elemen), dan <code>sum</code>/<code>count</code>/<code>product</code> pada dasarnya kerabat dekatnya.</p>"
    },
    {
      type: "text",
      html: "<h3>Menulis iterasi sendiri</h3><p>Cukup implementasikan <code>Iterator</code> — semua adapter di atas langsung kamu dapatkan gratis.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menulis iterasi sendiri",
      lang: "rust",
      output: false,
      code: `struct HitungMundur {
    sisa: i32,
}

impl Iterator for HitungMundur {
    type Item = i32;

    fn next(&mut self) -> Option<i32> {
        if self.sisa > 0 {
            let sekarang = self.sisa;
            self.sisa -= 1;
            Some(sekarang)
        } else {
            None
        }
    }
}

fn main() {
    let hitung = HitungMundur { sisa: 3 };

    // Tidak perlu menulis map/filter/sendiri — semua gratis dari Iterator
    let hasil: Vec<String> = hitung
        .map(|x| format!("[{}]", x))
        .collect();

    println!("{:?}", hasil); // ["[3]", "[2]", "[1]"]
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">[\"[3]\", \"[2]\", \"[1]\"]</pre>",
        "Pola umum: beri struct satu field posisi/keadaan, lalu ubah field itu di <code>next()</code> dan kembalikan <code>Some</code> selama masih ada, <code>None</code> saat selesai. Ini cara Rust menulis <i>generator</i> tanpa fitur khusus."
      ]
    },
    {
      type: "text",
      html: "<h3>Kapan <code>collect</code>, kapan loop manual?</h3><table><thead><tr><th>Situasi</th><th>Pilih</th></tr></thead><tbody><tr><td>Hasil akhirnya satu koleksi dari rantai transformasi</td><td><code>collect</code></td></tr><tr><td>Butuh <code>break</code>/<code>continue</code> rumit atau akses index acak</td><td><code>for</code>/<code>while</code> biasa</td></tr><tr><td>Memodifikasi collection saat dibaca (mis. remove)</td><td>loop manual</td></tr><tr><td>Performa kritis setelah diukur dan ternyata loop menang</td><td>loop manual</td></tr></tbody></table><p><b>Zero-cost abstraction:</b> compiler Rust menerjemahkan <code>iter().map().filter().collect()</code> menjadi <b>kode yang kira-kira sama persis</b> dengan versi <code>for</code> + <code>push</code> tulisan tangan — tidak ada fungsi perantara yang dipanggil di runtime, tidak ada array sementara per tahap.</p>"
    },
    {
      type: "example",
      title: "Contoh — Kapan collect, kapan loop manual?",
      lang: "rust",
      output: false,
      code: `fn kali_dua_loop(angka: &[i32]) -> Vec<i32> {
    let mut hasil = Vec::new();
    for x in angka {
        hasil.push(x * 2);
    }
    hasil
}

fn kali_dua_iter(angka: &[i32]) -> Vec<i32> {
    angka.iter().map(|x| x * 2).collect()
}

fn main() {
    let v = vec![1, 2, 3];
    println!("{:?}", kali_dua_loop(&v));
    println!("{:?}", kali_dua_iter(&v)); // output sama, performa ~sama
}`,
      explain: [
        "Versi iterator lebih pendek, lebih sulit salah, dan kecepatannya setara. <b>Inilah alasan Rust sering terlihat \"fungsional\" tanpa berkorban performa.</b>"
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Lupa bahwa adapter <b>malas</b> — menulis <code>map</code> tanpa konsumen (<code>collect</code>, <code>for</code>, <code>sum</code>, ...) tidak melakukan apa-apa.</li><li>Salah memilih pembuka: butuh isi collection masih utuh tapi pakai <code>into_iter()</code> → collection jadi kepemilikan iterasi dan tidak bisa dipakai lagi.</li><li>Mengharapkan <code>count()</code> jadi <code>i32</code> — ia <code>usize</code>, cocokkan tipe variabelnya.</li><li>Menulis <code>while let Some(x) = it.next()</code> pada iterasi yang tidak dibuat <code>mut</code> → error \"cannot borrow as mutable\".</li><li>Mengira <code>iter().map()</code> membuat salinan tiap elemen — <code>iter()</code> hanya meminjam <code>&amp;T</code>; salinan baru terjadi kalau kamu memang memanggil <code>.cloned()</code> atau memakai <code>into_iter()</code>.</li><li>Menumpuk banyak <code>collect()</code> di tengah rantai — tiap <code>collect</code> mengakhiri iterasi dan membuat koleksi baru; biarkan satu konsumen di ujung.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Ubah loop jadi chain adapter</b> (± 8 menit): ubah kode berikut menjadi satu rantai adapter tanpa <code>for</code> dan tanpa <code>push</code> manual.</li></ol><p>``<code>rust fn main() { let a = vec![1, 2, 3, 4, 5, 6]; let mut hasil = Vec::new(); for x in a { if x % 2 == 0 { hasil.push(x * 10); } } println!(\"{:?}\", hasil); // [20, 40, 60] } </code>``</p><ol><li><b><code>fold</code> untuk rata-rata</b> (± 7 menit): dengan <code>v.iter().fold((0, 0), |(jumlah, jumlah_elemen), &amp;x| ...)</code> hitung jumlah dan banyak elemen sekaligus, lalu bagi — tanpa <code>sum()</code> dan <code>count()</code>.</li></ol><ol><li><b>Iterasi sendiri: Fibonacci</b> (± 10 menit): buat struct <code>Fibonacci { a: u64, b: u64 }</code> dengan <code>impl Iterator</code> yang menghasilkan 0, 1, 1, 2, 3, 5, ... Ambil 10 bilangan pertama dengan <code>.take(10).collect::&lt;Vec&lt;_&gt;&gt;()</code>.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Iterator</b>",
          "Objek yang menghasilkan elemen satu per satu lewat <code>next()</code>."
        ],
        [
          "<b>Adapter</b>",
          "Metode yang mengubah iterasi jadi iterasi baru (malas)."
        ],
        [
          "<b>Konsumen</b>",
          "Metode yang mengeksekusi iterasi dan menghasilkan nilai (<code>collect</code>, <code>sum</code>)."
        ],
        [
          "<b>Lazy / malas</b>",
          "Tidak ada pekerjaan sebelum hasilnya benar-benar diminta."
        ],
        [
          "<b><code>into_iter()</code></b>",
          "Iterasi yang memindahkan kepemilikan koleksi."
        ],
        [
          "<b>Zero-cost abstraction</b>",
          "Fitur abstrak yang kompilasi jadi kode setara tulisan manual."
        ],
        [
          "<b><code>_</code> (inferred)</b>",
          "Penanda agar compiler menebak tipe elemen <code>collect</code> sendiri."
        ]
      ]
    }
  ],
  recap: [
    "Inti iterasi = <code>Iterator::next(&amp;mut self) -&gt; Option&lt;Self::Item&gt;</code>; <code>for</code> hanyalah pembungkus <code>next()</code>.",
    "Pembuka: <code>iter()</code> (<code>&amp;T</code>), <code>iter_mut()</code> (<code>&amp;mut T</code>), <code>into_iter()</code> (<code>T</code>).",
    "Adapter (<code>map</code>, <code>filter</code>, <code>enumerate</code>, <code>zip</code>, <code>take</code>, <code>skip</code>, <code>chain</code>, <code>flat_map</code>) <b>malas</b> — baru jalan saat ada konsumen.",
    "Konsumen: <code>collect::&lt;Vec&lt;_&gt;&gt;</code>, <code>sum</code>, <code>count</code>, <code>fold</code>, <code>any</code>, <code>all</code>, <code>find</code>, <code>position</code>, <code>max_by_key</code>, <code>min_by_key</code>.",
    "Struct + <code>impl Iterator</code> langsung mewarisi seluruh adapter.",
    "Iterasi = <i>zero-cost abstraction</i>: kenyamanan fungsi, kecepatan loop manual."
  ]
});
