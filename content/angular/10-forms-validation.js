/* ============================================================
   Pelajaran Angular — 10: Forms & Validation
   (Roadmap Level 8 — bab Forms & API)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'forms-validation',
  title: 'Forms & Validation (Template-Driven & Reactive)',
  chapter: 'Forms & API',
  duration: '26 menit',
  intro: [
    'Angular menawarkan dua sistem pengelolaan form yang sangat kuat: <b>Template-driven Forms</b> (berbasis <code>FormsModule</code> dan <code>ngModel</code> di HTML, cocok untuk form sederhana seperti kotak login atau filter) serta <b>Reactive Forms</b> (berbasis <code>ReactiveFormsModule</code> di kelas TypeScript, menjadi prioritas utama untuk form kompleks dan dinamis).',
    'Dengan <b>Typed Reactive Forms</b> modern, setiap <code>FormControl</code>, <code>FormGroup</code>, dan <code>FormArray</code> memiliki tipe data yang ketat secara otomatis. Kita dapat memasang validator bawaan (<code>Validators.required</code>, <code>email</code>, <code>minLength</code>), membuat <i>custom validator</i> sendiri, <i>cross-field validation</i> untuk konfirmasi password, hingga <i>async validator</i> untuk memeriksa ketersediaan email ke API.',
    'Di pelajaran ini kita juga menguasai pembacaan status form (<code>touched</code>, <code>dirty</code>, <code>pristine</code>, <code>valid</code>, <code>invalid</code>, <code>pending</code>), metode <code>reset()</code>, <code>patchValue()</code>, dan <code>setValue()</code>, lalu merakitnya dalam mini-project <b>Employee Form</b> lengkap dengan daftar keahlian dinamis memakai <code>FormArray</code>.'
  ],
  objectives: [
    'Membedakan Template-driven Forms (FormsModule) dan Reactive Forms (ReactiveFormsModule) serta kapan memilihnya',
    'Membangun Typed Reactive Forms memakai FormBuilder, FormGroup, FormControl, dan FormArray',
    'Menerapkan built-in validators, custom validator, cross-field validator, dan async validator',
    'Mengelola state form (touched, dirty, pending, patchValue/reset) pada mini-project Employee Form'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Perbandingan Template-driven vs Reactive Forms &amp; Status Form</h3><p>Keduanya melacak status interaksi pengguna secara otomatis lewat properti boolean dan class CSS (<code>ng-touched</code>, <code>ng-dirty</code>, <code>ng-invalid</code>) yang mempermudah penataan pesan error:</p><table><thead><tr><th>Aspek</th><th>Template-driven Forms</th><th>Reactive Forms (Prioritas)</th></tr></thead><tbody><tr><td><b>Impor</b></td><td><code>FormsModule</code></td><td><code>ReactiveFormsModule</code></td></tr><tr><td><b>Sumber kebenaran</b></td><td>Di template HTML (<code>[(ngModel)]</code>)</td><td>Di kelas TypeScript (<code>FormGroup</code> / <code>FormBuilder</code>)</td></tr><tr><td><b>Validasi</b></td><td>Atribut HTML (<code>required</code>, <code>minlength</code>)</td><td>Fungsi validator eksplisit, cross-field, &amp; async</td></tr><tr><td><b>Skalabilitas</b></td><td>Bagus untuk form kecil (login, kontak singkat)</td><td>Sangat baik untuk baris dinamis (<code>FormArray</code>) &amp; unit testing</td></tr></tbody></table><p>Status terpenting untuk menampilkan pesan error di waktu yang tepat: <code>touched</code> (pengguna sudah masuk lalu keluar/blur dari field), <code>dirty</code> (nilai sudah pernah diubah), <code>pristine</code> (belum pernah diubah), <code>valid</code>/<code>invalid</code>, dan <code>pending</code> (sedang menunggu hasil async validator).</p>'
    },
    {
      type: 'example',
      title: 'Template-driven Login Form vs Reactive Register Form dengan Cross-field & Async Validator',
      lang: 'typescript',
      output: false,
      code: `// 1. Template-driven Form singkat (Login)
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-login-td',
  imports: [FormsModule],
  template:
    '<form #f="ngForm" (ngSubmit)="submit(f)">' +
      '<input name="email" [(ngModel)]="email" required email #em="ngModel" />' +
      '@if (em.invalid && em.touched) { <small>Email wajib valid</small> }' +
      '<button [disabled]="f.invalid">Masuk</button>' +
    '</form>'
})
export class LoginTdComponent {
  email = '';
  submit(f: NgForm): void { if (f.valid) console.log(f.value); }
}

// 2. Custom Cross-field & Async Validator untuk Reactive Forms
import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { map, timer } from 'rxjs';

export const passwordMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const pass = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pass && confirm && pass !== confirm ? { passwordMismatch: true } : null;
};

export const uniqueEmailAsyncValidator = (): AsyncValidatorFn => {
  return (control: AbstractControl) => {
    return timer(400).pipe(
      map(() => (control.value === 'admin@kantor.id' ? { emailTaken: true } : null))
    );
  };
};`,
      explain: [
        'Template-driven form mengekspor status form melalui <code>#f="ngForm"</code> dan status input lewat <code>#em="ngModel"</code> langsung di HTML.',
        'Cross-field validator (<code>passwordMatchValidator</code>) dipasang di level <code>FormGroup</code> karena perlu membandingkan dua kontrol sekaligus (<code>password</code> dan <code>confirmPassword</code>).',
        'Async validator mengembalikan Observable atau Promise; selama proses cek berlangsung, status kontrol menjadi <code>pending === true</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Mini-project Employee Form dengan Typed FormBuilder & Dynamic FormArray',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/employees/employee-form.component.ts
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule],
  templateUrl: './employee-form.component.html'
})
export class EmployeeFormComponent {
  private fb = inject(NonNullableFormBuilder);
  isSubmitting = signal(false);

  // Typed Reactive Form: seluruh kontrol dijamin non-nullable & bertipe ketat
  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['Engineer', Validators.required],
    skills: this.fb.array([this.createSkillGroup()])
  });

  createSkillGroup() {
    return this.fb.group({
      name: ['', Validators.required],
      level: ['Menengah', Validators.required]
    });
  }

  get skills() {
    return this.form.controls.skills;
  }

  addSkill(): void {
    this.skills.push(this.createSkillGroup());
  }

  removeSkill(index: number): void {
    if (this.skills.length > 1) this.skills.removeAt(index);
  }

  loadEditPreset(): void {
    // patchValue boleh mengisi sebagian field; setValue mewajibkan struktur lengkap
    this.form.patchValue({ fullName: 'Rina Wijaya', role: 'Lead' });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    console.log('Payload Employee:', this.form.getRawValue());
  }
}`,
      explain: [
        '<code>NonNullableFormBuilder</code> membuat <code>form.reset()</code> mengembalikan nilai ke nilai awal (<code>\'\'</code>) bukan ke <code>null</code>, sangat pas untuk Typed Reactive Forms.',
        '<code>FormArray</code> (<code>skills</code>) mengelola baris kontak atau skill yang jumlahnya bisa ditambah dan dihapus pengguna secara dinamis.',
        'Memanggil <code>this.form.markAllAsTouched()</code> saat user menekan submit pada form yang masih tidak valid akan langsung memunculkan seluruh pesan error field.'
      ]
    },
    {
      type: 'example',
      title: 'Template HTML Employee Form: pesan error jelas & loop FormArray',
      lang: 'html',
      output: false,
      code: `<!-- src/app/features/employees/employee-form.component.html -->
<form [formGroup]="form" (ngSubmit)="onSubmit()">
  <div class="field">
    <label>Nama Lengkap</label>
    <input formControlName="fullName" />
    @if (form.controls.fullName.touched && form.controls.fullName.hasError('required')) {
      <small class="err">Nama wajib diisi.</small>
    }
    @if (form.controls.fullName.touched && form.controls.fullName.hasError('minlength')) {
      <small class="err">Minimal 3 karakter.</small>
    }
  </div>

  <div class="field">
    <label>Email Kantor</label>
    <input formControlName="email" type="email" />
    @if (form.controls.email.touched && form.controls.email.invalid) {
      <small class="err">Masukkan format email yang valid.</small>
    }
  </div>

  <div formArrayName="skills">
    <h4>Daftar Keahlian</h4>
    @for (skillCtrl of skills.controls; track $index; let i = $index) {
      <div [formGroupName]="i" class="skill-row">
        <input formControlName="name" placeholder="Contoh: Angular" />
        <select formControlName="level">
          <option value="Pemula">Pemula</option>
          <option value="Menengah">Menengah</option>
          <option value="Mahir">Mahir</option>
        </select>
        <button type="button" (click)="removeSkill(i)">Hapus</button>
      </div>
    }
    <button type="button" (click)="addSkill()">+ Tambah Baris Skill</button>
  </div>

  <div class="actions">
    <button type="button" (click)="form.reset()">Reset</button>
    <button type="submit" [disabled]="isSubmitting() || form.pending">
      {{ isSubmitting() ? 'Menyimpan...' : 'Simpan Karyawan' }}
    </button>
  </div>
</form>`,
      explain: [
        '<code>[formGroup]="form"</code> mengikat grup kontrol terluar, sementara <code>formControlName</code> menempelkan tiap input ke kunci di dalam grup tersebut.',
        'Untuk <code>FormArray</code>, pasang <code>formArrayName="skills"</code> di pembungkus lalu <code>[formGroupName]="i"</code> di setiap baris perulangan.',
        'Tombol non-submit di dalam form wajib diberi <code>type="button"</code> supaya klik "Tambah Baris Skill" atau "Reset" tidak ikut men-trigger <code>(ngSubmit)</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Reactive Employee Form, Validation & Dynamic Rows',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; font-size: 12px; margin-top: 6px; }
  input, select { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; width: 100%; box-sizing: border-box; margin-top: 3px; }
  .row { display: flex; gap: 6px; margin-top: 6px; align-items: center; }
  .row input { flex: 2; }
  .row select { flex: 1; }
  .err { color: #dc2626; font-size: 11.5px; display: block; margin-top: 2px; }
  .btns { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
  button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .state { margin-top: 8px; font-size: 11.5px; background: #0f172a; color: #e2e8f0; padding: 8px 10px; border-radius: 6px; font-family: monospace; }
</style>
</head>
<body>
<div class="card">
  <form id="ef">
    <label>Nama Lengkap (min 3 karakter)</label>
    <input id="fname" placeholder="Misal: Rina Wijaya" />
    <span class="err" id="eName"></span>

    <label>Email (uji: admin@kantor.id akan ditolak async validator)</label>
    <input id="femail" placeholder="nama@kantor.id" />
    <span class="err" id="eEmail"></span>

    <label>FormArray Skills</label>
    <div id="skills"></div>
    <div class="btns">
      <button type="button" id="addSk">+ Tambah Skill</button>
      <button type="button" id="patch">patchValue Preset</button>
      <button type="button" id="rst">Reset</button>
      <button type="submit" class="primary">Submit Form</button>
    </div>
  </form>
  <div class="state" id="st">Status form: pristine | valid: false</div>
</div>
<script>
  var skills = [{ name: 'Angular', level: 'Menengah' }];
  var touched = { name: false, email: false };
  function renderSkills() {
    document.getElementById('skills').innerHTML = skills.map(function (s, i) {
      return '<div class="row">' +
        '<input data-si="' + i + '" value="' + s.name + '" placeholder="Nama skill" />' +
        '<select data-sl="' + i + '"><option ' + (s.level === 'Pemula' ? 'selected' : '') + '>Pemula</option><option ' + (s.level === 'Menengah' ? 'selected' : '') + '>Menengah</option><option ' + (s.level === 'Mahir' ? 'selected' : '') + '>Mahir</option></select>' +
        '<button type="button" data-sr="' + i + '">Hapus</button></div>';
    }).join('');
  }
  function validate(force) {
    var name = document.getElementById('fname').value.trim();
    var email = document.getElementById('femail').value.trim();
    var en = '';
    if ((touched.name || force) && name.length < 3) en = 'Nama wajib minimal 3 karakter.';
    var ee = '';
    if ((touched.email || force)) {
      if (!email || email.indexOf('@') === -1) ee = 'Format email tidak valid.';
      else if (email === 'admin@kantor.id') ee = 'Async validator: Email sudah terdaftar!';
    }
    document.getElementById('eName').textContent = en;
    document.getElementById('eEmail').textContent = ee;
    var ok = name.length >= 3 && email.indexOf('@') !== -1 && email !== 'admin@kantor.id' && skills.every(function (s) { return s.name.trim().length > 0; });
    document.getElementById('st').textContent = 'Form valid: ' + ok + ' | touched: ' + (touched.name || touched.email) + ' | FormArray length: ' + skills.length;
    return ok;
  }
  document.getElementById('fname').onblur = function () { touched.name = true; validate(false); };
  document.getElementById('femail').onblur = function () { touched.email = true; validate(false); };
  document.getElementById('fname').oninput = function () { validate(false); };
  document.getElementById('femail').oninput = function () { validate(false); };
  document.getElementById('addSk').onclick = function () { skills.push({ name: '', level: 'Pemula' }); renderSkills(); validate(false); };
  document.getElementById('skills').oninput = function (e) {
    var idx = e.target.getAttribute('data-si');
    if (idx !== null) { skills[Number(idx)].name = e.target.value; validate(false); }
  };
  document.getElementById('skills').onclick = function (e) {
    var idx = e.target.getAttribute('data-sr');
    if (idx !== null && skills.length > 1) { skills.splice(Number(idx), 1); renderSkills(); validate(false); }
  };
  document.getElementById('patch').onclick = function () {
    document.getElementById('fname').value = 'Budi Santoso';
    document.getElementById('femail').value = 'budi@kantor.id';
    touched = { name: true, email: true };
    validate(false);
  };
  document.getElementById('rst').onclick = function () {
    document.getElementById('ef').reset();
    skills = [{ name: 'Angular', level: 'Menengah' }];
    touched = { name: false, email: false };
    renderSkills();
    validate(false);
  };
  document.getElementById('ef').onsubmit = function (e) {
    e.preventDefault();
    touched = { name: true, email: true };
    if (validate(true)) document.getElementById('st').textContent = 'SUBMIT SUKSES: ' + document.getElementById('fname').value + ' (' + skills.length + ' skill)';
  };
  renderSkills();
</script>
</body>
</html>`,
      hint: 'Uji validasi dengan mengetik admin@kantor.id, tambah/hapus baris FormArray skill, coba tombol patchValue Preset, lalu Submit Form.'
    },
    {
      type: 'tip',
      title: 'Gunakan NonNullableFormBuilder agar form.reset() tidak menghasilkan nilai null',
      text: '<p>Secara default, memanggil <code>form.reset()</code> mengubah nilai kontrol string menjadi <code>null</code>. Dengan menyuntikkan <code>NonNullableFormBuilder</code>, seluruh tipe kontrol tetap bersih (<code>FormControl&lt;string&gt;</code>) dan <code>reset()</code> mengembalikan nilai awal seperti string kosong <code>\'\'</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan mencampur [(ngModel)] dengan formControlName pada elemen input yang sama',
      text: '<p>Menaruh <code>[(ngModel)]</code> bersama <code>formControlName</code> di satu elemen akan memicu konflik dua mekanisme form. Pilih satu pendekatan per form: gunakan Reactive Forms (<code>ReactiveFormsModule</code>) untuk form bisnis yang terstruktur.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Reactive Forms', 'Pendekatan pengelolaan form berbasis model eksplisit di TypeScript (<code>FormControl</code>, <code>FormGroup</code>, <code>FormArray</code>).'],
        ['Template-driven Forms', 'Pendekatan form deklaratif di template HTML menggunakan <code>FormsModule</code> dan <code>[(ngModel)]</code>.'],
        ['FormBuilder', 'Service helper untuk menyusun struktur <code>FormGroup</code>, <code>FormControl</code>, dan <code>FormArray</code> dengan ringkas.'],
        ['FormArray', 'Kumpulan kontrol dinamis berbentuk array untuk baris input yang bisa ditambah/dihapus pengguna.'],
        ['Cross-field Validation', 'Validasi pada level <code>FormGroup</code> yang membandingkan lebih dari satu field, seperti konfirmasi password.'],
        ['Async Validator', 'Fungsi validasi yang mengembalikan Observable/Promise (misalnya cek email unik ke server API).'],
        ['touched vs dirty', '<code>touched</code> berarti pengguna sudah keluar dari field (blur); <code>dirty</code> berarti nilai input sudah berubah dari nilai awal.'],
        ['patchValue vs setValue', '<code>patchValue</code> memperbarui sebagian field saja, sedangkan <code>setValue</code> menuntut seluruh struktur form diisi lengkap.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat form Login memakai Template-driven Forms dan form Register lengkap dengan konfirmasi password memakai Reactive Forms + <code>passwordMatchValidator</code>.</li><li>Bangun mini-project <b>Employee Form</b> (mode tambah &amp; edit dengan <code>patchValue</code>), baris skill/kontak dinamis memakai <code>FormArray</code>, pesan error jelas saat <code>touched</code>, dan state loading tombol saat submit.</li><li>Tambahkan simulasi async validator untuk mengecek apakah email karyawan sudah dipakai dengan menampilkan indikator <code>form.pending</code>.</li><li><b>Checkpoint:</b> kamu fasih menyusun Typed Reactive Forms, menulis custom/cross-field/async validator, dan menangani seluruh status form Angular.</li></ol>'
    }
  ],
  recap: [
    'Template-driven Forms cocok untuk form ringan, sedangkan <b>Typed Reactive Forms</b> adalah standar utama untuk form kompleks, teruji, dan dinamis.',
    '<code>FormGroup</code>, <code>FormControl</code>, dan <code>FormArray</code> (dirakit via <code>NonNullableFormBuilder</code>) menjaga keamanan tipe seluruh field form.',
    'Validasi dapat dipasang di level field (built-in/custom), level grup (cross-field), maupun asinkron (async validator).',
    'Kombinasi status <code>touched</code>, <code>dirty</code>, <code>invalid</code>, dan <code>pending</code> memastikan umpan balik error tampil ramah tanpa mengganggu pengguna yang baru mulai mengetik.'
  ]
});
