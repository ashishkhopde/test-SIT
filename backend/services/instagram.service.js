import axios from "axios";

const IG_AUTHORIZE_URL = "https://www.instagram.com/oauth/authorize";
const IG_TOKEN_URL = "https://api.instagram.com/oauth/access_token";
const IG_GRAPH_URL = "https://graph.instagram.com";

const FB_GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v22.0";
const FB_AUTHORIZE_URL = `https://www.facebook.com/${FB_GRAPH_VERSION}/dialog/oauth`;
const FB_GRAPH_URL = `https://graph.facebook.com/${FB_GRAPH_VERSION}`;

const MEDIA_FIELDS = [
  "id",
  "caption",
  "media_type",
  "media_url",
  "thumbnail_url",
  "permalink",
  "timestamp",
].join(",");

export const isUnifiedLogin = () => Boolean(process.env.INSTAGRAM_CONFIG_ID);

// Generate authorization URL
export const getInstagramAuthUrl = (state) => {
  if (!process.env.INSTAGRAM_APP_ID || !process.env.INSTAGRAM_REDIRECT_URI) {
    throw new Error("Instagram OAuth environment variables are missing");
  }

  if (isUnifiedLogin()) {
    const params = new URLSearchParams({
      client_id: process.env.INSTAGRAM_APP_ID,
      config_id: process.env.INSTAGRAM_CONFIG_ID,
      redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
      response_type: "code",
      override_default_response_type: "true",
      state,
      prompt: "login",
    });

    return `${FB_AUTHORIZE_URL}?${params.toString()}`;
  }

  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID,
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
    response_type: "code",
    scope: "instagram_business_basic",
    state,
  });

  return `${IG_AUTHORIZE_URL}?${params.toString()}`;
};

// Exchange code for short-lived token (Instagram Login)
export const getShortLivedToken = async (code) => {
  const body = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID,
    client_secret: process.env.INSTAGRAM_APP_SECRET,
    grant_type: "authorization_code",
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
    code,
  });

  const { data } = await axios.post(IG_TOKEN_URL, body.toString(), {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  return data;
};

// Exchange for long-lived token (Instagram Login)
export const getLongLivedToken = async (shortToken) => {
  const { data } = await axios.get(`${IG_GRAPH_URL}/access_token`, {
    params: {
      grant_type: "ig_exchange_token",
      client_secret: process.env.INSTAGRAM_APP_SECRET,
      access_token: shortToken,
    },
  });

  return data;
};

// Exchange OAuth code for access token (Unified Login or Instagram Login)
export const exchangeInstagramCode = async (code) => {
  if (isUnifiedLogin()) {
    const { data } = await axios.get(`${FB_GRAPH_URL}/oauth/access_token`, {
      params: {
        client_id: process.env.INSTAGRAM_APP_ID,
        client_secret: process.env.INSTAGRAM_APP_SECRET,
        redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
        code,
      },
    });

    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in ?? null,
      fallbackUserId: null,
    };
  }

  const shortToken = await getShortLivedToken(code);
  const longToken = await getLongLivedToken(shortToken.access_token);

  return {
    accessToken: longToken.access_token,
    expiresIn: longToken.expires_in ?? null,
    fallbackUserId: shortToken.user_id ? String(shortToken.user_id) : null,
  };
};

// Refresh long-lived token (Instagram Login)
export const refreshInstagramToken = async (token) => {
  const { data } = await axios.get(`${IG_GRAPH_URL}/refresh_access_token`, {
    params: {
      grant_type: "ig_refresh_token",
      access_token: token,
    },
  });

  return data;
};

// Discover shared Instagram account ID for Unified Login SUAT tokens
const discoverUnifiedIgAccountId = async (token) => {
  const discoveryErrors = [];

  const tryBusinessEdges = async (businessId) => {
    for (const edge of ["instagram_business_accounts", "instagram_accounts"]) {
      try {
        const { data: igRes } = await axios.get(
          `${FB_GRAPH_URL}/${businessId}/${edge}`,
          {
            params: {
              fields: "id",
              access_token: token,
            },
          }
        );

        if (igRes?.data?.length) {
          return igRes.data[0].id;
        }
      } catch (err) {
        discoveryErrors.push(
          `${businessId}/${edge}: ${err.response?.data?.error?.message || err.message}`
        );
      }
    }
    return null;
  };

  try {
    const { data } = await axios.get(
      `${FB_GRAPH_URL}/me/assigned_instagram_accounts`,
      {
        params: {
          fields: "id,username",
          access_token: token,
        },
      }
    );

    if (data?.data?.length) {
      return data.data[0].id;
    }
  } catch (err) {
    discoveryErrors.push(
      `me/assigned_instagram_accounts: ${err.response?.data?.error?.message || err.message}`
    );
  }

  try {
    const { data: meData } = await axios.get(`${FB_GRAPH_URL}/me`, {
      params: {
        fields: "client_business_id",
        access_token: token,
      },
    });

    if (meData?.client_business_id) {
      const igId = await tryBusinessEdges(meData.client_business_id);
      if (igId) return igId;
    }
  } catch (err) {
    discoveryErrors.push(
      `me?fields=client_business_id: ${err.response?.data?.error?.message || err.message}`
    );
  }

  try {
    const { data } = await axios.get(`${FB_GRAPH_URL}/me/accounts`, {
      params: {
        fields: "instagram_business_account{id}",
        access_token: token,
      },
    });

    const pageWithIg = data?.data?.find(
      (page) => page.instagram_business_account?.id
    );
    if (pageWithIg) {
      return pageWithIg.instagram_business_account.id;
    }
  } catch (err) {
    discoveryErrors.push(
      `me/accounts: ${err.response?.data?.error?.message || err.message}`
    );
  }

  try {
    const { data: bizRes } = await axios.get(`${FB_GRAPH_URL}/me/businesses`, {
      params: { access_token: token },
    });

    for (const biz of bizRes?.data || []) {
      const igId = await tryBusinessEdges(biz.id);
      if (igId) return igId;
    }
  } catch (err) {
    discoveryErrors.push(
      `me/businesses: ${err.response?.data?.error?.message || err.message}`
    );
  }

  throw new Error(
    `No Instagram professional account found (${discoveryErrors.join("; ") || "none shared during login"})`
  );
};

// Get Instagram profile
export const getInstagramProfile = async (token, instagramUserId = null) => {
  if (isUnifiedLogin()) {
    const igId = instagramUserId || (await discoverUnifiedIgAccountId(token));

    let data;
    try {
      ({ data } = await axios.get(`${FB_GRAPH_URL}/${igId}`, {
        params: {
          fields:
            "id,username,name,profile_picture_url,followers_count,media_count",
          access_token: token,
        },
      }));
    } catch {
      ({ data } = await axios.get(`${FB_GRAPH_URL}/${igId}`, {
        params: {
          fields: "id,username,media_count",
          access_token: token,
        },
      }));
    }

    return {
      user_id: data.id,
      username: data.username || "",
      profile_picture_url: data.profile_picture_url || "",
      account_type: "BUSINESS",
      media_count: data.media_count ?? 0,
      followers_count: data.followers_count ?? null,
    };
  }

  const { data } = await axios.get(`${IG_GRAPH_URL}/me`, {
    params: {
      fields: "user_id,username,account_type,media_count",
      access_token: token,
    },
  });

  return data;
};

const fetchMediaPage = async (token, url, isInitialRequest) => {
  const { data } = await axios.get(url, {
    ...(isInitialRequest && {
      params: {
        fields: MEDIA_FIELDS,
        limit: 50,
        access_token: token,
      },
    }),
  });

  return data;
};

// Get Instagram media
export const getInstagramMedia = async (
  token,
  nextUrl = null,
  instagramUserId = null
) => {
  const url =
    nextUrl ||
    (isUnifiedLogin()
      ? `${FB_GRAPH_URL}/${instagramUserId}/media`
      : `${IG_GRAPH_URL}/me/media`);

  return fetchMediaPage(token, url, !nextUrl);
};

// Fetch all pages for a single Graph media edge
const fetchAllPagesFromEdge = async (token, startUrl) => {
  const items = [];
  const seenUrls = new Set();
  let currentUrl = startUrl;
  let isInitialRequest = true;
  let pageCount = 0;
  const maxPages = 100;

  while (pageCount < maxPages) {
    const response = await fetchMediaPage(token, currentUrl, isInitialRequest);
    items.push(...(response?.data || []));

    const upcomingUrl = response?.paging?.next || null;
    if (!upcomingUrl || seenUrls.has(upcomingUrl)) {
      break;
    }

    seenUrls.add(upcomingUrl);
    currentUrl = upcomingUrl;
    isInitialRequest = false;
    pageCount += 1;
  }

  return items;
};

// Fetch all Instagram media pages (owned posts + accepted collab posts)
export const getAllInstagramMedia = async (token, instagramUserId = null) => {
  const mediaStartUrl = isUnifiedLogin()
    ? `${FB_GRAPH_URL}/${instagramUserId}/media`
    : `${IG_GRAPH_URL}/me/media`;

  const ownedMedia = await fetchAllPagesFromEdge(token, mediaStartUrl);
  const mediaById = new Map(ownedMedia.map((item) => [item.id, item]));

  if (isUnifiedLogin() && instagramUserId) {
    try {
      const collabMedia = await fetchAllPagesFromEdge(
        token,
        `${FB_GRAPH_URL}/${instagramUserId}/collaborative_media`
      );
      for (const item of collabMedia) {
        if (item?.id && !mediaById.has(item.id)) {
          mediaById.set(item.id, item);
        }
      }
    } catch (err) {
      console.warn(
        "Collaborative media fetch skipped:",
        err.response?.data?.error?.message || err.message
      );
    }
  }

  return Array.from(mediaById.values());
};
