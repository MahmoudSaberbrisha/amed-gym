import { useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Printer, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface InBodyInvoicePrintProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceData: {
    invoiceNumber?: string;
    invoiceDate?: string;
    invoiceTime?: string;
    customerName?: string;
    memberCode?: string;
    serviceName?: string;
    branchName?: string;
    price?: string;
    status?: string;
    notes?: string;
    isMember?: boolean;
    employeeName?: string;
  };
}

export const InBodyInvoicePrint = ({
  open,
  onOpenChange,
  invoiceData,
}: InBodyInvoicePrintProps) => {
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (componentRef.current) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        const printContent = componentRef.current.innerHTML;
        printWindow.document.write(`
          <!DOCTYPE html>
          <html dir="ltr" lang="en">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>InBody Invoice</title>
              <style>
                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                }
                body {
                  font-family: 'Arial', 'Helvetica', sans-serif;
                  padding: 10px;
                  background: white;
                  color: black;
                }
                .receipt-container {
                  max-width: 400px;
                  margin: 0 auto;
                  background: white;
                  padding: 15px;
                  border: 1px solid #ddd;
                }
                .header {
                  text-align: center;
                  border-bottom: 2px solid #000;
                  padding-bottom: 12px;
                  margin-bottom: 15px;
                }
                .logo-section {
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  gap: 10px;
                  margin-bottom: 8px;
                }
                .logo {
                  width: 50px;
                  height: 50px;
                  object-fit: contain;
                  border: 1px solid #000;
                  padding: 2px;
                }
                .company-info h1 {
                  font-size: 18px;
                  font-weight: bold;
                  margin-bottom: 2px;
                  letter-spacing: 1px;
                }
                .company-info p {
                  font-size: 10px;
                  color: #333;
                  margin: 1px 0;
                }
                .receipt-info {
                  display: flex;
                  justify-content: space-between;
                  margin-top: 8px;
                  font-size: 10px;
                }
                .receipt-title {
                  text-align: center;
                  font-size: 16px;
                  font-weight: bold;
                  margin: 12px 0;
                  text-decoration: underline;
                  letter-spacing: 0.5px;
                }
                .section {
                  margin-bottom: 12px;
                }
                .section-title {
                  font-size: 11px;
                  font-weight: bold;
                  margin-bottom: 6px;
                  border-bottom: 1px solid #000;
                  padding-bottom: 3px;
                }
                .detail-row {
                  display: flex;
                  justify-content: space-between;
                  padding: 4px 0;
                  font-size: 10px;
                  border-bottom: 1px dotted #ccc;
                }
                .detail-label {
                  font-weight: 600;
                  color: #333;
                  min-width: 45%;
                }
                .detail-value {
                  color: #000;
                  text-align: right;
                  flex: 1;
                }
                .amounts-section {
                  background: #f9f9f9;
                  padding: 10px;
                  border: 1px solid #000;
                  margin: 15px 0;
                }
                .amount-row {
                  display: flex;
                  justify-content: space-between;
                  padding: 4px 0;
                  font-size: 10px;
                }
                .amount-row.total {
                  font-size: 13px;
                  font-weight: bold;
                  border-top: 2px solid #000;
                  padding-top: 8px;
                  margin-top: 6px;
                }
                .status-badge {
                  display: inline-block;
                  padding: 2px 8px;
                  border-radius: 4px;
                  font-size: 9px;
                  font-weight: bold;
                  text-align: center;
                }
                .status-paid {
                  background: #d4edda;
                  color: #155724;
                  border: 1px solid #c3e6cb;
                }
                .status-pending {
                  background: #fff3cd;
                  color: #856404;
                  border: 1px solid #ffeaa7;
                }
                .status-cancelled {
                  background: #f8d7da;
                  color: #721c24;
                  border: 1px solid #f5c6cb;
                }
                .notes-section {
                  background: #f8f9fa;
                  padding: 8px;
                  border: 1px dashed #ccc;
                  margin: 10px 0;
                  font-size: 9px;
                }
                .signatures {
                  display: flex;
                  justify-content: space-between;
                  margin-top: 25px;
                  padding-top: 15px;
                  border-top: 1px solid #000;
                }
                .signature-box {
                  width: 48%;
                  text-align: center;
                }
                .signature-line {
                  border-top: 1px solid #000;
                  margin-top: 40px;
                  padding-top: 4px;
                  font-size: 9px;
                }
                .footer {
                  margin-top: 15px;
                  padding-top: 10px;
                  border-top: 1px solid #000;
                  text-align: center;
                }
                .footer p {
                  margin: 2px 0;
                  font-size: 9px;
                  color: #666;
                }
                @media print {
                  body {
                    padding: 0;
                  }
                  .no-print {
                    display: none;
                  }
                  .receipt-container {
                    border: none;
                    padding: 10px;
                  }
                }
              </style>
            </head>
            <body>
              ${printContent}
            </body>
          </html>
        `);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);
      }
    }
  };

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        handlePrint();
      }, 100);
    }
  }, [open]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const formatCurrency = (amount?: string | number) => {
    if (!amount) return "0.00";
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getStatusClass = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'status-paid';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-pending';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'Paid';
      case 'pending':
        return 'Pending';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Pending';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>InBody Invoice</DialogTitle>
        </DialogHeader>
        <div className="no-print flex gap-2 mb-4">
          <Button onClick={handlePrint} className="flex-1">
            <Printer className="w-4 h-4 ml-2" />
            Print
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4 ml-2" />
            Close
          </Button>
        </div>
        <div ref={componentRef} className="receipt-container bg-white text-black p-4">
          {/* Header */}
          <div className="header border-b-2 border-black pb-3 mb-4 text-center">
            <div className="logo-section flex justify-center items-center gap-3 mb-2">
              <img
                src="/logo.png"
                alt="KINGS-HUB Logo"
                className="logo w-14 h-14 object-contain border border-black p-1"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                  const parent = (e.target as HTMLElement).parentElement;
                  if (parent && !parent.querySelector(".fallback-logo")) {
                    const text = document.createElement("div");
                    text.className = "fallback-logo text-xl font-bold text-black border border-black w-14 h-14 flex items-center justify-center";
                    text.textContent = "SWAT";
                    parent.appendChild(text);
                  }
                }}
              />
              <div className="company-info">
                <h1 className="text-lg font-bold mb-1">KINGS-HUB</h1>
                <p className="text-xs text-gray-600">Sports Club</p>
                <p className="text-xs text-gray-500">InBody Services</p>
              </div>
            </div>
            <div className="receipt-info flex justify-between text-xs mt-2">
              <div>
                <p className="text-gray-600">Invoice No.</p>
                <p className="font-bold">{invoiceData.invoiceNumber || "N/A"}</p>
              </div>
              <div className="text-right">
                <p className="text-gray-600">Date</p>
                <p className="font-semibold">{formatDate(invoiceData.invoiceDate)}</p>
              </div>
            </div>
          </div>

          {/* Receipt Title */}
          <div className="receipt-title text-center text-base font-bold my-3 underline">
            INBODY SERVICE INVOICE
          </div>

          {/* Customer Information Section */}
          <div className="section mb-3">
            <div className="section-title text-xs font-bold mb-2 border-b border-black pb-1">
              CUSTOMER INFORMATION
            </div>
            <div className="detail-row flex justify-between py-1 text-xs border-b border-dotted">
              <span className="detail-label font-semibold min-w-[45%]">
                {invoiceData.isMember ? "Member Name:" : "Customer Name:"}
              </span>
              <span className="detail-value text-right flex-1">{invoiceData.customerName || "N/A"}</span>
            </div>
            {invoiceData.isMember && invoiceData.memberCode && (
              <div className="detail-row flex justify-between py-1 text-xs border-b border-dotted">
                <span className="detail-label font-semibold min-w-[45%]">Member Code:</span>
                <span className="detail-value text-right flex-1">{invoiceData.memberCode}</span>
              </div>
            )}
            <div className="detail-row flex justify-between py-1 text-xs border-b border-dotted">
              <span className="detail-label font-semibold min-w-[45%]">Time:</span>
              <span className="detail-value text-right flex-1">{invoiceData.invoiceTime || "N/A"}</span>
            </div>
          </div>

          {/* Service Details Section */}
          <div className="section mb-3">
            <div className="section-title text-xs font-bold mb-2 border-b border-black pb-1">
              SERVICE DETAILS
            </div>
            <div className="detail-row flex justify-between py-1 text-xs border-b border-dotted">
              <span className="detail-label font-semibold min-w-[45%]">Service:</span>
              <span className="detail-value text-right flex-1">{invoiceData.serviceName || "N/A"}</span>
            </div>
            <div className="detail-row flex justify-between py-1 text-xs border-b border-dotted">
              <span className="detail-label font-semibold min-w-[45%]">Branch:</span>
              <span className="detail-value text-right flex-1">{invoiceData.branchName || "N/A"}</span>
            </div>
            <div className="detail-row flex justify-between py-1 text-xs border-b border-dotted">
              <span className="detail-label font-semibold min-w-[45%]">Status:</span>
              <span className="detail-value text-right flex-1">
                <span className={`status-badge ${getStatusClass(invoiceData.status)}`}>
                  {getStatusText(invoiceData.status)}
                </span>
              </span>
            </div>
            {invoiceData.employeeName && (
              <div className="detail-row flex justify-between py-1 text-xs border-b border-dotted">
                <span className="detail-label font-semibold min-w-[45%]">Employee:</span>
                <span className="detail-value text-right flex-1">{invoiceData.employeeName}</span>
              </div>
            )}
          </div>

          {/* Amounts Section */}
          <div className="amounts-section bg-gray-50 p-3 border border-black my-4">
            <div className="section-title text-xs font-bold mb-2 border-b border-black pb-1">
              PAYMENT SUMMARY
            </div>
            <div className="amount-row flex justify-between py-1 text-xs">
              <span className="font-semibold">Service Price:</span>
              <span>{formatCurrency(invoiceData.price)} EGP</span>
            </div>
            <div className="amount-row total flex justify-between py-2 text-sm font-bold border-t-2 border-black mt-2">
              <span>Total Amount:</span>
              <span>{formatCurrency(invoiceData.price)} EGP</span>
            </div>
          </div>

          {/* Notes Section */}
          {invoiceData.notes && (
            <div className="notes-section">
              <div className="section-title text-xs font-bold mb-1">Notes:</div>
              <p className="text-gray-700">{invoiceData.notes}</p>
            </div>
          )}

          {/* Signatures */}
          <div className="signatures flex justify-between mt-6 pt-4 border-t border-black">
            <div className="signature-box w-[48%] text-center">
              <div className="signature-line border-t border-black mt-10 pt-1 text-xs">
                Reception Signature
              </div>
            </div>
            <div className="signature-box w-[48%] text-center">
              <div className="signature-line border-t border-black mt-10 pt-1 text-xs">
                Customer Signature
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="footer mt-4 pt-3 border-t border-black text-center">
            <p className="text-xs text-gray-600 mb-1">Thank you for choosing KINGS-HUB</p>
            <p className="text-xs text-gray-500">This invoice is valid as proof of payment</p>
            <p className="text-xs text-gray-500 mt-1">
              For inquiries, please contact the club management
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
