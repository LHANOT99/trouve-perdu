require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const itemRoutes = require('./routes/itemRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', itemRoutes);

// Connexion à la base et démarrage du serveur
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
  });
});
