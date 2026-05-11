export const fileToDataUrl = (file: File, maxBytes = 1_500_000): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("File harus berupa gambar"));
      return;
    }
    if (file.size > maxBytes) {
      reject(new Error(`Ukuran maksimal ${(maxBytes / 1_000_000).toFixed(1)} MB`));
      return;
    }
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Gagal membaca file"));
    r.readAsDataURL(file);
  });
