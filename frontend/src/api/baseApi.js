import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://test-sit-l4p5.onrender.com/api";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    credentials: "include",
  }),

  tagTypes: ["User", "Instagram", "Media"],

  endpoints: () => ({}),
});