// Data Awal (Simulasi Database)
let stockData = [
    { id: 101, nama: "Laptop Gaming AORUS", stok: 12, hargaBeli: 15000000 },
    { id: 102, nama: "Mouse Wireless Logitech", stok: 250, hargaBeli: 150000 },
    { id: 103, nama: "Keyboard Mechanical", stok: 45, hargaBeli: 750000 },
    { id: 104, nama: "Monitor Ultra-Wide", stok: 5, hargaBeli: 4200000 },
    { id: 105, nama: "SSD M.2 1TB", stok: 80, hargaBeli: 1200000 },
    { id: 106, nama: "Webcam Full HD", stok: 150, hargaBeli: 350000 },
];

// Inisiasi Elemen DOM
const tabelBodyDashboard = document.querySelector('#tabel-barang tbody');
const tabelBodyAll = document.querySelector('#tabel-barang-all tbody'); 
const totalStokElement = document.getElementById('total-stok');
const btnDownload = document.getElementById('btn-download');
const navItems = document.querySelectorAll('.nav-item');
const contentSections = document.querySelectorAll('.content-section');
const modal = document.getElementById('modal-tambah');
const btnTambah = document.getElementById('btn-tambah');
const spanClose = document.getElementsByClassName('close-button')[0];
const formTambah = document.getElementById('form-tambah-barang');
const btnHapusSemua = document.getElementById('btn-hapus-semua');

// --- FUNGSI UTAMA ---

function createTableRow(item, parentBody) {
    const row = parentBody.insertRow();
    row.insertCell().textContent = item.id;
    row.insertCell().textContent = item.nama;
    row.insertCell().textContent = item.stok;
    row.insertCell().textContent = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.hargaBeli);
    
    const aksiCell = row.insertCell();
    aksiCell.innerHTML = `
        <button class="aksi-btn edit" data-id="${item.id}">✏️ Edit</button>
        <button class="aksi-btn delete" data-id="${item.id}">🗑️ Hapus</button>
    `;
}

function renderTable() {
    let totalStok = 0;

    // Render Dashboard (5 data teratas)
    tabelBodyDashboard.innerHTML = '';
    stockData.slice(0, 5).forEach(item => {
        createTableRow(item, tabelBodyDashboard);
    });

    // Render Daftar Barang (Semua data) dan Hitung Total Stok
    tabelBodyAll.innerHTML = '';
    stockData.forEach(item => {
        totalStok += item.stok; 
        createTableRow(item, tabelBodyAll);
    });

    // Update Statistik
    totalStokElement.textContent = totalStok.toLocaleString('id-ID');
    document.getElementById('hampir-habis').textContent = stockData.filter(i => i.stok < 10).length;
    document.getElementById('stok-aman').textContent = ((stockData.filter(i => i.stok >= 10).length / stockData.length) * 100).toFixed(0) + '%';
}

function changePage(pageId) {
    contentSections.forEach(section => section.classList.remove('active'));
    const targetSection = document.getElementById(pageId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

function setActiveNavItem(clickedElement) {
    navItems.forEach(item => item.classList.remove('active'));
    clickedElement.classList.add('active');
}

// --- LOGIKA UTAMA (DOM LOADED) ---

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Navigasi Sidebar
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const text = e.currentTarget.textContent.trim().toLowerCase();
            let targetId = 'dashboard'; 
            
            if (text.includes('dashboard')) targetId = 'dashboard';
            // 💡 PERUBAHAN: Hapus kondisi untuk "laporan"
            else if (text.includes('daftar barang')) targetId = 'daftar-barang-page'; 

            changePage(targetId);
            setActiveNavItem(e.currentTarget);
            if (targetId === 'dashboard' || targetId === 'daftar-barang-page') renderTable(); 
        });
    });

    // 2. Tambah Barang (Modal & Form)
    btnTambah.addEventListener('click', () => {
        modal.style.display = "block";
    });

    spanClose.onclick = function() {
        modal.style.display = "none";
        formTambah.reset(); 
    }
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = "none";
            formTambah.reset(); 
        }
    }
    
    // Proses Submit (CREATE)
    formTambah.addEventListener('submit', (e) => {
        e.preventDefault(); 
        
        const nama = document.getElementById('input-nama').value;
        const stok = parseInt(document.getElementById('input-stok').value);
        const hargaBeli = parseInt(document.getElementById('input-harga').value);
        
        if (!nama || isNaN(stok) || isNaN(hargaBeli) || stok <= 0) {
            alert("Mohon isi semua data dengan benar!");
            return;
        }

        const newId = stockData.length > 0 ? Math.max(...stockData.map(d => d.id)) + 1 : 101;
        stockData.push({ id: newId, nama, stok, hargaBeli });
        
        renderTable();
        alert(`Barang '${nama}' berhasil ditambahkan (ID: ${newId}).`);

        modal.style.display = "none";
        formTambah.reset();
    });

    // 3. Hapus & Edit Barang (DELETE & UPDATE) - Menggunakan Event Delegation
    document.querySelector('.main-content').addEventListener('click', (e) => {
        const target = e.target;
        
        // Logika HAPUS (DELETE) SATU ITEM
        if (target.classList.contains('delete')) {
            const id = parseInt(target.dataset.id);
            if (confirm(`Yakin ingin menghapus barang ID: ${id}?`)) {
                stockData = stockData.filter(item => item.id !== id);
                renderTable(); 
                alert('Barang berhasil dihapus!');
            }
        }
        
        // Logika EDIT (UPDATE)
        if (target.classList.contains('edit')) {
             const idToEdit = parseInt(target.dataset.id);
             const itemToEdit = stockData.find(item => item.id === idToEdit);

             if(itemToEdit) {
                 const newStok = prompt(`Edit Stok untuk ${itemToEdit.nama}. Stok saat ini: ${itemToEdit.stok}`, itemToEdit.stok);
                 if (newStok !== null) {
                     const parsedStok = parseInt(newStok);
                     if (!isNaN(parsedStok) && parsedStok >= 0) {
                         itemToEdit.stok = parsedStok;
                         renderTable();
                         alert(`Stok untuk ${itemToEdit.nama} berhasil diperbarui menjadi ${parsedStok}.`);
                     } else {
                         alert("Input stok tidak valid.");
                     }
                 }
             }
        }
    });

    // 4. Logika HAPUS SEMUA BARANG
    if (btnHapusSemua) {
        btnHapusSemua.addEventListener('click', () => {
            if (stockData.length === 0) {
                alert("Stok sudah kosong, tidak ada yang perlu dihapus.");
                return;
            }

            if (confirm("PERINGATAN KERAS: Anda yakin ingin menghapus SEMUA data stok? Tindakan ini TIDAK dapat dibatalkan.")) {
                if (confirm("KONFIRMASI TERAKHIR: Tekan OK untuk menghapus seluruh data.")) {
                    stockData = []; // Kosongkan array
                    renderTable(); // Render ulang UI
                    alert("✅ Semua data stok berhasil DIHAPUS PERMANEN.");
                }
            }
        });
    }
    
    // 5. Download Data
    btnDownload.addEventListener('click', () => {
        if (stockData.length === 0) {
            alert("Tidak ada data untuk di-download.");
            return;
        }
        const header = Object.keys(stockData[0]).join(',');
        const rows = stockData.map(item => Object.values(item).join(','));
        const csvContent = [header, ...rows].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'data_stok_AEFE_' + new Date().toISOString().slice(0, 10) + '.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        alert('Data stok berhasil di-download sebagai CSV!');
    });

    // 6. Initial Render
    renderTable();
    document.getElementById('dashboard').classList.add('active'); 
});