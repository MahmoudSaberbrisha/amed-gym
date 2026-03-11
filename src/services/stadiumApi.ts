import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const stadiumApi = createApi({
  reducerPath: 'stadiumApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/stadium',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Stadium', 'Coach', 'Subscription', 'StadiumSpace', 'Booking'],
  endpoints: (builder) => ({
    // Stadium endpoints
    getStadiums: builder.query({
      query: (params = {}) => ({
        url: '',
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          search: params.search,
          status: params.status,
          type: params.type,
        },
      }),
      providesTags: ['Stadium'],
      transformResponse: (response: any) => ({
        stadiums: response.data?.stadiums || [],
        totalCount: response.data?.pagination?.totalCount || 0,
        totalPages: response.data?.pagination?.totalPages || 0,
        currentPage: response.data?.pagination?.currentPage || 1,
      }),
    }),

    getStadium: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Stadium', id }],
      transformResponse: (response: any) => response.data?.stadium,
    }),

    createStadium: builder.mutation({
      query: (stadiumData) => ({
        url: '',
        method: 'POST',
        body: stadiumData,
      }),
      invalidatesTags: ['Stadium'],
      transformResponse: (response: any) => response.data?.stadium,
    }),

    updateStadium: builder.mutation({
      query: ({ id, ...stadiumData }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: stadiumData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Stadium', id }],
      transformResponse: (response: any) => response.data?.stadium,
    }),

    deleteStadium: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Stadium'],
    }),

    // Coach endpoints
    getCoaches: builder.query({
      query: (params = {}) => ({
        url: '/coaches',
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          search: params.search,
          status: params.status,
          specialization: params.specialization,
        },
      }),
      providesTags: ['Coach'],
      transformResponse: (response: any) => ({
        coaches: response.data?.coaches || [],
        totalCount: response.data?.pagination?.totalCount || 0,
        totalPages: response.data?.pagination?.totalPages || 0,
        currentPage: response.data?.pagination?.currentPage || 1,
      }),
    }),

    getCoach: builder.query({
      query: (id) => `/coaches/${id}`,
      providesTags: (result, error, id) => [{ type: 'Coach', id }],
      transformResponse: (response: any) => response.data?.coach,
    }),

    createCoach: builder.mutation({
      query: (coachData) => ({
        url: '/coaches',
        method: 'POST',
        body: coachData,
      }),
      invalidatesTags: ['Coach'],
      transformResponse: (response: any) => response.data?.coach,
    }),

    updateCoach: builder.mutation({
      query: ({ id, ...coachData }) => ({
        url: `/coaches/${id}`,
        method: 'PATCH',
        body: coachData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Coach', id }],
      transformResponse: (response: any) => response.data?.coach,
    }),

    deleteCoach: builder.mutation({
      query: (id) => ({
        url: `/coaches/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Coach'],
    }),

    // Subscription endpoints
    getSubscriptions: builder.query({
      query: (params = {}) => ({
        url: '/subscriptions',
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          search: params.search,
          status: params.status,
          type: params.type,
          customerId: params.customerId,
          stadiumId: params.stadiumId,
        },
      }),
      providesTags: ['Subscription'],
      transformResponse: (response: any) => ({
        subscriptions: response.data?.subscriptions || [],
        totalCount: response.data?.pagination?.totalCount || 0,
        totalPages: response.data?.pagination?.totalPages || 0,
        currentPage: response.data?.pagination?.currentPage || 1,
      }),
    }),

    getSubscription: builder.query({
      query: (id) => `/subscriptions/${id}`,
      providesTags: (result, error, id) => [{ type: 'Subscription', id }],
      transformResponse: (response: any) => response.data?.subscription,
    }),

    createSubscription: builder.mutation({
      query: (subscriptionData) => ({
        url: '/subscriptions',
        method: 'POST',
        body: subscriptionData,
      }),
      invalidatesTags: ['Subscription'],
      transformResponse: (response: any) => response.data?.subscription,
    }),

    updateSubscription: builder.mutation({
      query: ({ id, ...subscriptionData }) => ({
        url: `/subscriptions/${id}`,
        method: 'PATCH',
        body: subscriptionData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Subscription', id }],
      transformResponse: (response: any) => response.data?.subscription,
    }),

    deleteSubscription: builder.mutation({
      query: (id) => ({
        url: `/subscriptions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Subscription'],
    }),

    // Availability check
    checkAvailability: builder.query({
      query: ({ stadiumId, date, startTime, endTime }) => ({
        url: '/availability/check',
        params: {
          stadiumId,
          date,
          startTime,
          endTime,
        },
      }),
      transformResponse: (response: any) => response.data,
    }),

    // Dashboard statistics
    getStadiumStats: builder.query({
      query: (params = {}) => ({
        url: '/stats',
        params: {
          period: params.period || 'month',
          stadiumId: params.stadiumId,
        },
      }),
      transformResponse: (response: any) => response.data,
    }),
  }),
});

export const {
  // Stadium
  useGetStadiumsQuery,
  useGetStadiumQuery,
  useCreateStadiumMutation,
  useUpdateStadiumMutation,
  useDeleteStadiumMutation,
  
  // Coach
  useGetCoachesQuery,
  useGetCoachQuery,
  useCreateCoachMutation,
  useUpdateCoachMutation,
  useDeleteCoachMutation,
  
  // Subscription
  useGetSubscriptionsQuery,
  useGetSubscriptionQuery,
  useCreateSubscriptionMutation,
  useUpdateSubscriptionMutation,
  useDeleteSubscriptionMutation,
  
  // Utility
  useCheckAvailabilityQuery,
  useGetStadiumStatsQuery,
} = stadiumApi;
