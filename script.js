// Data default jika localStorage kosong
const defaultLinks = [
  {
    id: 1,
    name: "Google",
    description:
      "Mesin pencari terbesar di dunia untuk menemukan informasi apa saja.",
    url: "https://www.google.com",
    category: "search",
  },
  {
    id: 2,
    name: "YouTube",
    description:
      "Platform video terbesar untuk menonton dan berbagi konten video.",
    url: "https://www.youtube.com",
    category: "entertainment",
  },
  {
    id: 3,
    name: "GitHub",
    description:
      "Platform untuk hosting kode sumber dan kolaborasi pengembangan software.",
    url: "https://github.com",
    category: "education",
  },
];

// DOM elements
const addForm = document.getElementById("addForm");
const editForm = document.getElementById("editForm");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const linksContainer = document.getElementById("linksContainer");
const darkModeToggle = document.getElementById("darkModeToggle");
const editModal = document.getElementById("editModal");
const closeModal = document.querySelector(".close");

// State
let links = [];
let currentFilter = "all";
let currentSearch = "";
let nextId = 1;

// Load data dari localStorage
function loadLinks() {
  const stored = localStorage.getItem("linkhub-links");
  if (stored) {
    links = JSON.parse(stored);
    nextId = Math.max(...links.map((link) => link.id), 0) + 1;
  } else {
    links = [...defaultLinks];
    nextId = 4;
    saveLinks();
  }
}

// Simpan data ke localStorage
function saveLinks() {
  localStorage.setItem("linkhub-links", JSON.stringify(links));
}

// Validasi URL
function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// Render cards
function renderCards(linksToRender = links) {
  linksContainer.innerHTML = "";

  linksToRender.forEach((link, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${index * 0.1}s`;

    card.innerHTML = `
            <div class="card-category">${link.category}</div>
            <h3>${link.name}</h3>
            <p>${link.description}</p>
            <div class="card-actions">
                <button class="btn-secondary edit-btn" data-id="${link.id}">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger delete-btn" data-id="${link.id}">
                    <i class="fas fa-trash"></i> Hapus
                </button>
            </div>
            <a href="${link.url}" target="_blank" class="card-btn">
                Kunjungi <i class="fas fa-external-link-alt"></i>
            </a>
        `;

    linksContainer.appendChild(card);
  });
}

// Filter links
function filterLinks() {
  let filteredLinks = links;

  // Filter berdasarkan kategori
  if (currentFilter !== "all") {
    filteredLinks = filteredLinks.filter(
      (link) => link.category === currentFilter,
    );
  }

  // Filter berdasarkan search
  if (currentSearch.trim() !== "") {
    const searchTerm = currentSearch.toLowerCase();
    filteredLinks = filteredLinks.filter(
      (link) =>
        link.name.toLowerCase().includes(searchTerm) ||
        link.description.toLowerCase().includes(searchTerm),
    );
  }

  renderCards(filteredLinks);
}

// Tambah website baru
function addLink(name, url, description, category) {
  const newLink = {
    id: nextId++,
    name: name.trim(),
    url: url.trim(),
    description: description.trim(),
    category,
  };

  links.push(newLink);
  saveLinks();
  filterLinks();
  addForm.reset();
}

// Edit website
function editLink(id, name, url, description, category) {
  const linkIndex = links.findIndex((link) => link.id === id);
  if (linkIndex !== -1) {
    links[linkIndex] = {
      ...links[linkIndex],
      name: name.trim(),
      url: url.trim(),
      description: description.trim(),
      category,
    };
    saveLinks();
    filterLinks();
  }
}

// Hapus website
function deleteLink(id) {
  if (confirm("Apakah Anda yakin ingin menghapus website ini?")) {
    links = links.filter((link) => link.id !== id);
    saveLinks();
    filterLinks();
  }
}

// Buka modal edit
function openEditModal(link) {
  document.getElementById("editId").value = link.id;
  document.getElementById("editName").value = link.name;
  document.getElementById("editUrl").value = link.url;
  document.getElementById("editDescription").value = link.description;
  document.getElementById("editCategory").value = link.category;
  editModal.style.display = "block";
}

// Tutup modal
function closeEditModal() {
  editModal.style.display = "none";
  editForm.reset();
}

// Event listeners
addForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("siteName").value;
  const url = document.getElementById("siteUrl").value;
  const description = document.getElementById("siteDescription").value;
  const category = document.getElementById("siteCategory").value;

  // Validasi
  if (!name.trim() || !url.trim() || !description.trim()) {
    alert("Semua field harus diisi!");
    return;
  }

  if (!isValidUrl(url)) {
    alert("URL tidak valid! Pastikan dimulai dengan http:// atau https://");
    return;
  }

  addLink(name, url, description, category);
});

editForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = parseInt(document.getElementById("editId").value);
  const name = document.getElementById("editName").value;
  const url = document.getElementById("editUrl").value;
  const description = document.getElementById("editDescription").value;
  const category = document.getElementById("editCategory").value;

  // Validasi
  if (!name.trim() || !url.trim() || !description.trim()) {
    alert("Semua field harus diisi!");
    return;
  }

  if (!isValidUrl(url)) {
    alert("URL tidak valid! Pastikan dimulai dengan http:// atau https://");
    return;
  }

  editLink(id, name, url, description, category);
  closeEditModal();
});

searchInput.addEventListener("input", (e) => {
  currentSearch = e.target.value;
  filterLinks();
});

categoryFilter.addEventListener("change", (e) => {
  currentFilter = e.target.value;
  filterLinks();
});

// Event delegation untuk tombol edit dan delete
linksContainer.addEventListener("click", (e) => {
  if (
    e.target.classList.contains("edit-btn") ||
    e.target.closest(".edit-btn")
  ) {
    const id = parseInt(e.target.closest(".edit-btn").dataset.id);
    const link = links.find((l) => l.id === id);
    if (link) openEditModal(link);
  }

  if (
    e.target.classList.contains("delete-btn") ||
    e.target.closest(".delete-btn")
  ) {
    const id = parseInt(e.target.closest(".delete-btn").dataset.id);
    deleteLink(id);
  }
});

// Dark mode toggle
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const icon = darkModeToggle.querySelector("i");

  if (document.body.classList.contains("dark-mode")) {
    icon.className = "fas fa-sun";
    localStorage.setItem("darkMode", "enabled");
  } else {
    icon.className = "fas fa-moon";
    localStorage.setItem("darkMode", "disabled");
  }
});

// Load dark mode preference
if (localStorage.getItem("darkMode") === "enabled") {
  document.body.classList.add("dark-mode");
  darkModeToggle.querySelector("i").className = "fas fa-sun";
}

// Modal events
closeModal.addEventListener("click", closeEditModal);
window.addEventListener("click", (e) => {
  if (e.target === editModal) {
    closeEditModal();
  }
});

// Intersection Observer untuk animasi scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("fade-in");
    }
  });
}, observerOptions);

// Fungsi untuk observe cards
function observeCards() {
  const cards = document.querySelectorAll(".card");
  cards.forEach((card) => observer.observe(card));
}

// Initial load
loadLinks();
renderCards();

// Observe cards setelah render
setTimeout(observeCards, 100);

// Re-observe setelah filter
const originalFilterLinks = filterLinks;
filterLinks = function () {
  originalFilterLinks();
  setTimeout(observeCards, 100);
};
