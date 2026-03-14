const express = require('express');
const router = express.Router();
const {
  uploadNote,
  getNotes,
  getNoteById,
  deleteNote,
  searchNotes,
} = require('../controllers/noteController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.route('/').get(protect, getNotes);
router.route('/upload').post(protect, upload.single('file'), uploadNote);
router.route('/search').get(protect, searchNotes);
router.route('/:id').get(protect, getNoteById).delete(protect, deleteNote);

module.exports = router;
