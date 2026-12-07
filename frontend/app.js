// Client Axios
const api = axios.create({ baseURL: 'http://localhost:3000/api' });

// --- Éléments du DOM ---
const itemForm = document.getElementById('item-form');
const formTitle = document.getElementById('form-title');
const formId = document.getElementById('form-id');
const btnSubmit = document.getElementById('btn-submit');
const btnCancel = document.getElementById('btn-cancel');
const messageDiv = document.getElementById('message');
const itemsList = document.getElementById('items-list');

const inputTitle = document.getElementById('title');
const inputDescription = document.getElementById('description');
const inputType = document.getElementById('type');
const inputCategory = document.getElementById('category');
const inputLocation = document.getElementById('location');
const inputEventDate = document.getElementById('eventDate');

const filterSearch = document.getElementById('filter-search');
const filterType = document.getElementById('filter-type');
const filterCategory = document.getElementById('filter-category');
const filterStatus = document.getElementById('filter-status');
const btnFilter = document.getElementById('btn-filter');

// --- Messages ---
function showMessage(text, type) {
  messageDiv.textContent = text;
  messageDiv.className = 'message ' + type;
  messageDiv.classList.remove('hidden');
  setTimeout(() => {
    messageDiv.classList.add('hidden');
  }, 5000);
}

function getErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.request) {
    return 'Impossible de contacter le serveur (http://localhost:3000). Vérifiez que le backend est démarré.';
  }
  return 'Une erreur est survenue';
}

// --- Chargement des annonces ---
async function loadItems() {
  try {
    const params = {};
    if (filterSearch.value.trim()) params.search = filterSearch.value.trim();
    if (filterType.value) params.type = filterType.value;
    if (filterCategory.value) params.category = filterCategory.value;
    if (filterStatus.value) params.status = filterStatus.value;

    const response = await api.get('/items', { params });
    renderItems(response.data);
  } catch (error) {
    showMessage(getErrorMessage(error), 'error');
  }
}

// --- Rendu de la liste ---
function renderItems(items) {
  itemsList.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Aucune annonce trouvée.';
    itemsList.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const id = item._id ?? item.id;
    const card = document.createElement('div');
    card.className = 'item-card';

    // Header
    const header = document.createElement('div');
    header.className = 'item-header';

    const titleEl = document.createElement('span');
    titleEl.className = 'item-title';
    titleEl.textContent = item.title;

    const badges = document.createElement('div');
    badges.className = 'item-badges';
    const typeBadge = document.createElement('span');
    typeBadge.className = 'badge badge-' + item.type;
    typeBadge.textContent = item.type === 'perdu' ? 'Perdu' : 'Trouvé';
    const statusBadge = document.createElement('span');
    statusBadge.className = 'badge badge-' + item.status;
    statusBadge.textContent = item.status === 'actif' ? 'Actif' : 'Restitué';
    badges.appendChild(typeBadge);
    badges.appendChild(statusBadge);

    header.appendChild(titleEl);
    header.appendChild(badges);
    card.appendChild(header);

    // Description
    const desc = document.createElement('div');
    desc.className = 'item-desc';
    desc.textContent = item.description;
    card.appendChild(desc);

    // Meta
    const meta = document.createElement('div');
    meta.className = 'item-meta';

    const catLabel = { electronique: 'Électronique', document: 'Document', vetement: 'Vêtement', cle: 'Clé', autre: 'Autre' };
    const metaParts = [
      '📂 ' + (catLabel[item.category] || item.category),
      '📍 ' + item.location,
      '📅 ' + formatDate(item.eventDate),
    ];
    if (item.returnedAt) {
      metaParts.push('✅ Restitué le ' + formatDate(item.returnedAt));
    }
    metaParts.forEach((text) => {
      const span = document.createElement('span');
      span.textContent = text;
      meta.appendChild(span);
    });
    card.appendChild(meta);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'item-actions';

    if (item.status === 'actif') {
      const editBtn = document.createElement('button');
      editBtn.className = 'btn-edit';
      editBtn.textContent = '✏️ Modifier';
      editBtn.addEventListener('click', () => startEdit(item));
      actions.appendChild(editBtn);

      const returnBtn = document.createElement('button');
      returnBtn.className = 'btn-return';
      returnBtn.textContent = '🔄 Restituer';
      returnBtn.addEventListener('click', () => returnItem(id));
      actions.appendChild(returnBtn);
    }

    if (item.status === 'restitue') {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-delete';
      deleteBtn.textContent = '🗑️ Supprimer';
      deleteBtn.addEventListener('click', () => deleteItem(id));
      actions.appendChild(deleteBtn);
    }

    card.appendChild(actions);
    itemsList.appendChild(card);
  });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR');
}

// --- Création / modification ---
itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = formId.value;

  const data = {};

  if (id) {
    // Mode modification : n'envoyer que les champs modifiables
    data.title = inputTitle.value;
    data.description = inputDescription.value;
    data.category = inputCategory.value;
    data.location = inputLocation.value;
    data.eventDate = inputEventDate.value;
  } else {
    // Mode création
    data.title = inputTitle.value;
    data.description = inputDescription.value;
    data.type = inputType.value;
    data.category = inputCategory.value;
    data.location = inputLocation.value;
    data.eventDate = inputEventDate.value;
  }

  try {
    if (id) {
      await api.patch('/items/' + id, data);
      showMessage('Annonce modifiée avec succès', 'success');
    } else {
      await api.post('/items', data);
      showMessage('Annonce publiée avec succès', 'success');
    }
    resetForm();
    loadItems();
  } catch (error) {
    showMessage(getErrorMessage(error), 'error');
  }
});

// --- Passage en mode édition ---
function startEdit(item) {
  const id = item._id ?? item.id;
  formId.value = id;
  inputTitle.value = item.title;
  inputDescription.value = item.description;
  inputType.value = item.type;
  inputType.disabled = true; // RM04 : type non modifiable
  inputCategory.value = item.category;
  inputLocation.value = item.location;
  inputEventDate.value = item.eventDate ? item.eventDate.slice(0, 10) : '';
  formTitle.textContent = 'Modifier l\'annonce';
  btnSubmit.textContent = 'Enregistrer';
  btnCancel.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
  formId.value = '';
  itemForm.reset();
  inputType.disabled = false;
  formTitle.textContent = 'Publier une annonce';
  btnSubmit.textContent = 'Publier';
  btnCancel.classList.add('hidden');
}

btnCancel.addEventListener('click', resetForm);

// --- Restitution ---
async function returnItem(id) {
  try {
    await api.patch('/items/' + id + '/return');
    showMessage('Objet marqué comme restitué', 'success');
    loadItems();
  } catch (error) {
    showMessage(getErrorMessage(error), 'error');
  }
}

// --- Suppression ---
async function deleteItem(id) {
  if (!confirm('Voulez-vous vraiment supprimer cette annonce ?')) return;
  try {
    await api.delete('/items/' + id);
    showMessage('Annonce supprimée', 'success');
    loadItems();
  } catch (error) {
    showMessage(getErrorMessage(error), 'error');
  }
}

// --- Filtres ---
btnFilter.addEventListener('click', loadItems);

// Permettre aussi le filtrage en appuyant sur Entrée dans le champ de recherche
filterSearch.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    loadItems();
  }
});

// --- Chargement initial ---
loadItems();
