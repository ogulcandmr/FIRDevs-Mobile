const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Project = require('../models/Project');

// Multer ayarları
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/projects'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Tüm projeleri getir
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('userId', 'ad soyad email profileImage')
      .populate('members', 'ad soyad email profileImage')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Yeni proje oluştur
router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const project = new Project({
      userId: req.body.userId || '65f1a1b1e4b0a1b1c1c1c1c1', // Geçici olarak sabit bir userId
      title: req.body.title,
      description: req.body.description,
      content: req.body.content,
      imageUrl: `/uploads/projects/${req.file.filename}`,
      likes: 0,
      comments: [],
      technology: req.body.technology,
      status: req.body.status,
      images: JSON.parse(req.body.images || '[]')
    });

    const savedProject = await project.save();
    await savedProject.populate('userId', 'ad soyad email profileImage');
    res.status(201).json(savedProject);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Projeyi güncelle
router.put('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Proje bulunamadı' });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        description: req.body.description,
        technology: req.body.technology,
        status: req.body.status,
        images: req.body.images,
        updatedAt: Date.now()
      },
      { new: true }
    ).populate([
      { path: 'userId', select: 'ad soyad email profileImage' },
      { path: 'members', select: 'ad soyad email profileImage' },
      { path: 'comments.userId', select: 'ad soyad email profileImage' }
    ]);

    res.json(updatedProject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Proje sil
router.delete('/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Proje silindi' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Projeyi beğen/beğenmekten vazgeç
router.post('/:id/like', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Proje bulunamadı' });
    }

    const likeIndex = project.likes.indexOf(req.body.userId);
    if (likeIndex > -1) {
      project.likes.splice(likeIndex, 1);
    } else {
      project.likes.push(req.body.userId);
    }

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Projeye yorum ekle
router.post('/:id/comments', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Proje bulunamadı' });
    }

    project.comments.push({
      userId: req.body.userId || '65f1a1b1e4b0a1b1c1c1c1c1', // Geçici olarak sabit bir userId
      content: req.body.comment
    });

    await project.save();
    await project.populate('comments.userId', 'ad soyad email profileImage');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Projeye üye ekle/çıkar
router.post('/:id/members', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Proje bulunamadı' });
    }

    const memberIndex = project.members.indexOf(req.body.memberId);
    if (memberIndex > -1) {
      project.members.splice(memberIndex, 1);
    } else {
      project.members.push(req.body.memberId);
    }

    await project.save();
    await project.populate('members', 'ad soyad email profileImage');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router; 