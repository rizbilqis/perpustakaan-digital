/* ===== Data buku (disimpan langsung di sini, tanpa database) ===== */
const books = [
  { id: 1,  title: "Laut Bercerita",           author: "Leila S. Chudori",   category: "Fiksi",     color: "#2F5D62" },
  { id: 2,  title: "Bumi Manusia",             author: "Pramoedya A. Toer",  category: "Fiksi",     color: "#B8484B" },
  { id: 3,  title: "Laskar Pelangi",           author: "Andrea Hirata",      category: "Fiksi",     color: "#E8A33D", dark: true },
  { id: 4,  title: "Sapiens",                  author: "Yuval Noah Harari",  category: "Sejarah",   color: "#1B2340" },
  { id: 5,  title: "Sejarah Indonesia Modern", author: "M.C. Ricklefs",      category: "Sejarah",   color: "#7A9E7E", dark: true },
  { id: 6,  title: "Kosmos",                   author: "Carl Sagan",         category: "Sains",     color: "#5B7DB1" },
  { id: 7,  title: "Waktu dalam Sekejap",      author: "Stephen Hawking",    category: "Sains",     color: "#2F5D62" },
  { id: 8,  title: "Pengantar Biologi Dasar",  author: "Tim Penulis",        category: "Sains",     color: "#7A9E7E", dark: true },
  { id: 9,  title: "Dasar-Dasar HTML & CSS",   author: "Rina Wulandari",     category: "Teknologi", color: "#1B2340" },
  { id: 10, title: "JavaScript untuk Pemula",  author: "Dimas Prakoso",      category: "Teknologi", color: "#E8A33D", dark: true },
  { id: 11, title: "Logika Pemrograman",       author: "Budi Santoso",       category: "Teknologi", color: "#B8484B" },
  { id: 12, title: "Perahu Kertas",            author: "Dee Lestari",        category: "Fiksi",     color: "#5B7DB1" }
];

/* ===== Status aplikasi ===== */
const MAX_LOAN = 3;                 // batas pinjaman sekaligus
const loans = new Set();            // id buku yang sedang dipinjam
let activeCategory = "Semua";
let keyword = "";

/* ===== Ambil elemen dari HTML ===== */
const grid = document.getElementById("bookGrid");
const searchInput = document.getElementById("searchInput");
const filters = document.getElementById("filters");
const resultInfo = document.getElementById("resultInfo");
const emptyState = document.getElementById("emptyState");
const loanCount = document.getElementById("loanCount");
const toastEl = document.getElementById("toast");
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

/* ===== Notifikasi sederhana ===== */
let toastTimer;
function showToast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.toggle("error", isError);
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
}

/* ===== Tampilkan daftar buku sesuai pencarian & filter ===== */
function renderBooks() {
  const q = keyword.trim().toLowerCase();
  const result = books.filter(b => {
    const matchCategory = activeCategory === "Semua" || b.category === activeCategory;
    const matchText = b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    return matchCategory && matchText;
  });

  grid.innerHTML = result.map(b => {
    const borrowed = loans.has(b.id);
    return `
      <article class="book">
        <div class="cover" style="--c:${b.color};${b.dark ? "color:#1B2340" : ""}">${b.title}</div>
        <div class="book-body">
          <strong>${b.title}</strong>
          <small>${b.author}</small>
          <small>${b.category}</small>
          <button class="btn ${borrowed ? "btn-return" : "btn-loan"}" data-id="${b.id}">
            ${borrowed ? "Kembalikan" : "Pinjam"}
          </button>
        </div>
      </article>`;
  }).join("");

  resultInfo.textContent = `Menampilkan ${result.length} dari ${books.length} buku`;
  emptyState.hidden = result.length > 0;
}

/* ===== Pinjam / kembalikan buku (event delegation) ===== */
grid.addEventListener("click", e => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const book = books.find(b => b.id === id);

  if (loans.has(id)) {
    loans.delete(id);
    showToast(`"${book.title}" sudah dikembalikan.`);
  } else if (loans.size >= MAX_LOAN) {
    showToast(`Batas pinjaman ${MAX_LOAN} buku. Kembalikan satu buku dulu.`, true);
    return;
  } else {
    loans.add(id);
    showToast(`"${book.title}" berhasil dipinjam selama 14 hari.`);
  }
  loanCount.textContent = loans.size;
  renderBooks();
});

/* ===== Pencarian ===== */
searchInput.addEventListener("input", () => {
  keyword = searchInput.value;
  renderBooks();
});

/* ===== Filter kategori ===== */
filters.addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  filters.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  activeCategory = chip.dataset.category;
  renderBooks();
});

/* ===== Menu mobile ===== */
function setMenu(open) {
  navMenu.classList.toggle("open", open);
  menuToggle.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", open);
}
menuToggle.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));
navMenu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });

/* ===== Tandai menu aktif saat halaman di-scroll ===== */
const sections = document.querySelectorAll("main section[id]");
const menuLinks = navMenu.querySelectorAll("a:not(.badge-link)");
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      menuLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });
sections.forEach(s => observer.observe(s));

/* ===== Form saran buku + validasi ===== */
const form = document.getElementById("suggestForm");

function setError(fieldId, message) {
  const input = document.getElementById(fieldId);
  document.getElementById(fieldId + "Error").textContent = message;
  input.parentElement.classList.toggle("invalid", Boolean(message));
  return !message;
}

form.addEventListener("submit", e => {
  e.preventDefault(); // cegah halaman memuat ulang
  const nama = form.nama.value.trim();
  const email = form.email.value.trim();
  const pesan = form.pesan.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Jalankan semua pengecekan agar semua pesan error tampil sekaligus
  const okNama  = setError("nama",  nama.length < 3 ? "Nama minimal 3 karakter." : "");
  const okEmail = setError("email", !emailPattern.test(email) ? "Masukkan email yang valid, contoh: nama@email.com." : "");
  const okPesan = setError("pesan", pesan.length < 5 ? "Tulis judul buku minimal 5 karakter." : "");

  if (okNama && okEmail && okPesan) {
    showToast(`Terima kasih, ${nama}! Saran kamu sudah terkirim.`);
    form.reset();
  } else {
    showToast("Periksa kembali isian yang ditandai merah.", true);
  }
});

/* ===== Jalankan saat halaman pertama dibuka ===== */
renderBooks();
