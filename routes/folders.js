const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const upload = require("../middleware/upload");
const isAuthenticated = require("../middleware/isAuthenticated");

const prisma = new PrismaClient();

// CREATE Folder
router.post("/folders", isAuthenticated, async (req, res) => {
  const { name } = req.body;
  await prisma.folder.create({
    data: {
      name,
      userId: req.user.id,
    },
  });
  res.redirect("/folders");
});

// READ All User Folders
router.get("/folders", isAuthenticated, async (req, res) => {
  const folders = await prisma.folder.findMany({
    where: { userId: req.user.id },
    include: { files: true },
  });
  res.render("folders", { folders });
});

// UPDATE Folder
router.post("/folders/:id/edit", isAuthenticated, async (req, res) => {
  const { name } = req.body;
  await prisma.folder.update({
    where: { id: parseInt(req.params.id) },
    data: { name },
  });
  res.redirect("/folders");
});

// DELETE Folder
router.post("/folders/:id/delete", isAuthenticated, async (req, res) => {
  await prisma.folder.delete({
    where: { id: parseInt(req.params.id) },
  });
  res.redirect("/folders");
});

// UPLOAD file into a folder
router.post("/folders/:id/upload", isAuthenticated, upload.single("file"), async (req, res) => {
  const folderId = parseInt(req.params.id);
  const file = req.file;

  await prisma.file.create({
    data: {
      originalName: file.originalname,
      storedName: file.filename,
      path: file.path,
      userId: req.user.id,
      folderId: folderId,
    },
  });

  res.redirect("/folders");
});

module.exports = router;
