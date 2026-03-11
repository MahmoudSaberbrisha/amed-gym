import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kingshub.metacodecx.com';

export const inbodyApi = createApi({
  reducerPath: 'inbodyApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: `${API_BASE_URL}/api/v1`,
    credentials: 'include',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Inbody'],
  endpoints: (builder) => ({
    getAllInbody: builder.query({
      query: (params = {}) => ({
        url: "/gym/inbody",
        params,
      }),
      providesTags: ["Inbody"],
    }),
    getInbodyById: builder.query({
      query: (id) => `/gym/inbody/${id}`,
      providesTags: (result, error, id) => [{ type: "Inbody", id }],
    }),
    createInbody: builder.mutation({
      query: (data) => ({
        url: "/gym/inbody",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Inbody"],
    }),
    updateInbody: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/gym/inbody/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Inbody", id },
        "Inbody",
      ],
    }),
    deleteInbody: builder.mutation({
      query: (id) => ({
        url: `/gym/inbody/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Inbody"],
    }),
  }),
});

export const {
  useGetAllInbodyQuery,
  useGetInbodyByIdQuery,
  useCreateInbodyMutation,
  useUpdateInbodyMutation,
  useDeleteInbodyMutation,
} = inbodyApi;

