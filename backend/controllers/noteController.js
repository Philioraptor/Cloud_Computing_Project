const Note = require('../models/Note');
const path = require('path');
const { Readable } = require('stream');
const { cloudinary } = require('../config/cloudinary');
const { generateSummaryAndKeywords, generateEmbedding } = require('../services/ai');
const { PDFParse } = require('pdf-parse');
const { getPineconeIndex } = require('../config/pinecone');

// Helper to upload buffer to Cloudinary using a stream
const streamUploadToCloudinary = (buffer, folderName) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: folderName, resource_type: 'raw' },
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      }
    );
    Readable.from(buffer).pipe(stream).on('error', reject);
  });
};

const getSupportedFileType = (originalname, mimetype) => {
  const ext = path.extname(originalname || '').toLowerCase();

  if (mimetype === 'application/pdf' || ext === '.pdf') {
    return 'pdf';
  }

  if (mimetype === 'text/plain' || ext === '.txt') {
    return 'txt';
  }

  return null;
};

// @desc    Upload a note
// @route   POST /api/notes/upload
// @access  Private
const uploadNote = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { buffer, originalname, mimetype } = req.file;
    const fileType = getSupportedFileType(originalname, mimetype);

    if (!fileType) {
      return res.status(400).json({ message: 'Unsupported file type. Only PDF and TXT files are allowed.' });
    }

    // 1. Extract text from file
    let extractedText = '';
    if (fileType === 'pdf') {
      try {
        const parser = new PDFParse({ data: buffer });
        const pdfData = await parser.getText();
        await parser.destroy();
        extractedText = pdfData.text || '';
      } catch (error) {
        console.error('PDF Parse Error:', error);
        return res.status(400).json({ message: 'This PDF could not be read. Try another PDF or export it again.' });
      }
    } else if (fileType === 'txt') {
      extractedText = buffer.toString('utf-8');
    }

    if (!extractedText.trim()) {
      return res.status(400).json({ message: 'No readable text was found in this file.' });
    }

    // 2. Upload file to Cloudinary
    // Resource type 'raw' for non-media files
    const uploadResult = await streamUploadToCloudinary(buffer, 'ai_notes_locker');

    // 3. Generate Summary & Keywords via AI
    const { summary, keywords } = await generateSummaryAndKeywords(extractedText);
    const embedding = await generateEmbedding(extractedText);

    // 4. Save to DB
    const note = await Note.create({
      userId: req.user._id,
      fileName: originalname,
      fileUrl: uploadResult.secure_url,
      fileType: fileType === 'pdf' ? 'application/pdf' : 'text/plain',
      publicId: uploadResult.public_id,
      extractedText,
      summary,
      keywords,
    });

    // 5. Save to Pinecone
    try {
      const index = getPineconeIndex();
      if (index && embedding) {
        await index.upsert([{
          id: note._id.toString(),
          values: embedding,
          metadata: {
            userId: req.user._id.toString(),
            fileName: originalname,
          }
        }]);
      }
    } catch (pcError) {
      console.error('Pinecone Upsert Error:', pcError);
    }

    res.status(201).json(note);
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ message: 'Server error during upload' });
  }
};

// @desc    Get logged in user notes
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching notes' });
  }
};

// @desc    Get specific note by ID
// @route   GET /api/notes/:id
// @access  Private
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Make sure the logged in user owns this note
    if (note.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.status(200).json(note);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching note details' });
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check user ownership
    if (note.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Remove from Cloudinary if publicId exists
    if (note.publicId) {
      await cloudinary.uploader.destroy(note.publicId, { resource_type: 'raw' });
    }

    // Remove from Pinecone
    try {
      const index = getPineconeIndex();
      if (index) {
        await index.deleteOne(note._id.toString());
      }
    } catch (pcError) {
      console.error('Pinecone delete error:', pcError);
    }

    await note.deleteOne();

    res.status(200).json({ id: req.params.id, message: 'Note deleted' });
  } catch (error) {
    console.error('Delete error', error);
    res.status(500).json({ message: 'Server error deleting note' });
  }
};

// @desc    Search user notes
// @route   GET /api/notes/search?q=
// @access  Private
const searchNotes = async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    let notes = [];
    const index = getPineconeIndex();
    
    if (index) {
      // 1. Semantic Search via Pinecone
      try {
        const queryEmbedding = await generateEmbedding(q);
        if (queryEmbedding) {
          const searchResponse = await index.query({
            vector: queryEmbedding,
            topK: 10,
            includeMetadata: false,
            filter: { userId: req.user._id.toString() }
          });
          
          if (searchResponse.matches && searchResponse.matches.length > 0) {
            const matchIds = searchResponse.matches.map(m => m.id);
            notes = await Note.find({ _id: { $in: matchIds } });
            // Sort back to match Pinecone's relevance ordering
            notes.sort((a, b) => matchIds.indexOf(a._id.toString()) - matchIds.indexOf(b._id.toString()));
          }
        }
      } catch (pcError) {
        console.error('Pinecone Query Error:', pcError);
      }
    }

    if (notes.length === 0) {
      const searchOptions = {
        userId: req.user._id,
        $or: [
          { fileName: { $regex: q, $options: 'i' } },
          { summary: { $regex: q, $options: 'i' } },
          { keywords: { $regex: q, $options: 'i' } }
        ]
      };
      notes = await Note.find(searchOptions).sort({ createdAt: -1 });
    }

    res.status(200).json(notes);
  } catch (error) {
    console.error('Search error', error);
    res.status(500).json({ message: 'Server error during search' });
  }
};

module.exports = {
  uploadNote,
  getNotes,
  getNoteById,
  deleteNote,
  searchNotes,
};
