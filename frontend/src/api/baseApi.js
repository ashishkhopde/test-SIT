import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl: "https://test-sit-l4p5.onrender.com/api",
    credentials: "include",
  }),

  tagTypes: ["User", "Instagram", "Media"],

  endpoints: () => ({}),
});