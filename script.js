const form = document.getElementById("occurrence-form");
const categoryInput = document.getElementById("category");
const descriptionInput = document.getElementById("description");
const searchInput = document.getElementById("search");
const filterCategoryInput = document.getElementById("filter-category");
const occurrenceList = document.getElementById("occurrence-list");
const summary = document.getElementById("summary");
const totalCount = document.getElementById("total-count");

const storageKey = "renatoAiLabsDigitalOccurrenceBook";

let occurrences = loadOccurrences();

function loadOccurrences() {
  const savedData = localStorage.getItem(storageKey);
  return savedData ? JSON.parse(savedData) : [];
}

function saveOccurrences() {
  localStorage.setItem(storageKey, JSON.stringify(occurrences));
}

function getCurrentDateInfo() {
  const now = new Date();

  return {
    date: now.toLocaleDateString("pt-BR"),
    time: now.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    }),
    createdAt: now.toISOString()
  };
}

function createId() {
  if (window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `occurrence-${Date.now()}`;
}

function createOccurrence(category, description) {
  const dateInfo = getCurrentDateInfo();

  return {
    id: createId(),
    category,
    description,
    date: dateInfo.date,
    time: dateInfo.time,
    createdAt: dateInfo.createdAt
  };
}

function getFilteredOccurrences() {
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedCategory = filterCategoryInput.value;

  return occurrences.filter((occurrence) => {
    const description = occurrence.description.toLowerCase();
    const category = occurrence.category.toLowerCase();
    const matchesText = description.includes(searchText) || category.includes(searchText);
    const matchesCategory = selectedCategory === "Todas" || occurrence.category === selectedCategory;

    return matchesText && matchesCategory;
  });
}

function updateSummary(filteredTotal) {
  totalCount.textContent = occurrences.length;
  summary.textContent = `${filteredTotal} de ${occurrences.length} ocorrência(s) exibida(s).`;
}

function renderOccurrences() {
  const filteredOccurrences = getFilteredOccurrences();

  updateSummary(filteredOccurrences.length);
  occurrenceList.innerHTML = "";

  if (filteredOccurrences.length === 0) {
    occurrenceList.innerHTML = '<p class="empty-message">Nenhuma ocorrência encontrada.</p>';
    return;
  }

  filteredOccurrences.forEach((occurrence) => {
    const card = document.createElement("article");
    card.className = "record-card";

    card.innerHTML = `
      <div class="record-top">
        <div class="record-meta">
          <span class="tag">${occurrence.category}</span>
          <span class="record-date">Data: ${occurrence.date}</span>
          <span class="record-time">Hora: ${occurrence.time}</span>
        </div>
      </div>
      <p class="record-description"></p>
      <div class="record-actions">
        <span class="record-time">Registro local</span>
        <button class="delete-button" type="button" data-id="${occurrence.id}">Excluir</button>
      </div>
    `;

    // Mantem o texto seguro mesmo quando o usuário digita caracteres HTML.
    card.querySelector(".record-description").textContent = occurrence.description;
    occurrenceList.appendChild(card);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const category = categoryInput.value;
  const description = descriptionInput.value.trim();

  if (!category || !description) {
    return;
  }

  occurrences.unshift(createOccurrence(category, description));
  saveOccurrences();
  renderOccurrences();
  form.reset();
  categoryInput.focus();
});

occurrenceList.addEventListener("click", (event) => {
  if (!event.target.classList.contains("delete-button")) {
    return;
  }

  const occurrenceId = event.target.dataset.id;
  const confirmed = confirm("Deseja realmente excluir esta ocorrência?");

  if (confirmed) {
    occurrences = occurrences.filter((occurrence) => occurrence.id !== occurrenceId);
    saveOccurrences();
    renderOccurrences();
  }
});

searchInput.addEventListener("input", renderOccurrences);
filterCategoryInput.addEventListener("change", renderOccurrences);

renderOccurrences();
