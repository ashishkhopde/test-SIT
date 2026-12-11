import express from "express";

import {
  connectInstagram,
  instagramCallback,
  getProfile,
  getMedia,
  syncInstagram,
  disconnectInstagram,
} from "../controllers/instagram.controller.js";

import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

// OAuth
router.get("/connect", authMiddleware, connectInstagram);
router.get("/callback", instagramCallback);

// Instagram data
router.get("/profile", authMiddleware, getProfile);
router.get("/media", authMiddleware, getMedia);

// Actions
router.post("/sync", authMiddleware, syncInstagram);
router.delete("/disconnect", authMiddleware, disconnectInstagram);

export default router;