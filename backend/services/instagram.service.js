
import axios from "axios";

const AUTHORIZE_URL =
  "https://www.instagram.com/oauth/authorize";

const TOKEN_URL =
  "https://api.instagram.com/oauth/access_token";

const GRAPH_URL =
  "https://graph.instagram.com";

// Generate authorization URL
export const getInstagramAuthUrl = (state) => {
  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID,
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
    response_type: "code",
    scope: "instagram_business_basic",
    state,
  });

  return `${AUTHORIZE_URL}?${params.toString()}`;
};

// Exchange code for short-lived token
export const getShortLivedToken = async (code) => {
  const body = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID,
    client_secret: process.env.INSTAGRAM_APP_SECRET,
    grant_type: "authorization_code",
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
    code,
  });

  const { data } = await axios.post(
    TOKEN_URL,
    body.toString(),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );

  return data;
};

// Exchange for long-lived token
export const getLongLivedToken = async (shortToken) => {
  const { data } = await axios.get(
    `${GRAPH_URL}/access_token`,
    {
      params: {
        grant_type: "ig_exchange_token",
        client_secret: process.env.INSTAGRAM_APP_SECRET,
        access_token: shortToken,
      },
    }
  );

  return data;
};

// Refresh long-lived token
export const refreshInstagramToken = async (token) => {
  const { data } = await axios.get(
    `${GRAPH_URL}/refresh_access_token`,
    {
      params: {
        grant_type: "ig_refresh_token",
        access_token: token,
      },
    }
  );

  return data;
};

// Get Instagram profile
export const getInstagramProfile = async (token) => {
  const { data } = await axios.get(
    `${GRAPH_URL}/me`,
    {
      params: {
        fields: "user_id,username,account_type,media_count",
        access_token: token,
      },
    }
  );

  return data;
};

// Get Instagram media
export const getInstagramMedia = async (token, nextUrl = null) => {
  const url = nextUrl || `${GRAPH_URL}/me/media`;

  const { data } = await axios.get(url, {
    ...(!nextUrl && {
      params: {
        fields: [
          "id",
          "caption",
          "media_type",
          "media_url",
          "thumbnail_url",
          "permalink",
          "timestamp",
        ].join(","),
        limit: 25,
        access_token: token,
      },
    }),
  });

  return data;
};
