import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kingshub.metacodecx.com';

export const hallsApi = createApi({
  reducerPath: 'hallsApi',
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
  tagTypes: ['Hall', 'HallBooking'],
  endpoints: (builder) => ({
    // Halls
    getAllHalls: builder.query({
      query: (params) => ({
        url: "/gym/halls",
        params,
      }),
      providesTags: ["Hall"],
    }),
    getHallById: builder.query({
      query: (id) => `/gym/halls/${id}`,
      providesTags: (result, error, id) => [{ type: "Hall", id }],
    }),
    createHall: builder.mutation({
      query: (data) => ({
        url: "/gym/halls",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Hall"],
    }),
    updateHall: builder.mutation({
      query: ({ id, data }) => ({
        url: `/gym/halls/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Hall", id },
        "Hall",
      ],
    }),
    deleteHall: builder.mutation({
      query: (id) => ({
        url: `/gym/halls/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Hall"],
    }),
    getHallStatistics: builder.query({
      query: () => "/gym/halls/statistics",
      providesTags: ["Hall"],
    }),
    
    // Hall Bookings
    getAllHallBookings: builder.query({
      query: (params) => ({
        url: "/gym/hall-bookings",
        params,
      }),
      providesTags: ["HallBooking"],
    }),
    getHallBookingById: builder.query({
      query: (id) => `/gym/hall-bookings/${id}`,
      providesTags: (result, error, id) => [{ type: "HallBooking", id }],
    }),
    createHallBooking: builder.mutation({
      query: (data) => ({
        url: "/gym/hall-bookings",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["HallBooking", "Hall"],
    }),
    updateHallBooking: builder.mutation({
      query: ({ id, data }) => ({
        url: `/gym/hall-bookings/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "HallBooking", id },
        "HallBooking",
        "Hall",
      ],
    }),
    deleteHallBooking: builder.mutation({
      query: (id) => ({
        url: `/gym/hall-bookings/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["HallBooking", "Hall"],
    }),
    getHallBookingStatistics: builder.query({
      query: (params) => ({
        url: "/gym/hall-bookings/statistics",
        params,
      }),
      providesTags: ["HallBooking"],
    }),
  }),
});

export const {
  useGetAllHallsQuery,
  useGetHallByIdQuery,
  useCreateHallMutation,
  useUpdateHallMutation,
  useDeleteHallMutation,
  useGetHallStatisticsQuery,
  useGetAllHallBookingsQuery,
  useGetHallBookingByIdQuery,
  useCreateHallBookingMutation,
  useUpdateHallBookingMutation,
  useDeleteHallBookingMutation,
  useGetHallBookingStatisticsQuery,
} = hallsApi;

