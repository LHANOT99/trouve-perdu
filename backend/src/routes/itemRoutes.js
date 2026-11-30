const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');

// GET /api/health
router.get('/health', (req, res) => {
  res.status(200).json({ message: 'API opérationnelle' });
});

// POST /api/items — Publier une annonce
router.post('/items', itemController.createItem);

// GET /api/items — Lister / rechercher / filtrer
router.get('/items', itemController.getItems);

// PATCH /api/items/:id — Modifier une annonce active
router.patch('/items/:id', itemController.updateItem);

// PATCH /api/items/:id/return — Déclarer la restitution
router.patch('/items/:id/return', itemController.returnItem);

// DELETE /api/items/:id — Supprimer une annonce restituée
router.delete('/items/:id', itemController.deleteItem);

module.exports = router;
