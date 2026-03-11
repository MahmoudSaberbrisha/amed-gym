import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Custom base query for subscription categories
const subscriptionCategoriesBaseQuery = fetchBaseQuery({
  baseUrl: import.meta?.env?.VITE_API_BASE_URL || "https://kingshub.metacodecx.com",
  prepareHeaders: (headers) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

export const subscriptionCategoriesApi = createApi({
  reducerPath: "subscriptionCategoriesApi",
  baseQuery: subscriptionCategoriesBaseQuery,
  tagTypes: ['Category'],
  endpoints: (builder) => ({
    // الحصول على جميع الفئات (شجرة هرمية)
    getAllCategories: builder.query({
      query: () => '/api/v1/subscription-categories',
      providesTags: ['Category'],
    }),

    // الحصول على الفئات الرئيسية فقط
    getRootCategories: builder.query({
      query: () => '/api/v1/subscription-categories/root',
      providesTags: ['Category'],
    }),

    // الحصول على الفئات الفرعية لفئة معينة
    getCategoryChildren: builder.query({
      query: (parentId) => `/api/v1/subscription-categories/${parentId}/children`,
      providesTags: ['Category'],
    }),

    // الحصول على فئة محددة
    getCategoryById: builder.query({
      query: (id) => `/api/v1/subscription-categories/${id}`,
      providesTags: ['Category'],
    }),

    // الحصول على مسار فئة كامل
    getCategoryPath: builder.query({
      query: (id) => `/api/v1/subscription-categories/${id}/path`,
      providesTags: ['Category'],
    }),

    // الحصول على إحصائيات الفئات
    getCategoriesStats: builder.query({
      query: () => '/api/v1/subscription-categories/stats',
      providesTags: ['Category'],
    }),

    // إنشاء فئة جديدة
    createCategory: builder.mutation({
      query: (categoryData) => ({
        url: '/api/v1/subscription-categories',
        method: 'POST',
        body: categoryData,
      }),
      invalidatesTags: ['Category'],
    }),

    // تحديث فئة موجودة
    updateCategory: builder.mutation({
      query: ({ id, ...categoryData }) => ({
        url: `/api/v1/subscription-categories/${id}`,
        method: 'PUT',
        body: categoryData,
      }),
      invalidatesTags: ['Category'],
    }),

    // حذف فئة
    deleteCategory: builder.mutation({
      query: (id) => ({
        url: `/api/v1/subscription-categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Category'],
    }),
  }),
});

export const {
  useGetAllCategoriesQuery,
  useGetRootCategoriesQuery,
  useGetCategoryChildrenQuery,
  useGetCategoryByIdQuery,
  useGetCategoryPathQuery,
  useGetCategoriesStatsQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = subscriptionCategoriesApi;
