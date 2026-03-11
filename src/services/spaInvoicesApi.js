import { apiSlice } from "./apiSlice";

export const spaInvoicesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // جلب جميع فواتير SPA
    getAllSpaInvoices: builder.query({
      query: (params = {}) => {
        const cleanParams = Object.fromEntries(
          Object.entries(params).filter(([_, v]) => v !== undefined)
        );
        const queryString = new URLSearchParams(cleanParams).toString();
        return `/gym/spa-invoices${queryString ? `?${queryString}` : ''}`;
      },
      transformResponse: (response) => {
        console.log("📊 SpaInvoices API Response:", response);
        // Backend returns: { success: true, data: { invoices: [...] }, count: ... }
        if (response.success && response.data) {
          return {
            success: true,
            data: {
              invoices: Array.isArray(response.data.invoices) ? response.data.invoices : [],
            },
            count: response.count || (Array.isArray(response.data.invoices) ? response.data.invoices.length : 0),
          };
        }
        // Fallback for different response structures
        return {
          success: true,
          data: {
            invoices: Array.isArray(response.data?.invoices) ? response.data.invoices : 
                     Array.isArray(response.invoices) ? response.invoices :
                     Array.isArray(response.data) ? response.data :
                     Array.isArray(response) ? response : [],
          },
          count: response.count || 0,
        };
      },
      providesTags: ["SpaInvoice"],
    }),
    
    // جلب فاتورة محددة
    getSpaInvoiceById: builder.query({
      query: (id) => `/gym/spa-invoices/${id}`,
      providesTags: (result, error, id) => [{ type: "SpaInvoice", id }],
    }),
    
    // إنشاء فاتورة SPA جديدة
    createSpaInvoice: builder.mutation({
      query: (invoiceData) => ({
        url: "/gym/spa-invoices",
        method: "POST",
        body: invoiceData,
      }),
      invalidatesTags: ["SpaInvoice", "SpaInvoiceStats"],
    }),
    
    // تحديث فاتورة SPA
    updateSpaInvoice: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/gym/spa-invoices/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "SpaInvoice", id },
        "SpaInvoice",
        "SpaInvoiceStats",
      ],
    }),
    
    // حذف فاتورة SPA
    deleteSpaInvoice: builder.mutation({
      query: (id) => ({
        url: `/gym/spa-invoices/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["SpaInvoice", "SpaInvoiceStats"],
    }),
    
    // جلب إحصائيات فواتير SPA
    getSpaInvoiceStatistics: builder.query({
      query: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return `/gym/spa-invoices/statistics${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: ["SpaInvoiceStats"],
    }),
  }),
});

export const {
  useGetAllSpaInvoicesQuery,
  useGetSpaInvoiceByIdQuery,
  useCreateSpaInvoiceMutation,
  useUpdateSpaInvoiceMutation,
  useDeleteSpaInvoiceMutation,
  useGetSpaInvoiceStatisticsQuery,
} = spaInvoicesApi;

