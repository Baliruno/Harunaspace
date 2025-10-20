/**
 * Utility functions for file downloads and exports
 */

export const downloadDocument = (filename: string, content: string = "Sample document content") => {
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadReceipt = (month: string, amount: string) => {
  const receiptContent = `
RENT RECEIPT
-----------------
Month: ${month}
Amount: ${amount}
Date: ${new Date().toLocaleDateString()}
Status: Paid

Thank you for your payment!
  `;
  
  const blob = new Blob([receiptContent], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `receipt-${month.replace(/\s+/g, "-")}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToPDF = (title: string, data: any) => {
  // In production, use a library like jsPDF
  const content = `${title}\n\n${JSON.stringify(data, null, 2)}`;
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.replace(/\s+/g, "-")}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToExcel = (title: string, data: any) => {
  // In production, use a library like xlsx
  const content = `${title}\n\n${JSON.stringify(data, null, 2)}`;
  const blob = new Blob([content], { type: "application/vnd.ms-excel" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.replace(/\s+/g, "-")}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
