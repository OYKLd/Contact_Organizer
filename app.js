class ContactManager {
  constructor() {
    this.contacts = [];
    this.filteredContacts = [];
    this.currentView = 'grid';
    this.currentSort = 'name-asc';
    this.currentGroup = 'all';
    this.searchTerm = '';
    this.editingContactId = null;
    this.deletingContactId = null;
    
    this.init();
  }

  init() {
    this.loadFromStorage();
    this.bindEvents();
    this.updateUI();
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem('contacts');
      if (stored) {
        this.contacts = this.getSampleContacts();
        this.saveToStorage();
      } else {
        this.contacts = this.getSampleContacts();
        this.saveToStorage();
      }
    } catch (error) {
      console.error('Erreur lors du chargement des contacts:', error);
      this.contacts = this.getSampleContacts();
    }
    this.applyFilters();
  }

  saveToStorage() {
    try {
      localStorage.setItem('contacts', JSON.stringify(this.contacts));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des contacts:', error);
      this.showToast('Erreur lors de la sauvegarde', 'error');
    }
  }

  getSampleContacts() {
    return [
      {
        id: this.generateId(),
        name: 'Adama Koné',
        phone: '+225 07 89 12 34',
        email: 'adama.kone@email.com',
        group: 'amis',
        favorite: true,
        photo: '',
        createdAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        name: 'Kouakou Bamba',
        phone: '+225 05 67 89 01',
        email: 'kouakou.bamba@email.com',
        group: 'travail',
        favorite: false,
        photo: '',
        createdAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        name: 'Awa Touré',
        phone: '+225 07 45 67 89',
        email: 'awa.toure@email.com',
        group: 'famille',
        favorite: true,
        photo: '',
        createdAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        name: 'Yao Séraphin',
        phone: '+225 01 23 45 67',
        email: 'yao.seraphin@email.com',
        group: 'travail',
        favorite: false,
        photo: '',
        createdAt: new Date().toISOString()
      },
      {
        id: this.generateId(),
        name: 'Mariam Diarrassouba',
        phone: '+225 07 88 99 00',
        email: 'mariam.diarrassouba@email.com',
        group: 'amis',
        favorite: true,
        photo: '',
        createdAt: new Date().toISOString()
      }
    ];
  }

  bindEvents() {
    // Formulaire
    document.getElementById('contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleFormSubmit();
    });

    // Boutons du formulaire
    document.getElementById('cancel-btn').addEventListener('click', () => {
      this.resetForm();
    });

    // Recherche
    document.getElementById('search-input').addEventListener('input', (e) => {
      this.handleSearch(e.target.value);
    });

    document.getElementById('clear-search').addEventListener('click', () => {
      this.clearSearch();
    });

    // Filtres
    document.getElementById('sort-select').addEventListener('change', (e) => {
      this.handleSort(e.target.value);
    });

    document.getElementById('group-filter').addEventListener('change', (e) => {
      this.handleGroupFilter(e.target.value);
    });

    // Vue
    document.getElementById('grid-view').addEventListener('click', () => {
      this.setView('grid');
    });

    document.getElementById('list-view').addEventListener('click', () => {
      this.setView('list');
    });

    // Modal de suppression
    document.getElementById('confirm-delete').addEventListener('click', () => {
      this.confirmDelete();
    });

    document.getElementById('cancel-delete').addEventListener('click', () => {
      this.closeDeleteModal();
    });

    // Fermer le modal en cliquant à l'extérieur
    document.getElementById('delete-modal').addEventListener('click', (e) => {
      if (e.target.id === 'delete-modal') {
        this.closeDeleteModal();
      }
    });

    // Validation du formulaire en temps réel
    this.setupFormValidation();
  }

  setupFormValidation() {
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');

    nameInput.addEventListener('input', () => {
      this.validateField(nameInput, nameInput.value.trim().length >= 2);
    });

    phoneInput.addEventListener('input', () => {
      const phoneRegex = /^[0-9\s\.\-\+]+$/;
      this.validateField(phoneInput, phoneRegex.test(phoneInput.value) && phoneInput.value.length >= 10);
    });

    emailInput.addEventListener('input', () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      this.validateField(emailInput, !emailInput.value || emailRegex.test(emailInput.value));
    });
  }

  validateField(field, isValid) {
    if (isValid) {
      field.style.borderColor = 'var(--success-color)';
    } else {
      field.style.borderColor = 'var(--danger-color)';
    }
  }

  // ===== CRUD OPERATIONS =====
  handleFormSubmit() {
    const formData = this.getFormData();
    
    if (!this.validateForm(formData)) {
      return;
    }

    if (this.editingContactId) {
      this.updateContact(formData);
    } else {
      this.createContact(formData);
    }
  }

  getFormData() {
    return {
      name: document.getElementById('name').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      email: document.getElementById('email').value.trim(),
      group: document.getElementById('group').value,
      photo: document.getElementById('photo').value.trim(),
      favorite: document.getElementById('favorite').checked
    };
  }

  validateForm(data) {
    if (!data.name || data.name.length < 2) {
      this.showToast('Le nom doit contenir au moins 2 caractères', 'error');
      return false;
    }

    const phoneRegex = /^[0-9\s\.\-\+]+$/;
    if (!data.phone || !phoneRegex.test(data.phone) || data.phone.length < 10) {
      this.showToast('Veuillez entrer un numéro de téléphone valide', 'error');
      return false;
    }

    if (data.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        this.showToast('Veuillez entrer une adresse email valide', 'error');
        return false;
      }
    }

    return true;
  }

  createContact(data) {
    const contact = {
      id: this.generateId(),
      ...data,
      createdAt: new Date().toISOString()
    };

    this.contacts.unshift(contact);
    this.saveToStorage();
    this.applyFilters();
    this.resetForm();
    this.showToast('Contact ajouté avec succès', 'success');
  }

  updateContact(data) {
    const index = this.contacts.findIndex(c => c.id === this.editingContactId);
    if (index !== -1) {
      this.contacts[index] = {
        ...this.contacts[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      this.saveToStorage();
      this.applyFilters();
      this.resetForm();
      this.showToast('Contact mis à jour avec succès', 'success');
    }
  }

  deleteContact(id) {
    this.deletingContactId = id;
    this.openDeleteModal();
  }

  confirmDelete() {
    if (this.deletingContactId) {
      this.contacts = this.contacts.filter(c => c.id !== this.deletingContactId);
      this.saveToStorage();
      this.applyFilters();
      this.closeDeleteModal();
      this.showToast('Contact supprimé avec succès', 'success');
    }
  }

  editContact(id) {
    const contact = this.contacts.find(c => c.id === id);
    if (contact) {
      this.editingContactId = id;
      this.fillForm(contact);
      this.scrollToForm();
    }
  }

  toggleFavorite(id) {
    const contact = this.contacts.find(c => c.id === id);
    if (contact) {
      contact.favorite = !contact.favorite;
      this.saveToStorage();
      this.applyFilters();
      this.showToast(
        contact.favorite ? 'Ajouté aux favoris' : 'Retiré des favoris',
        'success'
      );
    }
  }

  fillForm(contact) {
    document.getElementById('contact-id').value = contact.id;
    document.getElementById('name').value = contact.name;
    document.getElementById('phone').value = contact.phone;
    document.getElementById('email').value = contact.email || '';
    document.getElementById('group').value = contact.group;
    document.getElementById('photo').value = contact.photo || '';
    document.getElementById('favorite').checked = contact.favorite;

    document.getElementById('form-mode-text').textContent = 'Modifier un contact';
    document.getElementById('submit-btn').innerHTML = '<span class="btn-text">Modifier</span>';
    document.getElementById('cancel-btn').style.display = 'inline-flex';
  }

  resetForm() {
    document.getElementById('contact-form').reset();
    document.getElementById('contact-id').value = '';
    this.editingContactId = null;

    document.getElementById('form-mode-text').textContent = 'Ajouter un contact';
    document.getElementById('submit-btn').innerHTML = '<span class="btn-text">Ajouter</span>';
    document.getElementById('cancel-btn').style.display = 'none';

    // Réinitialiser les styles de validation
    const inputs = document.querySelectorAll('.form-input, .form-select');
    inputs.forEach(input => {
      input.style.borderColor = '';
    });
  }

  scrollToForm() {
    document.querySelector('.form-section').scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }

  handleSearch(term) {
    this.searchTerm = term.toLowerCase().trim();
    const clearBtn = document.getElementById('clear-search');
    clearBtn.style.display = this.searchTerm ? 'block' : 'none';
    this.applyFilters();
  }

  clearSearch() {
    document.getElementById('search-input').value = '';
    this.searchTerm = '';
    document.getElementById('clear-search').style.display = 'none';
    this.applyFilters();
  }

  handleSort(sortBy) {
    this.currentSort = sortBy;
    this.applyFilters();
  }

  handleGroupFilter(group) {
    this.currentGroup = group;
    this.applyFilters();
  }

  applyFilters() {
    // Filtrer par recherche
    let filtered = this.contacts.filter(contact => {
      const matchesSearch = !this.searchTerm || 
        contact.name.toLowerCase().includes(this.searchTerm) ||
        contact.email?.toLowerCase().includes(this.searchTerm) ||
        contact.phone.includes(this.searchTerm);
      
      const matchesGroup = this.currentGroup === 'all' || contact.group === this.currentGroup;
      
      return matchesSearch && matchesGroup;
    });

    // Trier
    filtered = this.sortContacts(filtered);

    this.filteredContacts = filtered;
    this.renderContacts();
    this.updateStats();
  }

  sortContacts(contacts) {
    const sorted = [...contacts];
    
    switch (this.currentSort) {
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'date-desc':
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'date-asc':
        sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'favorites':
        sorted.sort((a, b) => {
          if (a.favorite && !b.favorite) return -1;
          if (!a.favorite && b.favorite) return 1;
          return a.name.localeCompare(b.name);
        });
        break;
    }
    
    return sorted;
  }

  setView(view) {
    this.currentView = view;
    
    // Mettre à jour les boutons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.getElementById(`${view}-view`).classList.add('active');
    
    // Mettre à jour le conteneur
    const container = document.getElementById('contacts-container');
    container.className = `contacts-container ${view}-view`;
    
    this.renderContacts();
  }

  renderContacts() {
    const container = document.getElementById('contacts-container');
    const noContacts = document.getElementById('no-contacts');
    
    if (this.filteredContacts.length === 0) {
      container.innerHTML = '';
      noContacts.style.display = 'block';
      return;
    }
    
    noContacts.style.display = 'none';
    container.innerHTML = this.filteredContacts.map(contact => 
      this.createContactCard(contact)
    ).join('');
    
    // Attacher les événements aux cartes
    this.attachContactCardEvents();
  }

  createContactCard(contact) {
    const initials = this.getInitials(contact.name);
    const avatar = contact.photo 
      ? `<img src="${contact.photo}" alt="${contact.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
         <div style="display:none;">${initials}</div>`
      : initials;

    const favoriteBadge = contact.favorite 
      ? '<div class="favorite-badge">Favori</div>' 
      : '';

    const groupColors = {
      famille: '#ef4444',
      travail: '#3b82f6',
      amis: '#10b981',
      autre: '#6b7280',
      eglise: '#8b5cf6',
      ecole: '#f59e0b'
    };

    return `
      <div class="contact-card ${contact.favorite ? 'favorite' : ''}" data-id="${contact.id}">
        ${favoriteBadge}
        <div class="contact-header">
          <div class="contact-avatar">
            ${avatar}
          </div>
          <div class="contact-info">
            <div class="contact-name">${this.escapeHtml(contact.name)}</div>
            <span class="contact-group" style="background: ${groupColors[contact.group]}20; color: ${groupColors[contact.group]}">
              ${contact.group}
            </span>
          </div>
        </div>
        <div class="contact-details">
          ${contact.phone ? `
            <a href="tel:${contact.phone.replace(/\s/g, '')}" class="contact-detail">
              <span>Tel:</span>
              <span>${this.escapeHtml(contact.phone)}</span>
            </a>
          ` : ''}
          ${contact.email ? `
            <a href="mailto:${contact.email}" class="contact-detail">
              <span>Email:</span>
              <span>${this.escapeHtml(contact.email)}</span>
            </a>
          ` : ''}
        </div>
        <div class="contact-actions">
          <button class="action-btn favorite-btn" data-id="${contact.id}" title="${contact.favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}">
            ${contact.favorite ? 'Fav' : '+Fav'}
          </button>
          <button class="action-btn edit" data-id="${contact.id}" title="Modifier">
            Editer
          </button>
          <button class="action-btn delete" data-id="${contact.id}" title="Supprimer">
            Suppr
          </button>
        </div>
      </div>
    `;
  }

  attachContactCardEvents() {
    // Boutons favoris
    document.querySelectorAll('.favorite-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleFavorite(btn.dataset.id);
      });
    });

    // Boutons modifier
    document.querySelectorAll('.action-btn.edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.editContact(btn.dataset.id);
      });
    });

    // Boutons supprimer
    document.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteContact(btn.dataset.id);
      });
    });
  }

  updateStats() {
    const totalContacts = this.contacts.length;
    const favoriteContacts = this.contacts.filter(c => c.favorite).length;
    
    document.getElementById('contact-count').textContent = 
      `${totalContacts} contact${totalContacts !== 1 ? 's' : ''}`;
    document.getElementById('favorite-count').textContent = 
      `${favoriteContacts} favori${favoriteContacts !== 1 ? 's' : ''}`;
  }

  updateUI() {
    this.renderContacts();
    this.updateStats();
  }

  openDeleteModal() {
    document.getElementById('delete-modal').style.display = 'flex';
  }

  closeDeleteModal() {
    document.getElementById('delete-modal').style.display = 'none';
    this.deletingContactId = null;
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  getInitials(name) {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
      success: 'OK',
      error: 'Erreur',
      warning: 'Attention'
    };
    
    toast.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <span class="toast-message">${this.escapeHtml(message)}</span>
    `;
    
    container.appendChild(toast);
    
    // Auto-suppression
      setTimeout(() => {
      toast.style.animation = 'toastSlideIn 0.3s ease reverse';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ContactManager();
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ContactManager;
}
