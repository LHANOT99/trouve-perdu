const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const itemRoutes = require('./routes/itemRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Gestion des erreurs JSON mal formé
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'JSON invalide dans le corps de la requête' });
  }
  return next(err);
});

// Routes
app.use('/api', itemRoutes);

// Connexion à la base et démarrage du serveur
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
  });
});
