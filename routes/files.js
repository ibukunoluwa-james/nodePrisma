const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const isAuthenticated = require("../middleware/isAuthenticated");
const { PrismaClient } = require("@prisma/client");
const path = require("path");
const fs = require("fs");
const prisma = new PrismaClient();

router.get("/upload", isAuthenticated, (req, res) => {
  res.render("upload-form"); // render upload form
});

router.post("/upload", isAuthenticated, upload.single("file"), (req, res) => {
  console.log("Uploaded file:", req.file);
  res.send("File uploaded successfully!");
});

router.get("/files/:id", isAuthenticated, async (req, res) => {
  const file = await prisma.file.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { folder: true },
  });

  if (!file || file.userId !== req.user.id) {
    return res.status(403).send("Not authorized to view this file");
  }

  // get file size from filesystem
  const stats = fs.statSync(file.path);
  const sizeInKB = (stats.size / 1024).toFixed(2);

  res.render("fileDetails", {
    file,
    size: sizeInKB,
  });
});

// DOWNLOAD file
router.get("/files/:id/download", isAuthenticated, async (req, res) => {
  const file = await prisma.file.findUnique({
    where: { id: parseInt(req.params.id) },
  });

  if (!file || file.userId !== req.user.id) {
    return res.status(403).send("Not authorized to download this file");
  }

  res.download(file.path, file.originalName); // sends file with original name
});


module.exports = router;
