const router = require("express").Router();

const Comment = require("../models/Comment.model");
const Build = require("../models/Build.model");

const { verifyToken } = require("../middlewares/auth.middlewares");

// GET --> "/api/comments?build=ID" (comentarios de una build)
router.get("/", async (req, res) => {
  const { build } = req.query;

  if (!build) {
    res.status(400).json({ message: "Build id is required" });
    return;
  }

  const comments = await Comment.find({ build: build })
    .populate("author", "username")
    .sort({ createdAt: -1 }); // ordenar por orden de creacion, los ultimos comentarios saldran los primeros (como mas recientes)

  res.status(200).json(comments);
});

// POST --> "/api/comments" (crear un comentario)
router.post("/", verifyToken, async (req, res) => {
  if (!req.body) {
    res.status(400).json({ message: "Body not received" });
    return;
  }

  const { text, build } = req.body;

  if (!text || !build) {
    res.status(400).json({ message: "Text and build are required" });
    return;
  }

  // La build tiene que existir
  const foundBuild = await Build.findById(build);
  if (!foundBuild) {
    res.status(404).json({ message: "Build not found" });
    return;
  }

  const newComment = await Comment.create({
    text: text,
    build: build,
    author: req.payload._id
  });

  res.status(201).json(newComment);
});

// PUT --> "/api/comments/:commentId" (editar un comentario)
router.put("/:commentId", verifyToken, async (req, res) => {
  if (!req.body) {
    res.status(400).json({ message: "Body not received" });
    return;
  }

  const { commentId } = req.params;
  const { text } = req.body;

  if (!text) {
    res.status(400).json({ message: "Text is required" });
    return;
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    res.status(404).json({ message: "Comment not found" });
    return;
  }

  // Solo el autor puede editarlo
  if (comment.author.toString() !== req.payload._id) {
    res.status(403).json({ message: "You can only edit your own comments" });
    return;
  }

  await Comment.findByIdAndUpdate(commentId, { text: text });

  res.status(200).json({ message: "Comment updated" });
});

// DELETE --> "/api/comments/:commentId" (borrar un comentario)
router.delete("/:commentId", verifyToken, async (req, res) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);
  if (!comment) {
    res.status(404).json({ message: "Comment not found" });
    return;
  }

  // Puede borrarlo el autor o la admin (moderación)
  const isAuthor = comment.author.toString() === req.payload._id;
  const isAdmin = req.payload.role === "admin";

  if (!isAuthor && !isAdmin) {
    res.status(403).json({ message: "You can only delete your own comments" });
    return;
  }

  await Comment.findByIdAndDelete(commentId);

  res.status(200).json({ message: "Comment deleted" });
});

module.exports = router;