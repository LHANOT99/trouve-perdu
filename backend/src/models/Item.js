const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est obligatoire'],
      trim: true,
      minlength: [3, 'Le titre doit contenir au moins 3 caractères'],
      maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères'],
    },
    description: {
      type: String,
      required: [true, 'La description est obligatoire'],
      trim: true,
      minlength: [10, 'La description doit contenir au moins 10 caractères'],
      maxlength: [500, 'La description ne peut pas dépasser 500 caractères'],
    },
    type: {
      type: String,
      required: [true, 'Le type est obligatoire'],
      enum: {
        values: ['perdu', 'trouve'],
        message: 'Le type doit être "perdu" ou "trouve"',
      },
    },
    category: {
      type: String,
      required: [true, 'La catégorie est obligatoire'],
      enum: {
        values: ['electronique', 'document', 'vetement', 'cle', 'autre'],
        message:
          'La catégorie doit être "electronique", "document", "vetement", "cle" ou "autre"',
      },
    },
    location: {
      type: String,
      required: [true, 'Le lieu est obligatoire'],
      trim: true,
      minlength: [3, 'Le lieu doit contenir au moins 3 caractères'],
      maxlength: [100, 'Le lieu ne peut pas dépasser 100 caractères'],
    },
    eventDate: {
      type: Date,
      required: [true, 'La date de l\'événement est obligatoire'],
    },
    status: {
      type: String,
      enum: ['actif', 'restitue'],
      default: 'actif',
    },
    returnedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Item', itemSchema);
