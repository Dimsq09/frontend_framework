document.addEventListener('DOMContentLoaded', () => {

  const apiWarga = 'http://127.0.0.1:8000/api/warga/';
  const container = document.getElementById('warga-list-container');
  const token = localStorage.getItem('authToken');

  if (!token) {
    alert('Token tidak ditemukan, silakan login');
    return;
  }

  const wargaModal = new bootstrap.Modal(
    document.getElementById('wargaModal')
  );
  const deleteModal = new bootstrap.Modal(
    document.getElementById('deleteModal')
  );

  const wargaId = document.getElementById('warga-id');
  const wargaNama = document.getElementById('warga-nama');
  const wargaNik = document.getElementById('warga-nik');
  const wargaAlamat = document.getElementById('warga-alamat');

  const saveBtn = document.getElementById('warga-save-btn');
  const addBtn = document.getElementById('add-warga-btn');
  const deleteBtn = document.getElementById('confirm-delete-btn');

  function renderCard(w, idx) {
    const card = document.createElement('div');
    card.className = 'card mb-3 shadow-sm';
    card.dataset.id = w.id;
    card.dataset.index = idx;

    card.innerHTML = `
      <div class="card-body">
        <h5>${w.nama_lengkap}</h5>
        <small>NIK: ${w.nik || '-'}</small><br>
        <small>Alamat: ${w.alamat || '-'}</small>
        <div class="mt-3 d-flex gap-2">
          <button class="btn btn-sm btn-outline-primary btn-edit">
            Edit
          </button>
          <button class="btn btn-sm btn-outline-danger btn-delete">
            Hapus
          </button>
        </div>
      </div>
    `;

    return card;
  }

  async function loadWarga() {
    container.innerHTML = `
      <div class="text-center my-5">
        <div class="spinner-border"></div>
      </div>
    `;

    const res = await fetch(apiWarga, {
      headers: {
        Authorization: 'Token ' + token
      }
    });

    const raw = await res.json();
    const data = Array.isArray(raw) ? raw : raw.results || [];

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
  }

  function attachHandlers(list) {

    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.onclick = e => {
        const card = e.target.closest('.card');
        const data = list[card.dataset.index];

        wargaId.value = data.id;
        wargaNama.value = data.nama_lengkap;
        wargaNik.value = data.nik || '';
        wargaAlamat.value = data.alamat || '';

        wargaModal.show();
      };
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.onclick = e => {
        deleteBtn.dataset.id =
          e.target.closest('.card').dataset.id;
        deleteModal.show();
      };
    });
  }

  saveBtn.onclick = async () => {
    if (!wargaNama.value.trim()) {
      alert('Nama wajib diisi');
      return;
    }

    await fetch(apiWarga, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Token ' + token
      },
      body: JSON.stringify({
        nama_lengkap: wargaNama.value,
        nik: wargaNik.value,
        alamat: wargaAlamat.value
      })
    });

    wargaModal.hide();
    loadWarga();
  };

  deleteBtn.onclick = async e => {
    await fetch(apiWarga + e.target.dataset.id + '/', {
      method: 'DELETE',
      headers: {
        Authorization: 'Token ' + token
      }
    });

    deleteModal.hide();
    loadWarga();
  };

  addBtn.onclick = () => {
    wargaId.value = '';
    wargaNama.value = '';
    wargaNik.value = '';
    wargaAlamat.value = '';
    wargaModal.show();
  };

  loadWarga();

});
