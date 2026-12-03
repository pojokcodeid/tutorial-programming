/* ============================================================
   Pelajaran Laravel — 12: Events, Listeners, Mail & Notifications
   (Tahap 10: Events, Listeners, Notifications, dan Mail)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'events-listeners-mail-notifications',
  title: 'Events, Listeners, Mail & Notifications',
  chapter: 'Asinkron, Cache & Optimasi',
  duration: '18 menit',
  intro: [
    'Saat pengguna membuat tiket helpdesk baru, aplikasi mungkin perlu mengirim email konfirmasi, mencatat log audit, dan memunculkan notifikasi lonceng di dashboard admin. Jika seluruh proses itu ditulis berurutan di dalam controller, controller akan gemuk, kaku, dan waktu respons halaman melambat menunggu koneksi SMTP selesai.',
    'Laravel memisahkan proses inti dari efek samping melalui arsitektur <b>Event &amp; Listener</b>: controller cukup memancarkan satu event (<code>TicketCreated::dispatch($ticket)</code>), lalu satu atau banyak Listener bereaksi secara independen—bahkan berjalan di latar belakang dengan mengimplementasikan interface <code>ShouldQueue</code>.',
    'Untuk pengiriman pesan ke pengguna di berbagai saluran sekaligus (Email Markdown, Database bell notification, Slack, SMS), Laravel menyediakan sistem <b>Notifications</b> dan kelas <b>Mailable</b>.'
  ],
  objectives: [
    'Membedakan kapan memakai pemanggilan Service langsung vs Event/Listener untuk decoupling proses sampingan',
    'Membuat Event dan Listener serta memanfaatkan Event Discovery otomatis maupun Event Subscriber',
    'Mengirim email HTML/Markdown dengan Mailable dan menjalankan Listener secara asynchronous via ShouldQueue',
    'Mengirim notifikasi multi-channel (mail + database) dengan Notification dan membaca unreadNotifications'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Pemanggilan Langsung vs Event/Listener &amp; Saluran Notification</h3><p>Gunakan pemanggilan method Service langsung ketika langkah tersebut wajib berhasil sebelum request berlanjut (contoh: potong saldo atau validasi stok). Gunakan <b>Event &amp; Listener</b> untuk efek samping yang boleh berdiri terpisah atau ditunda ke queue (contoh: kirim email selamat datang, catat analitik, sinkronisasi webhook).</p><table><thead><tr><th>Fitur Laravel</th><th>Fokus Utama</th><th>Contoh Penggunaan</th></tr></thead><tbody><tr><td><b>Mailable</b></td><td>Merancang email khusus berformat Blade / Markdown</td><td>Invoice PDF terlampir, newsletter, reset password kustom</td></tr><tr><td><b>Notification</b></td><td>Pesan singkat lintas saluran (<code>mail</code>, <code>database</code>, <code>broadcast</code>, Slack)</td><td>Notifikasi "Tiket #12 dibalas" di email sekaligus lonceng UI</td></tr><tr><td><b>Event Subscriber</b></td><td>Satu kelas yang mendaftarkan beberapa listener event sekaligus</td><td>Mengumpulkan seluruh handler audit log (<code>TicketCreated</code>, <code>TicketClosed</code>)</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Event TicketCreated, Queued Listener & Event Discovery',
      lang: 'php',
      output: false,
      code: `<?php
// app/Events/TicketCreated.php
namespace App\Events;

use App\Models\Ticket;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TicketCreated
{
    use Dispatchable, SerializesModels;

    public function __construct(public readonly Ticket $ticket) {}
}

// app/Listeners/SendTicketCreatedNotification.php
namespace App\Listeners;

use App\Events\TicketCreated;
use App\Notifications\TicketStatusNotification;
use Illuminate\Contracts\Queue\ShouldQueue;

// Implementasi ShouldQueue membuat listener otomatis masuk antrean (tidak memblokir HTTP request)
class SendTicketCreatedNotification implements ShouldQueue
{
    public function handle(TicketCreated $event): void
    {
        $ticket = $event->ticket;
        $ticket->user->notify(new TicketStatusNotification($ticket));
    }
}`,
      explain: [
        'Pada Laravel 11/12, <b>Event Discovery</b> aktif secara bawaan: selama method <code>handle(TicketCreated $event)</code> memiliki type-hint kelas Event yang jelas di folder <code>app/Listeners/</code>, Laravel menemukannya otomatis tanpa pendaftaran manual.',
        'Trait <code>SerializesModels</code> menyimpan hanya ID model saat masuk queue, lalu mengambil ulang data segar dari database ketika worker mengeksekusi listener.'
      ]
    },
    {
      type: 'example',
      title: 'Markdown Mailable & Notification Multi-Channel (Mail + Database)',
      lang: 'php',
      output: false,
      code: `<?php
// app/Notifications/TicketStatusNotification.php
namespace App\Notifications;

use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TicketStatusNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly Ticket $ticket) {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("Tiket #{$this->ticket->id}: {$this->ticket->subject}")
            ->greeting("Halo {$notifiable->name},")
            ->line("Status tiket Anda kini: {$this->ticket->status}.")
            ->action('Lihat Tiket', url("/tickets/{$this->ticket->id}"));
    }

    public function toArray(object $notifiable): array
    {
        return [
            'ticket_id' => $this->ticket->id,
            'subject' => $this->ticket->subject,
            'status' => $this->ticket->status,
        ];
    }
}`,
      explain: [
        'Method <code>via()</code> menentukan ke saluran mana notifikasi dikirim. Dengan <code>[\'mail\', \'database\']</code>, pengguna menerima email sekaligus rekaman JSON di tabel <code>notifications</code>.',
        'Untuk menampilkan notifikasi lonceng di UI, cukup panggil <code>$user->unreadNotifications</code> lalu tandai terbaca dengan <code>$notification->markAsRead()</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Event Dispatch -> Listener (Sync vs Queued) & Notification Inbox',
      lang: 'html',
      hint: 'Picu event TicketCreated dalam mode Sync vs ShouldQueue untuk melihat perbedaan latensi HTTP response dan isi tabel database notifications.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; background: #fff; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; }
  button { background: #dc2626; color: #fff; border: 0; padding: 7px 12px; border-radius: 6px; font-weight: 700; cursor: pointer; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 11.5px; margin: 6px 0 0; max-height: 180px; overflow: auto; }
</style>
</head>
<body>
  <div class="bar">
    <label><input type="checkbox" id="queued" checked> Listener implements <code>ShouldQueue</code></label>
    <button id="fire">Dispatch TicketCreated::dispatch($ticket)</button>
  </div>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;">Timeline Eksekusi Request</div>
      <pre id="timeline"></pre>
    </div>
    <div class="card">
      <div style="font-weight:700;">Tabel <code>notifications</code> &amp; Log Email</div>
      <pre id="inbox"></pre>
    </div>
  </div>
  <script>
    var seq = 10;
    var notifs = [];
    document.getElementById('fire').onclick = function () {
      seq++;
      var isQ = document.getElementById('queued').checked;
      var tl = document.getElementById('timeline');
      if (isQ) {
        tl.textContent =
          '[0ms]   INSERT INTO tickets (id=' + seq + ')\\n' +
          '[4ms]   TicketCreated::dispatch()\\n' +
          '[6ms]   Push listener job ke Redis queue\\n' +
          '[8ms]   HTTP 201 Created dikirim ke user! (Sangat cepat)\\n' +
          '[320ms] Worker Podman memproses via: [mail, database]';
      } else {
        tl.textContent =
          '[0ms]   INSERT INTO tickets (id=' + seq + ')\\n' +
          '[4ms]   TicketCreated::dispatch()\\n' +
          '[10ms]  Koneksi SMTP & render email (menunggu...)\\n' +
          '[940ms] Email terkirim + insert tabel notifications\\n' +
          '[945ms] HTTP 201 Created baru selesai dikirim ke user!';
      }
      notifs.unshift({
        type: 'TicketStatusNotification',
        notifiable_id: 2,
        data: { ticket_id: seq, status: 'open' },
        read_at: null
      });
      document.getElementById('inbox').textContent = JSON.stringify(notifs.slice(0, 3), null, 2);
    };
    document.getElementById('fire').click();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan afterCommit() Bila Listener Berjalan di Dalam DB::transaction()',
      text: '<p>Jika Anda men-dispatch event atau job di dalam <code>DB::transaction()</code>, worker queue yang sangat cepat bisa mulai berjalan <i>sebelum</i> transaksi database di-commit sehingga gagal menemukan record! Tambahkan properti <code>public bool $afterCommit = true;</code> pada Listener/Job atau aktifkan <code>after_commit => true</code> di <code>config/queue.php</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Lupa Menjalankan php artisan notifications:table untuk Saluran Database',
      text: '<p>Notification dengan saluran <code>database</code> membutuhkan tabel <code>notifications</code>. Buat migration-nya terlebih dahulu dengan <code>php artisan make:notifications-table</code> lalu jalankan <code>php artisan migrate</code> agar tidak terjadi error tabel tidak ditemukan saat notifikasi dikirim.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Event', 'Kelas penanda terjadinya peristiwa domain di aplikasi (contoh: UserRegistered, TicketCreated).'],
        ['Listener', 'Kelas handler yang merespons satu Event secara terpisah agar kode inti tetap bersih.'],
        ['Event Discovery', 'Mekanisme Laravel memindai folder app/Listeners untuk menautkan Event dan Listener otomatis lewat type-hint.'],
        ['ShouldQueue', 'Interface penanda agar Listener atau Notification dieksekusi di latar belakang oleh queue worker.'],
        ['Mailable', 'Kelas PHP khusus untuk menyusun subjek, penerima, lampiran, dan template HTML/Markdown sebuah email.'],
        ['Event Subscriber', 'Kelas tunggal yang mendaftarkan beberapa metode listener untuk banyak Event sekaligus lewat subscribe().']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat event <code>TicketCreated</code> dan queued listener <code>QueueTicketNotification</code> di proyek Podman Anda.</li><li>Buat <code>TicketStatusNotification</code> dengan saluran <code>[\'mail\', \'database\']</code> dan jalankan migrasi tabel <code>notifications</code>.</li><li>Pastikan <code>MAIL_MAILER=log</code> di <code>.env</code> saat belajar lokal, lalu picu pengiriman notifikasi dan periksa isi emailnya di <code>storage/logs/laravel.log</code>.</li><li><b>Checkpoint:</b> Anda mampu memisahkan efek samping menggunakan Event/Listener, membuat email Markdown &amp; notifikasi database, serta mengerti kapan harus memakai queue.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>Event &amp; Listener</b> untuk memisahkan efek samping (email, audit, webhook) dari logika utama.',
    'Implementasikan <code>ShouldQueue</code> pada Listener/Notification agar koneksi SMTP lambat tidak memperlambat respons HTTP.',
    '<b>Notifications</b> menyederhanakan pengiriman pesan sekaligus ke email, tabel <code>database</code>, dan saluran lain.',
    'Aktifkan <code>$afterCommit = true</code> ketika Event/Job dipicu dari dalam blok transaksi database.'
  ]
});
