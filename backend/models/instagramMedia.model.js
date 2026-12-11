import mongoose from "mongoose";

const instagramMediaSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    instagramAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InstagramAccount",
      required: true,
    },

    instagramMediaId: {
      type: String,
      required: true,
    },

    caption: {
      type: String,
      default: "",
    },

    mediaType: {
      type: String,
      required: true,
    },

    mediaUrl: {
      type: String,
      default: "",
    },

    thumbnailUrl: {
      type: String,
      default: "",
    },

    permalink: {
      type: String,
      default: "",
    },

    timestamp: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

instagramMediaSchema.index(
  {
    instagramAccountId: 1,
    instagramMediaId: 1,
  },
  {
    unique: true,
  }
);

const InstagramMedia = mongoose.model(
  "InstagramMedia",
  instagramMediaSchema
);

export default InstagramMedia;