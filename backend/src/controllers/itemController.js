const mongoose = require('mongoose');
const Item = require('../models/Item');

// --- Helpers de validation ---

const ALLOWED_CREATE_FIELDS = ['title', 'description', 'type', 'category', 'location', 'eventDate'];
const FORBIDDEN_CREATE_FIELDS = ['status', 'createdAt', 'updatedAt', 'returnedAt', 'id', '_id'];
const EDITABLE_FIELDS = ['title', 'description', 'category', 'location', 'eventDate'];

const VALID_TYPES = ['perdu', 'trouve'];
const VALID_CATEGORIES = ['electronique', 'document', 'vetement', 'cle', 'autre'];
const VALID_STATUSES = ['actif', 'restitue'];

function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return false;
  // Vérifie que la date existe réellement (ex : 2026-02-31 échoue)
  const [y, m, d] = value.split('-').map(Number);
  if (date.getFullYear() !== y || date.getMonth() + 1 !== m || date.getDate() !== d) return false;
  return true;
}

function isNotFuture(value) {
  const date = new Date(value + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date <= today;
}

function isText(value, min, max) {
  return typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// --- Contrôleurs ---
if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
  return res.status(400).json({ message: 'Corps de requête JSON invalide' });
}
// POST /api/items
exports.createItem = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Corps de requête JSON invalide' });
    }

    const bodyKeys = Object.keys(req.body);

    // Vérifier les champs interdits (RM03)
    const forbidden = bodyKeys.filter((k) => FORBIDDEN_CREATE_FIELDS.includes(k));
    if (forbidden.length) {
      return res.status(400).json({ message: `Champs interdits : ${forbidden.join(', ')}` });
    }

    // Vérifier les clés inconnues
    const unknown = bodyKeys.filter((k) => !ALLOWED_CREATE_FIELDS.includes(k));
    if (unknown.length) {
      return res.status(400).json({ message: `Champs inconnus : ${unknown.join(', ')}` });
    }

    const { title, description, type, category, location, eventDate } = req.body;

    // Vérifier les champs obligatoires
    if (title === undefined || description === undefined || type === undefined ||
      category === undefined || location === undefined || eventDate === undefined) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires (title, description, type, category, location, eventDate)' });
    }

    // RM01 : trim + contrôle longueur
    if (!isText(title, 3, 100)) {
      return res.status(400).json({ message: 'Le titre doit contenir entre 3 et 100 caractères (après suppression des espaces)' });
    }
    if (!isText(description, 10, 500)) {
      return res.status(400).json({ message: 'La description doit contenir entre 10 et 500 caractères (après suppression des espaces)' });
    }
    if (!isText(location, 3, 100)) {
      return res.status(400).json({ message: 'Le lieu doit contenir entre 3 et 100 caractères (après suppression des espaces)' });
    }

    // Type
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ message: 'Le type doit être "perdu" ou "trouve"' });
    }

    // Catégorie
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'La catégorie doit être "electronique", "document", "vetement", "cle" ou "autre"' });
    }

    // RM02 : date valide et non future
    if (!isValidDateString(eventDate)) {
      return res.status(400).json({ message: 'La date est invalide (format attendu : YYYY-MM-DD, date réelle)' });
    }
    if (!isNotFuture(eventDate)) {
      return res.status(400).json({ message: 'La date ne peut pas être dans le futur' });
    }

    // RM03 : le serveur décide seul
    const item = await Item.create({
      title: title.trim(),
      description: description.trim(),
      type,
      category,
      location: location.trim(),
      eventDate: new Date(eventDate + 'T00:00:00'),
      status: 'actif',
      returnedAt: null,
    });

    return res.status(201).json(item);
  } catch (err) {
    return res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// GET /api/items
exports.getItems = async (req, res) => {
  try {
    const { type, category, status, search } = req.query;
    const filter = {};

    // Valider les valeurs de filtre
    if (type !== undefined) {
      if (!VALID_TYPES.includes(type)) {
        return res.status(400).json({ message: 'Filtre type invalide' });
      }
      filter.type = type;
    }
    if (category !== undefined) {
      if (!VALID_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Filtre category invalide' });
      }
      filter.category = category;
    }
    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Filtre status invalide' });
      }
      filter.status = status;
    }

    // RM08 : recherche sur le titre, insensible à la casse
    if (search !== undefined) {
      if (typeof search !== 'string' || search.trim().length === 0) {
        return res.status(400).json({ message: 'Le paramètre search ne peut pas être vide' });
      }
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (err) {
    return res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// PATCH /api/items/:id
exports.updateItem = async (req, res) => {
  try {
    // Valider l'identifiant
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Corps de requête JSON invalide' });
    }

    const bodyKeys = Object.keys(req.body);

    // Pas de corps vide
    if (bodyKeys.length === 0) {
      return res.status(400).json({ message: 'Aucun champ à modifier' });
    }

    // Vérifier que tous les champs envoyés sont modifiables (RM04 : type interdit)
    const forbidden = bodyKeys.filter((k) => !EDITABLE_FIELDS.includes(k));
    if (forbidden.length) {
      return res.status(400).json({ message: `Champs non modifiables : ${forbidden.join(', ')}` });
    }

    // Chercher l'annonce
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Annonce introuvable' });
    }

    // RM04 : seule une annonce active peut être modifiée
    if (item.status !== 'actif') {
      return res.status(409).json({ message: 'Impossible de modifier une annonce restituée' });
    }

    // Valider les nouvelles valeurs
    if (req.body.title !== undefined) {
      if (!isText(req.body.title, 3, 100)) {
        return res.status(400).json({ message: 'Le titre doit contenir entre 3 et 100 caractères' });
      }
      req.body.title = req.body.title.trim();
    }
    if (req.body.description !== undefined) {
      if (!isText(req.body.description, 10, 500)) {
        return res.status(400).json({ message: 'La description doit contenir entre 10 et 500 caractères' });
      }
      req.body.description = req.body.description.trim();
    }
    if (req.body.category !== undefined) {
      if (!VALID_CATEGORIES.includes(req.body.category)) {
        return res.status(400).json({ message: 'Catégorie invalide' });
      }
    }
    if (req.body.location !== undefined) {
      if (!isText(req.body.location, 3, 100)) {
        return res.status(400).json({ message: 'Le lieu doit contenir entre 3 et 100 caractères' });
      }
      req.body.location = req.body.location.trim();
    }
    if (req.body.eventDate !== undefined) {
      if (!isValidDateString(req.body.eventDate)) {
        return res.status(400).json({ message: 'Date invalide' });
      }
      if (!isNotFuture(req.body.eventDate)) {
        return res.status(400).json({ message: 'La date ne peut pas être dans le futur' });
      }
      req.body.eventDate = new Date(req.body.eventDate + 'T00:00:00');
    }

    Object.assign(item, req.body);
    await item.save();
    return res.status(200).json(item);
  } catch (err) {
    return res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// PATCH /api/items/:id/return
exports.returnItem = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Annonce introuvable' });
    }

    // RM06 : irréversible
    if (item.status === 'restitue') {
      return res.status(409).json({ message: 'Objet déjà restitué' });
    }

    // RM05
    item.status = 'restitue';
    item.returnedAt = new Date();
    await item.save();
    return res.status(200).json(item);
  } catch (err) {
    return res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// DELETE /api/items/:id
exports.deleteItem = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Annonce introuvable' });
    }

    // RM07 : seule une annonce restituée peut être supprimée
    if (item.status === 'actif') {
      return res.status(409).json({ message: "Restituez l'objet avant de supprimer l'annonce" });
    }

    await item.deleteOne();
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};
