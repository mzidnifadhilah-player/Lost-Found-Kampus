// Laravel 12 & Database Specification Export for Campus Lost & Found Final Project
// Written in Indonesian language as requested for DB & Web Development courses.

export interface CodeSnippet {
  title: string;
  filename: string;
  language: string;
  code: string;
}

export const SYSTEM_ANALYSIS = {
  title: "Analisis Kebutuhan Sistem",
  description: "Dokumen Analisis Kebutuhan Sistem untuk Proyek Akhir Basis Data & Pemrograman Web.",
  points: [
    {
      category: "Kebutuhan Fungsional (Functional Requirements)",
      items: [
        "Sistem harus memungkinkan Penemu Barang (tanpa login) untuk mengambil foto barang via kamera ponsel secara instan.",
        "Sistem harus merekam data penemuan berupa nama barang, deskripsi, lokasi penemuan secara manual (input text), pos satpam tempat penitipan barang (radio-button), serta timestamp otomatis.",
        "Sistem harus memvalidasi format email mahasiswa agar hanya email kampus resmi (domain .ac.id atau .edu) yang dapat login.",
        "Sistem harus menampilkan beranda barang hilang untuk Mahasiswa dengan tampilan feed foto ultra-fokus mirip aplikasi Locket, diurutkan secara kronologis (terbaru ke terlama).",
        "Sistem harus menyediakan fungsionalitas pencarian kata kunci (nama & deskripsi) serta penyaringan (filter) berdasarkan tanggal penemuan dan pos satpam.",
        "Sistem harus mengizinkan Satpam/Admin (melalui Filament Panel) untuk mengubah status barang dari 'tersedia' menjadi 'sudah_diambil'.",
        "Sistem harus secara otomatis menyembunyikan barang dengan status 'sudah_diambil' dari feed mahasiswa, namun menyimpannya di basis data untuk kebutuhan rujukan sejarah (arsip)."
      ]
    },
    {
      category: "Kebutuhan Non-Fungsional (Non-Functional Requirements)",
      items: [
        "Usability: Akses form penemu dirancang mobile-first berkecepatan tinggi dengan alur pengiriman di bawah 10 detik.",
        "Performance: Penayangan foto beresolusi optimal dengan kompresi otomatis agar hemat kuota dan cepat diakses di bawah jaringan kampus.",
        "PWA Capability: Aplikasi dikonfigurasi sebagai Progressive Web App sehingga dapat diinstal di Android/iOS dan diakses langsung dari home screen tanpa toko aplikasi.",
        "Security: Autentikasi ketat bagi admin/satpam menggunakan sistem guard Filament, dan mahasiswa menggunakan filter surat elektronik kampus."
      ]
    }
  ]
};

export const DIAGRAMS = {
  useCase: `
+----------------------------------------------------------------------------------+
|                            USE CASE DIAGRAM: LOST & FOUND                        |
+----------------------------------------------------------------------------------+
|                                                                                  |
|   +-------------------+                                                          |
|   |   PENEMU BARANG   |                                                          |
|   |   (Tanpa Login)   |                                                          |
|   +---------+---------+                                                          |
|             |                                                                    |
|             |                                                                    |
|             v                                                                    |
|     ( 1. Ambil Foto & Isi Form )                                                 |
|     (    Kirim Laporan Temuan  )                                                 |
|                                                                                  |
|   ============================================================================   |
|                                                                                  |
|   +-------------------+                                                          |
|   |     MAHASISWA     |                                                          |
|   | (Login Email @..) |                                                          |
|   +---------+---------+                                                          |
|             |                                                                    |
|             +---> ( 2. Login dengan Email Kampus )                               |
|             |                                                                    |
|             +---> ( 3. Melihat Feed Locket-Style )                               |
|             |                                                                    |
|             +---> ( 4. Melakukan Pencarian & Filter Tanggal / Pos Satpam )       |
|             |                                                                    |
|             +---> ( 5. Melihat Detail & Lokasi Penjemputan Barang )              |
|                                                                                  |
|   ============================================================================   |
|                                                                                  |
|   +-------------------+                                                          |
|   |   SATPAM (ADMIN)  |                                                          |
|   |  (Login Admin)    |                                                          |
|   +---------+---------+                                                          |
|             |                                                                    |
|             +---> ( 6. Mengelola Pos Penitipan / Security Posts )                |
|             |                                                                    |
|             +---> ( 7. Memantau Semua Laporan Di Dashboard )                     |
|             |                                                                    |
|             +---> ( 8. Mengubah Status Barang: Tersedia / Sudah Diambil )        |
|                                                                                  |
+----------------------------------------------------------------------------------+
`,
  activity: `
+----------------------------------------------------------------------------------+
|                             ACTIVITY DIAGRAM                                     |
+----------------------------------------------------------------------------------+
|                                                                                  |
|  [PENEMU BARANG (TANPA LOGIN)]              [SATPAM (FILAMENT BACKEND)]          |
|                                                                                  |
|         (( START ))                                   (( START ))                |
|              |                                             |                     |
|              v                                             v                     |
|        Buka Kamera HP                                Login Panel Satpam          |
|              |                                             |                     |
|              v                                             v                     |
|         Ambil Foto                                  Akses Dashboard              |
|              |                                             |                     |
|              v                                             v                     |
|         Isi Form                                    Pilih Found Item             |
|    (Nama, Lokasi, Pos Satpam)                              |                     |
|              |                                             v                     |
|              v                                      Ubah Status Barang           |
|         Kirim Laporan                                (Tersedia -> Diambil)       |
|        (Otomatis Auto-Time)                                |                     |
|              |                                             v                     |
|              v                                      Simpan & Selesai             |
|       Simpan Database                                      |                     |
|              |                                        (( END ))                  |
|              v                                                                   |
|          (( END ))                                                               |
|                                                                                  |
|  ------------------------------------------------------------------------------  |
|                                                                                  |
|  [MAHASISWA (CARI BARANG)]                                                       |
|                                                                                  |
|         (( START ))                                                              |
|              |                                                                   |
|              v                                                                   |
|         Buka Web App                                                             |
|              |                                                                   |
|              v                                                                   |
|       Login Email Kampus (Validasi)                                              |
|              |                                                                   |
|              v                                                                   |
|         Akses Feed                                                               |
|    (Hanya Status 'Tersedia')                                                     |
|              |                                                                   |
|              +---> Filter (Tanggal / Pos Satpam)                                 |
|              |                                                                   |
|              +---> Cari Nama / Deskripsi                                         |
|              |                                                                   |
|              v                                                                   |
|         Klik Barang -> Detail Pos Penyelamatan                                   |
|              |                                                                   |
|              v                                                                   |
|         Ketemu Satpam Off-line                                                   |
|              |                                                                   |
|              v                                                                   |
|          (( END ))                                                               |
+----------------------------------------------------------------------------------+
`,
  erd: `
+----------------------------------------------------------------------------------+
|                        ENTITY RELATIONSHIP DIAGRAM (ERD)                         |
+----------------------------------------------------------------------------------+
|                                                                                  |
|     +-------------------+                                                        |
|     |       users       |                                                        |
|     +-------------------+                                                        |
|     | PK | id           |<----+  (Sistem Admin Auth)                             |
|     |    | name         |     |                                                  |
|     |    | email        |     |                                                  |
|     |    | password     |     |                                                  |
|     |    | role         |     |                                                  |
|     +-------------------+     |                                                  |
|                               |                                                  |
|     +-------------------+     |                                                  |
|     |  security_posts   |     |                                                  |
|     +-------------------+     |                                                  |
|     | PK | id           |     |                                                  |
|     |    | post_name    |     |                                                  |
|     |    | created_at   |     |                                                  |
|     +---------+---------+     |                                                  |
|               |               |                                                  |
|               | 1             |                                                  |
|               |               |                                                  |
|               | N             |                                                  |
|     +---------v---------+     |                                                  |
|     |    found_items    |     |                                                  |
|     +-------------------+     |                                                  |
|     | PK | id           |     |                                                  |
|     | FK | security_post|-----+                                                  |
|     |    | photo        |                                                        |
|     |    | item_name    |                                                        |
|     |    | found_location|                                                       |
|     |    | description  |                                                        |
|     |    | found_at     | (Timestamp Otomatis)                                   |
|     |    | status       | ('tersedia', 'sudah_diambil')                          |
|     |    | created_at   |                                                        |
|     +-------------------+                                                        |
|                                                                                  |
+----------------------------------------------------------------------------------+
`
};

export const LARAVEL_CODE_SNIPPETS: CodeSnippet[] = [
  {
    title: "1. Migration Laravel 12",
    filename: "database/migrations/xxxx_xx_xx_create_lost_and_found_tables.php",
    language: "php",
    code: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Table Users
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('role')->default('student'); // 'student', 'security'
            $table->rememberToken();
            $table->timestamps();
        });

        // 2. Table Security Posts
        Schema::create('security_posts', function (Blueprint $table) {
            $table->id();
            $table->string('post_name'); // 'Satpam Depan Gerbang', 'Satpam Dekat Parkiran'
            $table->timestamps();
        });

        // 3. Table Found Items
        Schema::create('found_items', function (Blueprint $table) {
            $table->id();
            $table->string('photo'); // path to uploaded file or base64
            $table->string('item_name');
            $table->string('found_location'); // text manual entry
            $table->text('description')->nullable();
            $table->dateTime('found_at'); // auto timestamp devices
            $table->foreignId('security_post_id')->constrained('security_posts')->onDelete('cascade');
            $table->enum('status', ['tersedia', 'sudah_diambil'])->default('tersedia');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('found_items');
        Schema::dropIfExists('security_posts');
        Schema::dropIfExists('users');
    }
};`
  },
  {
    title: "2. Eloquent Model: SecurityPost",
    filename: "app/Models/SecurityPost.php",
    language: "php",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\HasMany;
use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;

class SecurityPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'post_name',
    ];

    /**
     * Relasi One-to-Many ke FoundItem
     * security_posts memiliki banyak found_items
     */
    public function foundItems(): HasMany
    {
        return $this->hasMany(FoundItem::class, 'security_post_id');
    }
}`
  },
  {
    title: "3. Eloquent Model: FoundItem",
    filename: "app/Models/FoundItem.php",
    language: "php",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\BelongsTo;
use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;

class FoundItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'photo',
        'item_name',
        'found_location',
        'description',
        'found_at',
        'security_post_id',
        'status',
    ];

    protected $casts = [
        'found_at' => 'datetime',
    ];

    /**
     * Relasi Many-to-One ke SecurityPost
     * found_items milik satu security_post
     */
    public function securityPost(): BelongsTo
    {
        return $this->belongsTo(SecurityPost::class, 'security_post_id');
    }
}`
  },
  {
    title: "4. Penemu API Controller (Public, Tanpa Login)",
    filename: "app/Http/Controllers/PublicFoundItemController.php",
    language: "php",
    code: `<?php

namespace App\\Http\\Controllers;

use App\\Models\\FoundItem;
use App\\Models\\SecurityPost;
use Illuminate\\Http\\Request;
use Carbon\\Carbon;
use Illuminate\\Support\\Facades\\Storage;

class PublicFoundItemController extends Controller
{
    /**
     * Simpan laporan penemuan dari sisi penemu barang (Tanpa Login)
     * Proses cepat, maksimal 10 detik.
     */
    public function store(Request $request)
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120', // Maks 5MB
            'item_name' => 'required|string|max:255',
            'found_location' => 'required|string|max:255',
            'description' => 'nullable|string',
            'security_post_id' => 'required|exists:security_posts,id',
        ]);

        // Simpan foto di folder storage/app/public/found_items
        $photoPath = $request->file('photo')->store('found_items', 'public');

        // Simpan ke database dengan timestamp otomatis
        $item = FoundItem::create([
            'photo' => $photoPath,
            'item_name' => $request->item_name,
            'found_location' => $request->found_location,
            'description' => $request->description,
            'found_at' => Carbon::now(), // timestamp instan dari browser
            'security_post_id' => $request->security_post_id,
            'status' => 'tersedia',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Laporan barang berhasil dikirim ke pos satpam!',
            'data' => $item
        ], 201);
    }
}`
  },
  {
    title: "5. Mahasiswa API & Page Controller (Dengan Autentikasi Kampus)",
    filename: "app/Http/Controllers/StudentFeedController.php",
    language: "php",
    code: `<?php

namespace App\\Http\\Controllers;

use App\\Models\\FoundItem;
use Illuminate\\Http\\Request;

class StudentFeedController extends Controller
{
    /**
     * Tampilkan feed barang yang relevan (hanya status 'tersedia')
     * Tampilan Locket-Style dengan filter & pencarian
     */
    public function index(Request $request)
    {
        // 1. Ambil Query dasar
        $query = FoundItem::with('securityPost')
            ->where('status', 'tersedia'); // Sembunyikan 'sudah_diambil'

        // 2. Filter Search: Nama atau Deskripsi Barang
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('item_name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // 3. Filter Lokasi Pos Satpam
        if ($request->has('security_post_id') && !empty($request->security_post_id)) {
            $query->where('security_post_id', $request->security_post_id);
        }

        // 4. Filter Berdasarkan Rentang Tanggal
        if ($request->has('date') && !empty($request->date)) {
            $query->whereDate('found_at', $request->date);
        }

        // 5. Paginate agar feed Locket lancar dan diurutkan terbaru
        $items = $query->orderBy('found_at', 'desc')->paginate(10);

        return view('student.feed', compact('items'));
    }
}`
  },
  {
    title: "6. Filament Admin Panel: FoundItemResource",
    filename: "app/Filament/Resources/FoundItemResource.php",
    language: "php",
    code: `<?php

namespace App\\Filament\\Resources;

use App\\Filament\\Resources\\FoundItemResource\\Pages;
use App\\Models\\FoundItem;
use Filament\\Forms;
use Filament\\Forms\\Form;
use Filament\\Resources\\Resource;
use Filament\\Tables;
use Filament\\Tables\\Table;
use Filament\\Forms\\Components\\TextInput;
use Filament\\Forms\\Components\\Textarea;
use Filament\\Forms\\Components\\FileUpload;
use Filament\\Forms\\Components\\Select;
use Filament\\Forms\\Components\\DateTimePicker;
use Filament\\Forms\\Components\\Radio;
use Filament\\Tables\\Columns\\TextColumn;
use Filament\\Tables\\Columns\\ImageColumn;
use Filament\\Tables\\Columns\\SelectColumn;

class FoundItemResource extends Resource
{
    protected static ?string $model = FoundItem::class;

    protected static ?string $navigationIcon = 'heroicon-o-archive-box';
    protected static ?string $navigationLabel = 'Laporan Barang Temuan';
    protected static ?string $modelLabel = 'Barang Temuan';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\\Components\\Card::make()->schema([
                    FileUpload::make('photo')
                        ->label('Foto Barang')
                        ->image()
                        ->directory('found_items')
                        ->required(),
                    TextInput::make('item_name')
                        ->label('Nama Barang')
                        ->required(),
                    TextInput::make('found_location')
                        ->label('Lokasi Ditemukan')
                        ->required(),
                    Textarea::make('description')
                        ->label('Deskripsi Lengkap'),
                    DateTimePicker::make('found_at')
                        ->label('Waktu Ditemukan')
                        ->required()
                        ->default(now()),
                    Select::make('security_post_id')
                        ->label('Pos Security Penitipan')
                        ->relationship('securityPost', 'post_name')
                        ->required(),
                    Radio::make('status')
                        ->label('Status Barang')
                        ->options([
                            'tersedia' => 'Tersedia',
                            'sudah_diambil' => 'Sudah Diambil oleh Mahasiswa',
                        ])
                        ->required()
                        ->default('tersedia'),
                ])->columns(1)
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('photo')
                    ->label('Foto')
                    ->square(),
                TextColumn::make('item_name')
                    ->label('Nama Barang')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('found_location')
                    ->label('Lokasi Temuan')
                    ->searchable(),
                TextColumn::make('found_at')
                    ->label('Waktu Temuan')
                    ->dateTime('d M Y, H:i')
                    ->sortable(),
                TextColumn::make('securityPost.post_name')
                    ->label('Pos Penitipan'),
                SelectColumn::make('status')
                    ->label('Status')
                    ->options([
                        'tersedia' => 'Tersedia',
                        'sudah_diambil' => 'Sudah Diambil',
                    ])
                    ->sortable(),
            ])
            ->filters([
                Tables\\Filters\\SelectFilter::make('status')
                    ->options([
                        'tersedia' => 'Tersedia',
                        'sudah_diambil' => 'Sudah Diambil',
                    ]),
                Tables\\Filters\\SelectFilter::make('security_post_id')
                    ->label('Pos Penitipan')
                    ->relationship('securityPost', 'post_name')
            ])
            ->actions([
                Tables\\Actions\\EditAction::make(),
            ])
            ->bulkActions([
                Tables\\Actions\\DeleteBulkAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\\ListFoundItems::route('/'),
            'create' => Pages\\CreateFoundItem::route('/create'),
            'edit' => Pages\\EditFoundItem::route('/{record}/edit'),
        ];
    }
}`
  },
  {
    title: "7. Rute Laravel 12",
    filename: "routes/web.php",
    language: "php",
    code: `<?php

use Illuminate\\Support\\Facades\\Route;
use App\\Http\\Controllers\\PublicFoundItemController;
use App\\Http\\Controllers\\StudentFeedController;
use App\\Http\\Controllers\\Auth\\StudentAuthController;

/*
|--------------------------------------------------------------------------
| Web Routes - Lost & Found Kampus
|--------------------------------------------------------------------------
*/

// 1. Laman Utama / Landing Page
Route::get('/', function () {
    return view('landing');
})->name('landing');

// 2. Alur Penemu Barang (Tanpa Login)
Route::prefix('report')->group(function () {
    Route::get('/camera', function () { return view('report.camera'); })->name('report.camera');
    Route::get('/form', function () { return view('report.form'); })->name('report.form');
    Route::post('/submit', [PublicFoundItemController::class, 'store'])->name('report.submit');
});

// 3. Alur Autentikasi Mahasiswa (Email Kampus)
Route::get('/login/student', [StudentAuthController::class, 'showLogin'])->name('login.student');
Route::post('/login/student', [StudentAuthController::class, 'handleLogin'])->name('login.student.submit');
Route::post('/logout/student', [StudentAuthController::class, 'logout'])->name('logout.student');

// 4. Proteksi Rute Mahasiswa - Harus Login dan Email Kampus
Route::middleware(['auth', 'role:student'])->group(function () {
    Route::get('/feed', [StudentFeedController::class, 'index'])->name('student.feed');
    Route::get('/item/{id}', [StudentFeedController::class, 'showDetail'])->name('student.detail');
});

// Catatan: Panel Satpam otomatis dikelola oleh Filament Admin di bawah rute '/admin'
// Filament menangani autentikasi Admin/Satpam secara otomatis via AdminGuard.`
  },
  {
    title: "8. Alur Middleware Autentikasi Kampus",
    filename: "app/Http/Middleware/EnsureCampusEmail.php",
    language: "php",
    code: `<?php

namespace App\\Http\\Middleware;

use Closure;
use Illuminate\\Http\\Request;
use Symfony\\Component\\HttpFoundation\\Response;

class EnsureCampusEmail
{
    /**
     * Memastikan Mahasiswa login hanya menggunakan domain email kampus resmi (.ac.id atau .edu)
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->role === 'student') {
            $email = $user->email;
            
            // Periksa akhiran email kampus Indonesia (.ac.id) atau global (.edu)
            if (!str_ends_with($email, '.ac.id') && !str_ends_with($email, '.edu')) {
                auth()->logout();
                return redirect()->route('login.student')
                    ->withErrors(['email' => 'Autentikasi gagal. Anda wajib login menggunakan email kampus resmi kampus Anda (*.ac.id / *.edu).']);
            }
        }

        return $next($request);
    }
}`
  }
];

export const DIRECTORY_STRUCTURE = `
lost-and-found-kampus/            <-- Root Folder Laravel 12
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── PublicFoundItemController.php   <-- Penemu (Maks 10 detik simpan)
│   │   │   ├── StudentFeedController.php       <-- Feed Locket-style mahasiswa
│   │   │   └── Auth/
│   │   │       └── StudentAuthController.php   <-- Login Mahasiswa Kampus
│   │   └── Middleware/
│   │       └── EnsureCampusEmail.php           <-- Validasi domain kampus
│   ├── Filament/
│   │   └── Resources/
│   │       ├── FoundItemResource.php           <-- CRUD & Status Toggle Satpam
│   │       └── SecurityPostResource.php        <-- Manajemen Lokasi Pos Satpam
│   └── Models/
│       ├── User.php
│       ├── SecurityPost.php                    <-- Relasi HasMany ke FoundItem
│       └── FoundItem.php                       <-- Relasi BelongsTo, status ENUM
├── bootstrap/
├── config/
├── database/
│   ├── migrations/
│   │   └── xxxx_create_lost_and_found_tables.php    <-- Migrasi MySQL
│   └── seeders/
│       └── DatabaseSeeder.php                  <-- Dummy Pos Satpam & Akun Satpam
├── public/
│   ├── manifest.json                           <-- PWA Manifest
│   ├── sw.js                                   <-- PWA Service Worker
│   └── images/
│       └── logo-192.png                        <-- PWA App Icon
├── resources/
│   ├── css/
│   │   └── app.css                             <-- Tailwind CSS v4 import
│   └── views/
│       ├── landing.blade.php                   <-- Landing Page Penemu & Mahasiswa
│       ├── report/
│       │   ├── camera.blade.php                <-- View akses kamera HP instan
│       │   └── form.blade.php                  <-- Form 10 detik
│       ├── student/
│       │   ├── login.blade.php                 <-- Login Mahasiswa email kampus
│       │   └── feed.blade.php                  <-- Feed Locket scroll vertikal
│       └── layouts/
├── routes/
│   └── web.php                                 <-- Handler seluruh rute web
└── package.json                                <-- Konfigurasi Tailwind & Vite PWA
`;

export const AUTH_FLOWS = `
ALUR AUTENTIKASI MAHASISWA & ADMIN (SATPAM)

1. Alur Mahasiswa (Sisi Pencari):
   ┌──────────────────────┐
   │ Buka Login Page      │
   └──────────┬───────────┘
              │ Input Email Kampus (contoh: budi@student.unisba.ac.id) & Password
              ▼
   ┌──────────────────────┐
   │ Validasi Format      │ ──[ TIDAK VALID (.com / .net) ]──> Kembali ke Login dengan error
   └──────────┬───────────┘                                     "Wajib gunakan email kampus!"
              │ VALID (.ac.id / .edu)
              ▼
   ┌──────────────────────┐
   │ Filter SQL Guard     │ ──[ Autentikasi Laravel Session Cookie ]
   └──────────┬───────────┘
              │ Berhasil
              ▼
    Masuk ke Feed Locket-Style (Daftar barang berstatus "tersedia")

2. Alur Satpam / Admin (Filament Panel):
   ┌──────────────────────┐
   │ Buka /admin/login    │
   └──────────┬───────────┘
              │ Input Username & Password Admin Satpam
              ▼
   ┌──────────────────────┐
   │ Filament Auth Guard  │ ──[ Gagal ]──> Pesan Error "Kredensial salah"
   └──────────┬───────────┘
              │ Sukses (Role: Admin / Security)
              ▼
    Masuk ke Dashboard Filament Admin Panel
    (Mengelola barang, mengedit rincian barang, dan merubah status tersedia/diambil)
`;

export const DEPLOYMENT_STEPS = [
  {
    step: "1. Kloning dan Instalasi Awal",
    desc: "Kloning repositori Laravel 12 baru dan jalankan instalasi dependensi PHP menggunakan composer.",
    commands: [
      "composer create-project laravel/laravel:^12.0 lost-and-found-kampus",
      "cd lost-and-found-kampus",
      "composer require filament/filament:^3.2 -W"
    ]
  },
  {
    step: "2. Konfigurasi Database & Env",
    desc: "Salin .env.example menjadi .env, konfigurasikan koneksi MySQL, serta berikan kredensial database sesuai rancangan ERD.",
    commands: [
      "cp .env.example .env",
      "php artisan key:generate",
      "DB_DATABASE=lost_found_kampus",
      "DB_USERNAME=root",
      "DB_PASSWORD=rahasia"
    ]
  },
  {
    step: "3. Implementasi Migrasi & Seeder",
    desc: "Buat file migrasi sesuai rancangan kita dan lakukan migrasi tabel ke MySQL. Jalankan seeder untuk mengisi data awal pos satpam.",
    commands: [
      "php artisan make:migration create_lost_and_found_tables",
      "// (Salinkan kode migrasi dari Spec Panel ke file yang terbentuk)",
      "php artisan migrate",
      "php artisan db:seed --class=DatabaseSeeder"
    ]
  },
  {
    step: "4. Setup Filament Panel & Akun Satpam",
    desc: "Buat akun admin satpam baru menggunakan Artisan Command Filament untuk login di panel administrator.",
    commands: [
      "php artisan filament:install --panels",
      "php artisan make:filament-user",
      "// Masukkan: Name: Satpam Parkiran, Email: satpam@kampus.ac.id, Password: satpampassing"
    ]
  },
  {
    step: "5. Setup Progressive Web App (PWA)",
    desc: "Konfigurasikan manifest.json dan service worker sw.js pada folder public agar aplikasi dapat diinstal di homescreen mobile.",
    commands: [
      "npm install --save-dev @vite-pwa/laravel",
      "// Sunting vite.config.js untuk mendaftarkan service worker",
      "npm run build"
    ]
  },
  {
    step: "6. Deployment ke Server Produksi",
    desc: "Migrasikan aset Laravel, hubungkan folder storage, jalankan konfigurasi optimasi Laravel agar aplikasi berjalan sangat cepat.",
    commands: [
      "php artisan storage:link",
      "php artisan config:cache",
      "php artisan route:cache",
      "php artisan view:cache"
    ]
  }
];
