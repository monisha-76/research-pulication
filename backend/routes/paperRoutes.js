const express = require("express");
const router = express.Router();
const paperCtrl = require("../controllers/paperController");
const { verifyToken } = require("../middleware/authMiddleware");


// Existing routes
router.get("/my-approved", verifyToken, paperCtrl.getMyApprovedPapers);
router.get("/approved", verifyToken, paperCtrl.getAllApprovedPapers); router.get("/approved", verifyToken, paperCtrl.getAllApprovedPapers); 
router.post("/:id/like", verifyToken, paperCtrl.likePaper);
router.post("/:id/comment", verifyToken, paperCtrl.addComment);
router.get("/my-stats", verifyToken, paperCtrl.getMyStats);

// New upload route
router.post("/upload", verifyToken, paperCtrl.uploadPaper);
module.exports = router;
