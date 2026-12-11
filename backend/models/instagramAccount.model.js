import mongoose from "mongoose";

const instagramAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    instagramUserId: {
      type: String,
      required: true,
      unique: true,
    },

    username: {
      type: String,
      default: "",
    },

    profilePictureUrl: {
      type: String,
      default: "",
    },

    accountType: {
      type: String,
      default: "",
    },

    followersCount: {
      type: Number,
      default: null,
    },

    mediaCount: {
      type: Number,
      default: 0,
    },

    encryptedAccessToken: {
      type: String,
      required: true,
      select: false,
    },

    tokenExpiresAt: {
      type: Date,
      default: null,
    },

    connectedAt: {
      type: Date,
      default: Date.now,
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const InstagramAccount = mongoose.model(
  "InstagramAccount",
  instagramAccountSchema
);

export default InstagramAccount;