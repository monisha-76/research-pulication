// backend/controllers/paperController.js
const mongoose = require('mongoose');
const cloudinary = require("../utils/cloudinary");
const Paper = require("../models/Paper");

exports.uploadPaper = async (req, res) => {
  try {
    const { title, authors, department, year, file } = req.body; // file = base64 string

    if (!file) return res.status(400).json({ msg: "PDF file is required" });
    if (!title || !authors || !department || !year)
      return res.status(400).json({ msg: "All fields are required" });

    let authorsArray = authors;
    if (typeof authors === "string") {
      try {
        authorsArray = JSON.parse(authors);
      } catch {
        return res.status(400).json({ msg: "Invalid authors format" });
      }
    }
    if (!Array.isArray(authorsArray) || authorsArray.length === 0)
      return res.status(400).json({ msg: "Authors must be a non-empty array" });

    const uploadResponse = await cloudinary.uploader.upload(file, {
      folder: "research-papers",
      resource_type: "raw", // important for PDFs
    });

    const newPaper = new Paper({
      title,
      authors: authorsArray,
      department,
      year,
      pdfUrl: uploadResponse.secure_url,
      status: "approved",
      submittedBy: req.user.id,
    });

    await newPaper.save();
    res.status(201).json({ msg: "Paper uploaded successfully", paper: newPaper });
  } catch (error) {
    console.error("uploadPaper error:", error);
    res.status(500).json({ error: "Server error" });
  }
};




/**
 * Get Approved Papers
 */
exports.getMyApprovedPapers = async (req, res) => {
  try {
    const papers = await Paper.find({
      submittedBy: req.user.id,
      status: 'approved'
    })
    .sort({ createdAt: -1 })
    .populate('comments.user', 'name') // populate user with name in comments
    .lean();

    res.json(papers);
  } catch (err) {
    console.error('getMyApprovedPapers error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Add this new function to your exports in paperController.js

/**
 * Get All Approved Papers from all students
 */
exports.getAllApprovedPapers = async (req, res) => {
  try {
    const papers = await Paper.find({ status: 'approved' })
      .sort({ createdAt: -1 })
      .populate('comments.user', 'name')  // populate submitter's name (optional)
      .lean();

    res.json(papers);
  } catch (err) {
    console.error('getAllApprovedPapers error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};


/**
 * Like/Unlike a Paper
 */
exports.likePaper = async (req, res) => {
  try {
    const paperId = req.params.id;
    const userId = req.user.id;

    const paper = await Paper.findById(paperId);
    if (!paper) return res.status(404).json({ msg: 'Paper not found' });

    const already = paper.likes.find(id => id.toString() === userId);
    if (already) {
      paper.likes = paper.likes.filter(id => id.toString() !== userId);
    } else {
      paper.likes.push(userId);
    }

    await paper.save();

    res.json({ likesCount: paper.likes.length, liked: !already });
  } catch (err) {
    console.error('likePaper error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Add Comment
 */
exports.addComment = async (req, res) => {
  try {
    const paperId = req.params.id;
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ msg: 'Comment cannot be empty' });

    const paper = await Paper.findById(paperId);
    if (!paper) return res.status(404).json({ msg: 'Paper not found' });

    paper.comments.push({ user: req.user.id, text });
    await paper.save();

    const updated = await Paper.findById(paperId).populate('comments.user', 'name');
    res.json({ comments: updated.comments });
  } catch (err) {
    console.error('addComment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Get My Stats
 */
exports.getMyStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const aggregation = await Paper.aggregate([
      { $match: { submittedBy: userId } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    let total = 0, approved = 0, pending = 0;
    aggregation.forEach(g => {
      total += g.count;
      if (g._id === 'approved') approved = g.count;
      if (g._id === 'pending') pending = g.count;
    });

    res.json({ total, approved, pending });
  } catch (err) {
    console.error('getMyStats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};
