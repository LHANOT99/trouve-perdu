# Trouvé / Perdu

Application web de petites annonces d'objets perdus ou trouvés sur un campus universitaire.

## Prérequis

- **Node.js** (v18 ou supérieur)
- **MongoDB** (v6 ou supérieur, en cours d'exécution sur `localhost:27017`)
- **npm** (inclus avec Node.js)

## Installation

```bash
# Cloner le dépôt
git clone <URL_DU_DEPOT>
cd trouve-perdu

# Installer les dépendances
npm install

# Configurer l'environnement
cp backend/.env.example backend/.env
# Modifier backend/.env si nécessaire
```

## Variables d'environnement

Fichier `backend/.env` :

| Variable    | Description                   | Valeur par défaut                          |
|-------------|-------------------------------|--------------------------------------------|
| `PORT`      | Port du serveur               | `3000`                                     |
| `MONGO_URI` | URI de connexion MongoDB      | `mongodb://localhost:27017/trouve-perdu`    |

## Préparation de la base

MongoDB doit être en cours d'exécution. La base et la collection sont créées automatiquement au premier lancement.

## Lancement

```bash
# Démarrer le backend
npm start

# OU en mode développement (redémarrage auto)
npm run dev
```

Le serveur démarre sur `http://localhost:3000`.

## Interface

Ouvrir `frontend/index.html` dans un navigateur web. L'interface se connecte automatiquement à l'API sur `http://localhost:3000/api`.

## API

| Méthode | Route                     | Rôle                             | Succès |
|---------|---------------------------|----------------------------------|--------|
| GET     | `/api/health`             | Vérifier que le serveur répond   | 200    |
| POST    | `/api/items`              | Publier une annonce              | 201    |
| GET     | `/api/items`              | Lister / rechercher / filtrer    | 200    |
| PATCH   | `/api/items/:id`          | Modifier une annonce active      | 200    |
| PATCH   | `/api/items/:id/return`   | Déclarer la restitution          | 200    |
| DELETE  | `/api/items/:id`          | Supprimer une annonce restituée  | 204    |

### Filtres (GET /api/items)

- `type` : `perdu` ou `trouve`
- `category` : `electronique`, `document`, `vetement`, `cle`, `autre`
- `status` : `actif` ou `restitue`
- `search` : recherche par titre (insensible à la casse)

## Tableau de tests

| N°  | Test                                             | Résultat attendu                      | Résultat obtenu |
|-----|--------------------------------------------------|---------------------------------------|-----------------|
| 1   | Créer une annonce valide                         | 201, statut actif                     | ✅ 201           |
| 2   | Créer avec un titre fait uniquement d'espaces    | 400                                   | ✅ 400           |
| 3   | Créer avec une date invalide (2026-02-31)        | 400                                   | ✅ 400           |
| 4   | Créer avec une date future                       | 400                                   | ✅ 400           |
| 5   | Imposer un statut à la création                  | 400                                   | ✅ 400           |
| 6   | Combiner recherche et filtres                    | Chaque résultat respecte les critères | ✅ OK            |
| 7   | Modifier le lieu d'une annonce active            | 200, valeur enregistrée               | ✅ 200           |
| 8   | Modifier le type d'une annonce                   | 400                                   | ✅ 400           |
| 9   | Supprimer une annonce active                     | 409                                   | ✅ 409           |
| 10  | Déclarer une restitution                         | 200, date enregistrée                 | ✅ 200           |
| 11  | Déclarer une deuxième restitution                | 409                                   | ✅ 409           |
| 12  | Modifier une annonce restituée                   | 409                                   | ✅ 409           |
| 13  | Supprimer une annonce restituée                  | 204                                   | ✅ 204           |
| 14  | Interroger un identifiant valide mais inexistant | 404                                   | ✅ 404           |
| 15  | Interroger un identifiant mal formé              | 400                                   | ✅ 400           |
| 16  | Redémarrer le backend                            | Les données sont conservées           | ✅ OK            |

## Structure du projet

```
trouve-perdu/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── itemController.js    # Logique métier des annonces
│   │   ├── models/
│   │   │   └── Item.js              # Modèle Mongoose
│   │   ├── routes/
│   │   │   └── itemRoutes.js        # Définition des routes API
│   │   ├── app.js                   # Point d'entrée du serveur
│   │   └── db.js                    # Connexion MongoDB
│   ├── .env.example                 # Variables d'environnement (exemple)
│   └── package.json
├── frontend/
│   ├── index.html                   # Page principale
│   ├── style.css                    # Styles
│   └── app.js                       # Logique front avec Axios
├── .gitignore
├── package.json
└── README.md
```
