import { baseApi } from "./baseApi";

export const instagramApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getConnectUrl: builder.query({
      query: () => "/instagram/connect?mode=json",
    }),

    getProfile: builder.query({
      query: () => "/instagram/profile",
      providesTags: ["Instagram"],
    }),

    getMedia: builder.query({
      query: () => "/instagram/media?page=1&limit=20",
      providesTags: ["Media"],
    }),

    syncInstagram: builder.mutation({
      query: () => ({
        url: "/instagram/sync",
        method: "POST",
      }),
      invalidatesTags: ["Instagram", "Media"],
    }),

    disconnectInstagram: builder.mutation({
      query: () => ({
        url: "/instagram/disconnect",
        method: "DELETE",
      }),
      invalidatesTags: ["Instagram", "Media"],
    }),
  }),
});

export const {
  useLazyGetConnectUrlQuery,
  useGetProfileQuery,
  useGetMediaQuery,
  useSyncInstagramMutation,
  useDisconnectInstagramMutation,
} = instagramApi;