document.addEventListener('DOMContentLoaded', () => {

  const apiWarga = 'http://127.0.0.1:8000/api/warga/';
  const apiPengaduan = 'http://127.0.0.1:8000/api/pengaduan/';

  const token = localStorage.getItem('authToken');
  if (!token) {
    alert('Token tidak ditemukan, silakan login');
    return;
  }

  const wargaSelect = document.getElementById('wargaSelect');
  const judulInput = document.getElementById('judul');
  const deskripsiInput = document.getElementById('deskripsi');
  const kirimBtn = document.getElementById('kirimPengaduan');
  const container = document.getElementById('pengaduan-container');

  // ================= LOAD WARGA =================
  async function loadWarga() {
    const res = await fetch(apiWarga, {
      headers: {
        Authorization: 'Token ' + token
      }
    });

    const raw = await res.json();
    const data = Array.isArray(raw) ? raw : raw.results || [];

    wargaSelect.innerHTML = '';

    data.forEach(w => {
      const opt = document.createElement('option');
      opt.value = w.id;
      opt.textContent = w.nama_lengkap;
      wargaSelect.appendChild(opt);
    });
  }

  // ================= LOAD PENGADUAN =================
  async function loadPengaduan() {
    container.innerHTML = `
      <div class="text-center my-5">
        <div class="spinner-border"></div>
      </div>
    `;

    const res = await fetch(apiPengaduan, {
      headers: {
        Authorization: 'Token ' + token
      }
    });

    const raw = await res.json();
    const data = Array.isArray(raw) ? raw : raw.results || [];

    if (data.length === 0) {
      container.innerHTML = `
        <div class="alert alert-info">
          Belum ada pengaduan
        </div>
      `;
      return;
    }

    container.innerHTML = '';

    data.forEach(p => {
      const card = document.createElement('div');
      card.className = 'card mb-3 shadow-sm';

      card.innerHTML = `
        <div class="card-body">
          <h5 class="card-title">${p.judul}</h5>
          <h6 class="card-subtitle mb-2 text-muted">
            Pelapor: ${p.pelapor_nama || p.pelapor}
          </h6>
          <p class="card-text">${p.deskripsi}</p>
        </div>
      `;

      container.appendChild(card);
    });
  }

  // ================= SUBMIT PENGADUAN =================
  kirimBtn.onclick = async () => {

    if (!judulInput.value.trim() || !deskripsiInput.value.trim()) {
      alert('Judul dan deskripsi wajib diisi');
      return;
    }

    await fetch(apiPengaduan, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Token ' + token
      },
      body: JSON.stringify({
        pelapor: wargaSelect.value,
        judul: judulInput.value,
        deskripsi: deskripsiInput.value
      })
    });

    alert('Pengaduan berhasil dikirim');

    judulInput.value = '';
    deskripsiInput.value = '';

    loadPengaduan();
  };

  // ================= INIT =================
  loadWarga();
  loadPengaduan();

});
