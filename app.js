document.addEventListener('DOMContentLoaded', () => {

    // ================= CONFIG =================
    const apiWarga = 'http://127.0.0.1:8000/api/warga/';
    const apiPengaduan = 'http://127.0.0.1:8000/api/pengaduan/';
    const container = document.getElementById('warga-list-container');

    const token = localStorage.getItem('authToken');
    if (!token) {
        alert('Token tidak ditemukan, silakan login');
        return;
    }

    // ================= DOM ELEMENTS =================
    const wargaIdInput = document.getElementById('warga-id');
    const wargaNamaInput = document.getElementById('warga-nama');
    const wargaNikInput = document.getElementById('warga-nik');
    const wargaAlamatInput = document.getElementById('warga-alamat');

    const wargaSaveBtn = document.getElementById('warga-save-btn');
    const addWargaBtn = document.getElementById('add-warga-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

    const pengaduanWargaId = document.getElementById('pengaduan-warga-id');
    const pengaduanJudul = document.getElementById('pengaduan-judul');
    const pengaduanDeskripsi = document.getElementById('pengaduan-deskripsi');
    const pengaduanSaveBtn = document.getElementById('pengaduan-save-btn');

    // ================= MODALS =================
    const wargaModal = new bootstrap.Modal(document.getElementById('wargaModal'));
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    const pengaduanModal = new bootstrap.Modal(document.getElementById('pengaduanModal'));

    // ================= RENDER CARD =================
    function renderCard(w, idx) {
        const card = document.createElement('div');
        card.className = 'card mb-3 shadow-sm';
        card.dataset.id = w.id;
        card.dataset.index = idx;

        card.innerHTML = `
            <div class="card-body">
                <h5 class="card-title">${w.nama_lengkap}</h5>
                <p class="mb-1"><small>NIK: ${w.nik || '-'}</small></p>
                <p><small>Alamat: ${w.alamat || '-'}</small></p>

                <div class="d-flex gap-2 flex-wrap">
                    <button class="btn btn-sm btn-outline-primary btn-edit">Edit</button>
                    <button class="btn btn-sm btn-outline-danger btn-delete">Hapus</button>
                    <button class="btn btn-sm btn-outline-warning btn-pengaduan">Pengaduan</button>
                </div>
            </div>
        `;
        return card;
    }

    // ================= LOAD WARGA =================
    async function loadWarga() {
        container.innerHTML = `
            <div class="text-center my-5">
                <div class="spinner-border"></div>
            </div>
        `;

        try {
            const res = await fetch(apiWarga, {
                headers: { 'Authorization': 'Token ' + token }
            });

            const raw = await res.json();

            // 🔑 FIX PENTING (DRF pagination)
            const data = Array.isArray(raw)
                ? raw
                : (raw.results ? raw.results : []);

            if (data.length === 0) {
                container.innerHTML = `
                    <div class="alert alert-info">
                        Belum ada data warga
                    </div>
                `;
                return;
            }

            container.innerHTML = '';
            const row = document.createElement('div');
            row.className = 'row';

            data.forEach((w, i) => {
                const col = document.createElement('div');
                col.className = 'col-md-6';
                col.appendChild(renderCard(w, i));
                row.appendChild(col);
            });

            container.appendChild(row);
            attachHandlers(data);

        } catch (err) {
            console.error(err);
            container.innerHTML = `
                <div class="alert alert-danger">
                    Gagal memuat data warga
                </div>
            `;
        }
    }

    // ================= BUTTON HANDLERS =================
    function attachHandlers(list) {

        // EDIT
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.onclick = e => {
                const card = e.target.closest('.card');
                const data = list[card.dataset.index];

                wargaIdInput.value = data.id;
                wargaNamaInput.value = data.nama_lengkap;
                wargaNikInput.value = data.nik || '';
                wargaAlamatInput.value = data.alamat || '';

                wargaModal.show();
            };
        });

        // DELETE
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.onclick = e => {
                confirmDeleteBtn.dataset.id =
                    e.target.closest('.card').dataset.id;
                deleteModal.show();
            };
        });

        // PENGADUAN
        document.querySelectorAll('.btn-pengaduan').forEach(btn => {
            btn.onclick = e => {
                pengaduanWargaId.value =
                    e.target.closest('.card').dataset.id;
                pengaduanJudul.value = '';
                pengaduanDeskripsi.value = '';
                pengaduanModal.show();
            };
        });
    }

    // ================= SAVE WARGA =================
    wargaSaveBtn.onclick = async () => {
        const payload = {
            nama_lengkap: wargaNamaInput.value.trim(),
            nik: wargaNikInput.value.trim(),
            alamat: wargaAlamatInput.value.trim()
        };

        if (!payload.nama_lengkap) {
            alert('Nama wajib diisi');
            return;
        }

        await fetch(apiWarga, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Token ' + token
            },
            body: JSON.stringify(payload)
        });

        wargaModal.hide();
        loadWarga();
    };

    // ================= DELETE WARGA =================
    confirmDeleteBtn.onclick = async e => {
        const id = e.target.dataset.id;
        if (!id) return;

        await fetch(apiWarga + id + '/', {
            method: 'DELETE',
            headers: { 'Authorization': 'Token ' + token }
        });

        deleteModal.hide();
        loadWarga();
    };

    // ================= SAVE PENGADUAN =================
    pengaduanSaveBtn.onclick = async () => {
        const payload = {
            pelapor: pengaduanWargaId.value,
            judul: pengaduanJudul.value.trim(),
            deskripsi: pengaduanDeskripsi.value.trim()
        };

        if (!payload.judul || !payload.deskripsi) {
            alert('Judul dan deskripsi wajib diisi');
            return;
        }

        await fetch(apiPengaduan, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Token ' + token
            },
            body: JSON.stringify(payload)
        });

        alert('Pengaduan berhasil dikirim');
        pengaduanModal.hide();
    };

    // ================= ADD BUTTON =================
    addWargaBtn.onclick = () => {
        wargaIdInput.value = '';
        wargaNamaInput.value = '';
        wargaNikInput.value = '';
        wargaAlamatInput.value = '';
        wargaModal.show();
    };

    // ================= INIT =================
    loadWarga();
});
