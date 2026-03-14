const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    fileName: {
      type: String,
      required: [true, 'Please add a file name'],
    },
    fileUrl: {
      type: String,
      required: [true, 'Please provide the file URL'],
    },
    fileType: {
      type: String,
      required: true, // e.g., 'application/pdf', 'text/plain'
    },
    publicId: {
      type: String, // Cloudinary public_id for easy deletion
    },
    extractedText: {
      type: String,
      select: false, // Usually large, don't return by default unless specifically asked
    },
    summary: {
      type: String,
    },
    keywords: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

module.exports = mongoose.model('Note', noteSchema);
