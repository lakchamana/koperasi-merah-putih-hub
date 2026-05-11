// Simple localStorage data layer for KOPERASI MERAH PUTIH
export type Role = "admin" | "kasir" | "anggota";

export interface User {
  username: string;
  password: string;
  role: Role;
  name: string;
  anggotaId?: string;
}

export interface Anggota {
  id: string;
  nik: string;
  nama: string;
  alamat: string;
  hp: string;
  status: "Aktif" | "Tidak Aktif" | "Keluar";
  joined: string;
}

export interface Produk {
  id: string;
  kode: string;
  nama: string;
  kategori: string;
  hargaBeli: number;
  hargaJual: number;
  stok: number;
  stokMin: number;
}

export interface TrxItem {
  produkId: string;
  nama: string;
  qty: number;
  harga: number;
  diskon?: number;
}

export interface Transaksi {
  id: string;
  tanggal: string;
  items: TrxItem[];
  total: number;
  bayar: number;
  metode: "Tunai" | "Transfer" | "Debit" | "Kredit Anggota";
  kasir: string;
  diskon?: number;
}

export interface Simpanan {
  id: string;
  anggotaId: string;
  jenis: "Pokok" | "Wajib" | "Sukarela" | "Berjangka";
  jumlah: number;
  tipe: "Setor" | "Tarik";
  tanggal: string;
}

export interface Pinjaman {
  id: string;
  anggotaId: string;
  jumlah: number;
  tenor: number;
  bunga: number;
  jenisBunga: "flat" | "efektif";
  tujuan: string;
  status: "Diajukan" | "Disetujui" | "Ditolak" | "Cair" | "Lunas";
  tanggal: string;
  angsuran: { ke: number; tanggal: string; pokok: number; bunga: number; bayar: boolean }[];
}

export interface UMKM {
  id: string;
  nama: string;
  pemilik: string;
  kategori: string;
  deskripsi: string;
  kontak: string;
  lokasi: string;
  status: "Pending" | "Aktif";
  badge?: string;
  rating: number;
  produk: { nama: string; harga: number; deskripsi: string }[];
}

export interface Berita {
  id: string;
  judul: string;
  ringkasan: string;
  isi: string;
  kategori: "Pengumuman" | "Berita" | "Sosial" | "Pembangunan";
  tanggal: string;
  penulis: string;
  gambar?: string;
}

export interface Program {
  id: string;
  nama: string;
  deskripsi: string;
  status: "Berjalan" | "Akan Datang" | "Selesai";
  periode: string;
  penanggungJawab: string;
  icon: string;
}

export interface Kegiatan {
  id: string;
  judul: string;
  deskripsi: string;
  tanggal: string;
  waktu: string;
  lokasi: string;
  kategori: "Gotong Royong" | "Posyandu" | "Rapat" | "Pelatihan" | "Perayaan" | "Olahraga";
}

const KEY = "kmp_data_v1";

interface DB {
  users: User[];
  anggota: Anggota[];
  produk: Produk[];
  transaksi: Transaksi[];
  simpanan: Simpanan[];
  pinjaman: Pinjaman[];
  umkm: UMKM[];
  berita: Berita[];
  program: Program[];
  kegiatan: Kegiatan[];
  config: { bungaSimpanan: number; dendaPersen: number };
}

const seed = (): DB => ({
  users: [
    { username: "admin", password: "admin", role: "admin", name: "Administrator" },
    { username: "kasir", password: "kasir", role: "kasir", name: "Budi Kasir" },
    { username: "anggota", password: "anggota", role: "anggota", name: "Siti Anggota", anggotaId: "KMP-2025-0001" },
  ],
  anggota: [
    { id: "KMP-2025-0001", nik: "3201010101010001", nama: "Siti Rahmawati", alamat: "Jl. Merdeka 1, Bekasi", hp: "081234567890", status: "Aktif", joined: "2025-01-15" },
    { id: "KMP-2025-0002", nik: "3201010101010002", nama: "Ahmad Hidayat", alamat: "Jl. Sudirman 22, Bekasi", hp: "081234567891", status: "Aktif", joined: "2025-02-10" },
    { id: "KMP-2025-0003", nik: "3201010101010003", nama: "Dewi Lestari", alamat: "Jl. Pahlawan 7, Bekasi", hp: "081234567892", status: "Aktif", joined: "2025-03-05" },
  ],
  produk: [
    { id: "P001", kode: "BRS001", nama: "Beras Premium 5kg", kategori: "Sembako", hargaBeli: 60000, hargaJual: 72000, stok: 30, stokMin: 5 },
    { id: "P002", kode: "MNY001", nama: "Minyak Goreng 2L", kategori: "Sembako", hargaBeli: 28000, hargaJual: 34000, stok: 25, stokMin: 5 },
    { id: "P003", kode: "GLA001", nama: "Gula Pasir 1kg", kategori: "Sembako", hargaBeli: 14000, hargaJual: 17000, stok: 40, stokMin: 10 },
    { id: "P004", kode: "ATK001", nama: "Pulpen Standard", kategori: "ATK", hargaBeli: 2000, hargaJual: 3500, stok: 100, stokMin: 20 },
    { id: "P005", kode: "ATK002", nama: "Buku Tulis 38lbr", kategori: "ATK", hargaBeli: 3500, hargaJual: 5000, stok: 50, stokMin: 10 },
  ],
  transaksi: [],
  simpanan: [
    { id: "S001", anggotaId: "KMP-2025-0001", jenis: "Pokok", jumlah: 100000, tipe: "Setor", tanggal: "2025-01-15" },
    { id: "S002", anggotaId: "KMP-2025-0001", jenis: "Wajib", jumlah: 50000, tipe: "Setor", tanggal: "2025-02-01" },
    { id: "S003", anggotaId: "KMP-2025-0002", jenis: "Pokok", jumlah: 100000, tipe: "Setor", tanggal: "2025-02-10" },
    { id: "S004", anggotaId: "KMP-2025-0001", jenis: "Sukarela", jumlah: 250000, tipe: "Setor", tanggal: "2025-03-20" },
  ],
  pinjaman: [],
  umkm: [
    { id: "U001", nama: "Warung Sari Rasa", pemilik: "Ibu Tini", kategori: "Kuliner", deskripsi: "Aneka masakan rumahan dan catering harian.", kontak: "081234500001", lokasi: "Bekasi Selatan", status: "Aktif", badge: "UMKM Unggulan", rating: 4.8, produk: [{ nama: "Nasi Box", harga: 25000, deskripsi: "Paket nasi lengkap" }] },
    { id: "U002", nama: "Batik Nusantara", pemilik: "Pak Joko", kategori: "Fashion", deskripsi: "Batik tulis dan cap khas pesisir.", kontak: "081234500002", lokasi: "Bekasi Timur", status: "Aktif", badge: "Mitra Koperasi", rating: 4.6, produk: [{ nama: "Kemeja Batik Pria", harga: 185000, deskripsi: "Bahan katun premium" }] },
    { id: "U003", nama: "Kerajinan Bambu Jaya", pemilik: "Pak Slamet", kategori: "Kerajinan", deskripsi: "Produk anyaman bambu ramah lingkungan.", kontak: "081234500003", lokasi: "Bekasi Utara", status: "Aktif", badge: "Terpercaya", rating: 4.5, produk: [] },
  ],
  config: { bungaSimpanan: 4, dendaPersen: 1 },
});

export function loadDB(): DB {
  if (typeof localStorage === "undefined") return seed();
  const raw = localStorage.getItem(KEY);
  if (!raw) {
    const s = seed();
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return seed();
  }
}

export function saveDB(db: DB) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

export function updateDB(fn: (db: DB) => void): DB {
  const db = loadDB();
  fn(db);
  saveDB(db);
  return db;
}

export function resetDB() {
  localStorage.removeItem(KEY);
  return loadDB();
}

export const fmtRp = (n: number) =>
  "Rp " + (n || 0).toLocaleString("id-ID");

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const uid = (prefix = "") =>
  prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function nextAnggotaId(db: DB) {
  const year = new Date().getFullYear();
  const count = db.anggota.filter((a) => a.id.includes(`KMP-${year}-`)).length + 1;
  return `KMP-${year}-${String(count).padStart(4, "0")}`;
}
