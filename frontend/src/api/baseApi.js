import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://test-sit-k14l.onrender.com/api";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
});

const SKIP_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

let refreshPromise = null;

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === "string" ? args : args?.url;

  if (
    result.error?.status === 401 &&
    !SKIP_REFRESH_PATHS.some((path) => url?.startsWith(path))
  ) {
    if (!refreshPromise) {
      refreshPromise = Promise.resolve(
        rawBaseQuery({ url: "/auth/refresh", method: "POST" }, api, extraOptions)
      ).finally(() => {
        refreshPromise = null;
      });
    }

    const refreshResult = await refreshPromise;
    if (!refreshResult.error) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: baseQueryWithReauth,

  tagTypes: ["User", "Instagram", "Media"],

  endpoints: () => ({}),
});