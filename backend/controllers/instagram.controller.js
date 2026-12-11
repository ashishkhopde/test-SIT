
import crypto from "crypto";

import OAuthState from "../models/oAuthState.model.js";
import InstagramAccount from "../models/instagramAccount.model.js";
import InstagramMedia from "../models/instagramMedia.model.js";

import {
  isUnifiedLogin,
  getInstagramAuthUrl,
  exchangeInstagramCode,
  refreshInstagramToken,
  getInstagramProfile as fetchProfile,
  getAllInstagramMedia as fetchAllMedia,
} from "../services/instagram.service.js";

import {
  encryptToken,
  decryptToken,
} from "../utils/encryption.js";

// Resolve single frontend redirect URL
const getFrontendUrl = () => {
  const raw = process.env.FRONTEND_URL || "http://localhost:5173";
  return raw.split(",")[0].trim().replace(/\/$/, "");
};

// Hash OAuth state
const hashState = (state) => {
  return crypto
    .createHash("sha256")
    .update(state)
    .digest("hex");
};

// Save media without duplicates
const saveMedia = async (media, account, userId) => {
  if (!media.length) return;

  const operations = media.map((item) => ({
    updateOne: {
      filter: {
        instagramAccountId: account._id,
        instagramMediaId: item.id,
      },

      update: {
        $set: {
          userId,
          caption: item.caption || "",
          mediaType: item.media_type,
          mediaUrl: item.media_url || "",
          thumbnailUrl: item.thumbnail_url || "",
          permalink: item.permalink || "",
          timestamp: item.timestamp
            ? new Date(item.timestamp)
            : null,
        },
      },

      upsert: true,
    },
  }));

  await InstagramMedia.bulkWrite(operations);
};

// CONNECT INSTAGRAM
export const connectInstagram = async (req, res) => {
  try {
    const state = crypto.randomBytes(32).toString("hex");

    await OAuthState.create({
      stateHash: hashState(state),
      userId: req.user.id,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const authUrl = getInstagramAuthUrl(state);

    if (req.query.mode === "json") {
      return res.status(200).json({
        success: true,
        url: authUrl,
      });
    }

    return res.redirect(authUrl);
  } catch (error) {
    console.error("Connect Instagram:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to connect Instagram",
    });
  }
};

// INSTAGRAM CALLBACK
export const instagramCallback = async (req, res) => {
  const frontendUrl = getFrontendUrl();

  try {
    const { code, state, error } = req.query;

    if (error) {
      return res.redirect(
        `${frontendUrl}/dashboard?instagram=denied`
      );
    }

    if (
      !code ||
      !state ||
      typeof code !== "string" ||
      typeof state !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid OAuth callback",
      });
    }

    // Validate OAuth state
    const oauthState = await OAuthState.findOneAndDelete({
      stateHash: hashState(state),
      expiresAt: { $gt: new Date() },
    });

    if (!oauthState) {
      return res.status(403).json({
        success: false,
        message: "Invalid or expired OAuth state",
      });
    }

    // Exchange OAuth code for access token
    const { accessToken, expiresIn, fallbackUserId } =
      await exchangeInstagramCode(code);

    // Fetch Instagram profile
    const profile = await fetchProfile(accessToken);

    const instagramUserId =
      profile.user_id || profile.id || fallbackUserId;

    if (!instagramUserId) {
      throw new Error("Instagram user ID missing");
    }

    // Encrypt Instagram token
    const encryptedToken = encryptToken(accessToken);

    // Save Instagram account
    const account = await InstagramAccount.findOneAndUpdate(
      {
        userId: oauthState.userId,
      },
      {
        $set: {
          instagramUserId,
          username: profile.username,
          profilePictureUrl: profile.profile_picture_url || "",
          accountType: profile.account_type || "",
          mediaCount: profile.media_count || 0,
          followersCount: profile.followers_count ?? null,
          encryptedAccessToken: encryptedToken,
          tokenExpiresAt: expiresIn
            ? new Date(Date.now() + expiresIn * 1000)
            : null,
          connectedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    // Fetch all pages of media
    const allMedia = await fetchAllMedia(accessToken, instagramUserId);

    await saveMedia(allMedia, account, oauthState.userId);

    account.lastSyncedAt = new Date();
    await account.save();

    return res.redirect(
      `${frontendUrl}/dashboard?instagram=connected`
    );
  } catch (error) {
    const reason =
      error.response?.data?.error?.message ||
      error.response?.data?.error_description ||
      error.response?.data?.message ||
      error.message ||
      "Unknown error";

    console.error(
      "Instagram Callback:",
      error.response?.data || error.message
    );

    return res.redirect(
      `${frontendUrl}/dashboard?instagram=failed&reason=${encodeURIComponent(reason)}`
    );
  }
};

// GET INSTAGRAM PROFILE
export const getProfile = async (req, res) => {
  try {
    const account = await InstagramAccount.findOne({
      userId: req.user.id,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Instagram account not connected",
      });
    }

    return res.status(200).json({
      success: true,
      data: account,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to get profile",
    });
  }
};

// GET INSTAGRAM MEDIA
export const getMedia = async (req, res) => {
  try {
    const fetchAll = req.query.limit === "all";
    const page = fetchAll ? 1 : Math.max(1, Number(req.query.page) || 1);
    const limit = fetchAll
      ? 0
      : Math.min(200, Math.max(1, Number(req.query.limit) || 50));

    const account = await InstagramAccount.findOne({
      userId: req.user.id,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Instagram account not connected",
      });
    }

    const filter = {
      userId: req.user.id,
      instagramAccountId: account._id,
    };

    const mediaQuery = InstagramMedia.find(filter).sort({ timestamp: -1 });
    if (!fetchAll) {
      mediaQuery.skip((page - 1) * limit).limit(limit);
    }

    const [media, total] = await Promise.all([
      mediaQuery,
      InstagramMedia.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        media,
        pagination: {
          page,
          limit: fetchAll ? total : limit,
          total,
          totalPages: fetchAll ? 1 : Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to get media",
    });
  }
};

// SYNC INSTAGRAM DATA
export const syncInstagram = async (req, res) => {
  try {
    const account = await InstagramAccount.findOne({
      userId: req.user.id,
    }).select("+encryptedAccessToken");

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Instagram account not connected",
      });
    }

    let accessToken = decryptToken(
      account.encryptedAccessToken
    );

    // Refresh token if it is close to expiry (Instagram Login flow only)
    if (
      !isUnifiedLogin() &&
      account.tokenExpiresAt &&
      account.tokenExpiresAt.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000
    ) {
      const refreshed = await refreshInstagramToken(accessToken);

      accessToken = refreshed.access_token;

      account.encryptedAccessToken = encryptToken(accessToken);

      account.tokenExpiresAt = refreshed.expires_in
        ? new Date(Date.now() + refreshed.expires_in * 1000)
        : null;
    }

    const [profile, allMedia] = await Promise.all([
      fetchProfile(accessToken, account.instagramUserId),
      fetchAllMedia(accessToken, account.instagramUserId),
    ]);

    account.username = profile.username;
    account.profilePictureUrl =
      profile.profile_picture_url || account.profilePictureUrl || "";
    account.accountType = profile.account_type || "";
    account.mediaCount = profile.media_count || 0;
    account.followersCount = profile.followers_count ?? null;
    account.lastSyncedAt = new Date();

    await account.save();

    await saveMedia(allMedia, account, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Instagram data synchronized",
      data: {
        username: account.username,
        mediaSynced: allMedia.length,
        lastSyncedAt: account.lastSyncedAt,
      },
    });
  } catch (error) {
    console.error(
      "Instagram Sync:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "Instagram synchronization failed",
    });
  }
};

// DISCONNECT INSTAGRAM
export const disconnectInstagram = async (req, res) => {
  try {
    const account = await InstagramAccount.findOneAndDelete({
      userId: req.user.id,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Instagram account not connected",
      });
    }

    await InstagramMedia.deleteMany({
      userId: req.user.id,
      instagramAccountId: account._id,
    });

    return res.status(200).json({
      success: true,
      message: "Instagram disconnected successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to disconnect Instagram",
    });
  }
};
