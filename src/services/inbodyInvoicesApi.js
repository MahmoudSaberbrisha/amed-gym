import { apiSlice } from "./apiSlice";

export const inbodyInvoicesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // جلب جميع فواتير InBody
    getAllInbodyInvoices: builder.query({
      query: (params = {}) => {
        const cleanParams = Object.fromEntries(
          Object.entries(params).filter(([_, v]) => v !== undefined)
        );
        const queryString = new URLSearchParams(cleanParams).toString();
        return `/gym/inbody-invoices${queryString ? `?${queryString}` : ''}`;
      },
      transformResponse: (response) => {
        if (response.success && response.data) {
          return {
            success: true,
            data: {
              invoices: Array.isArray(response.data.invoices) ? response.data.invoices : [],
            },
            count: response.count || (Array.isArray(response.data.invoices) ? response.data.invoices.length : 0),
          };
        }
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
      providesTags: ["InbodyInvoice"],
    }),
    
    // جلب فاتورة محددة
    getInbodyInvoiceById: builder.query({
      query: (id) => `/gym/inbody-invoices/${id}`,
      providesTags: (result, error, id) => [{ type: "InbodyInvoice", id }],
    }),
    
    // إنشاء فاتورة InBody جديدة
    createInbodyInvoice: builder.mutation({
      query: (invoiceData) => ({
        url: "/gym/inbody-invoices",
        method: "POST",
        body: invoiceData,
      }),
      invalidatesTags: ["InbodyInvoice", "InbodyInvoiceStats"],
    }),
    
    // تحديث فاتورة InBody
    updateInbodyInvoice: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/gym/inbody-invoices/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "InbodyInvoice", id },
        "InbodyInvoice",
        "InbodyInvoiceStats",
      ],
    }),
    
    // حذف فاتورة InBody
    deleteInbodyInvoice: builder.mutation({
      query: (id) => ({
        url: `/gym/inbody-invoices/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["InbodyInvoice", "InbodyInvoiceStats"],
    }),
    
    // جلب إحصائيات فواتير InBody
    getInbodyInvoiceStatistics: builder.query({
      query: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return `/gym/inbody-invoices/statistics${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: ["InbodyInvoiceStats"],
    }),
  }),
});

export const {
  useGetAllInbodyInvoicesQuery,
  useGetInbodyInvoiceByIdQuery,
  useCreateInbodyInvoiceMutation,
  useUpdateInbodyInvoiceMutation,
  useDeleteInbodyInvoiceMutation,
  useGetInbodyInvoiceStatisticsQuery,
} = inbodyInvoicesApi;

