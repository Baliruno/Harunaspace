import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import {
  aggregateRevenueByProperty,
  aggregateExpensesByCategory,
  aggregateExpensesByProperty,
  aggregatePaymentsByMethod,
  aggregatePaymentsByStatus,
  getRevenueVsExpensesByProperty,
  getTopN,
  type ChartDataItem,
  type ComparisonDataItem
} from './chartUtils';

interface FinancialReportData {
  period: string;
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  collectionRate: number;
  propertyRevenue: Array<{ property: string; amount: number; percentage: number }>;
  expensesByCategory: Array<{ category: string; amount: number; percentage: number }>;
  recentTransactions: Array<{
    date: string;
    description: string;
    type: 'revenue' | 'expense';
    amount: number;
  }>;
}

export interface DetailedPayment {
  propertyName: string;
  propertyLocation: string;
  unitNumber: string;
  unitType: string;
  tenantName: string;
  tenantPhone: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  transactionRef: string;
  status: string;
  paymentForMonth: string;
  dueDate: string;
  billingPeriod: string;
}

export interface DetailedExpense {
  propertyName: string;
  propertyLocation: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string;
  endDate: string | null;
  isRecurring: boolean;
  receiptUrl: string | null;
  createdBy: string;
  createdAt: string;
}

export interface DetailedFinancialReportData extends FinancialReportData {
  detailedPayments: DetailedPayment[];
  detailedExpenses: DetailedExpense[];
}

export const exportFinancialReportToPDF = (data: FinancialReportData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  // Helper to format currency
  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Financial Report', pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  // Period
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Period: ${data.period}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Summary Section
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Financial Summary', 20, yPos);
  yPos += 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Revenue: ${formatCurrency(data.totalRevenue)}`, 20, yPos);
  yPos += 7;
  doc.text(`Total Expenses: ${formatCurrency(data.totalExpenses)}`, 20, yPos);
  yPos += 7;
  doc.text(`Net Income: ${formatCurrency(data.netIncome)}`, 20, yPos);
  yPos += 7;
  doc.text(`Occupancy Rate: ${data.collectionRate}%`, 20, yPos);
  yPos += 15;

  // Revenue by Property
  if (data.propertyRevenue.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Revenue by Property', 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    data.propertyRevenue.forEach(item => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`${item.property}: ${formatCurrency(item.amount)} (${item.percentage}%)`, 25, yPos);
      yPos += 7;
    });
    yPos += 8;
  }

  // Expense Breakdown
  if (data.expensesByCategory.length > 0) {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Expense Breakdown', 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    data.expensesByCategory.forEach(item => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`${item.category}: ${formatCurrency(item.amount)} (${item.percentage}%)`, 25, yPos);
      yPos += 7;
    });
    yPos += 8;
  }

  // Recent Transactions
  if (data.recentTransactions.length > 0) {
    if (yPos > 200) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Recent Transactions', 20, yPos);
    yPos += 10;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    data.recentTransactions.forEach(txn => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      const type = txn.type === 'revenue' ? '+' : '-';
      doc.text(`${txn.date} | ${txn.description}`, 25, yPos);
      doc.text(`${type}${formatCurrency(txn.amount)}`, pageWidth - 60, yPos);
      yPos += 6;
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Generated on ${new Date().toLocaleDateString()} - Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Save the PDF
  doc.save(`Financial-Report-${data.period.replace(/\s+/g, '-')}.pdf`);
};

export const exportFinancialReportToExcel = (data: FinancialReportData) => {
  const workbook = XLSX.utils.book_new();

  // Helper to format currency
  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  // Summary Sheet
  const summaryData = [
    ['Financial Report'],
    ['Period:', data.period],
    [],
    ['Summary'],
    ['Total Revenue', formatCurrency(data.totalRevenue)],
    ['Total Expenses', formatCurrency(data.totalExpenses)],
    ['Net Income', formatCurrency(data.netIncome)],
    ['Occupancy Rate', `${data.collectionRate}%`],
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // Revenue by Property Sheet
  if (data.propertyRevenue.length > 0) {
    const revenueData = [
      ['Property', 'Amount', 'Percentage'],
      ...data.propertyRevenue.map(item => [
        item.property,
        formatCurrency(item.amount),
        `${item.percentage}%`
      ])
    ];
    const revenueSheet = XLSX.utils.aoa_to_sheet(revenueData);
    XLSX.utils.book_append_sheet(workbook, revenueSheet, 'Revenue by Property');
  }

  // Expense Breakdown Sheet
  if (data.expensesByCategory.length > 0) {
    const expenseData = [
      ['Category', 'Amount', 'Percentage'],
      ...data.expensesByCategory.map(item => [
        item.category,
        formatCurrency(item.amount),
        `${item.percentage}%`
      ])
    ];
    const expenseSheet = XLSX.utils.aoa_to_sheet(expenseData);
    XLSX.utils.book_append_sheet(workbook, expenseSheet, 'Expenses');
  }

  // Transactions Sheet
  if (data.recentTransactions.length > 0) {
    const transactionData = [
      ['Date', 'Description', 'Type', 'Amount'],
      ...data.recentTransactions.map(txn => [
        txn.date,
        txn.description,
        txn.type.toUpperCase(),
        formatCurrency(txn.amount)
      ])
    ];
    const transactionSheet = XLSX.utils.aoa_to_sheet(transactionData);
    XLSX.utils.book_append_sheet(workbook, transactionSheet, 'Transactions');
  }

  // Save the Excel file
  XLSX.writeFile(workbook, `Financial-Report-${data.period.replace(/\s+/g, '-')}.xlsx`);
};

// ============= DETAILED REPORT EXPORT FUNCTIONS =============

export const exportDetailedFinancialReportToPDF = (data: DetailedFinancialReportData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPos = 20;

  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  const checkPageBreak = (neededSpace: number) => {
    if (yPos + neededSpace > pageHeight - 20) {
      doc.addPage();
      yPos = 20;
      return true;
    }
    return false;
  };

  // Title Page
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Detailed Financial Report', pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`Period: ${data.period}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 20;

  // Executive Summary Box
  doc.setFillColor(240, 240, 240);
  doc.rect(15, yPos, pageWidth - 30, 50, 'F');
  yPos += 10;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Executive Summary', 20, yPos);
  yPos += 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Revenue: ${formatCurrency(data.totalRevenue)}`, 20, yPos);
  yPos += 7;
  doc.text(`Total Expenses: ${formatCurrency(data.totalExpenses)}`, 20, yPos);
  yPos += 7;
  doc.text(`Net Income: ${formatCurrency(data.netIncome)}`, 20, yPos);
  yPos += 7;
  doc.text(`Occupancy Rate: ${data.collectionRate}%`, 20, yPos);
  yPos += 20;

  // ===== VISUAL ANALYSIS SECTION =====
  // Aggregate data for charts
  const revenueByProperty = aggregateRevenueByProperty(data.detailedPayments);
  const expensesByCategory = aggregateExpensesByCategory(data.detailedExpenses);
  const expensesByProperty = aggregateExpensesByProperty(data.detailedExpenses);
  const paymentsByMethod = aggregatePaymentsByMethod(data.detailedPayments);
  const revenueVsExpenses = getRevenueVsExpensesByProperty(data.detailedPayments, data.detailedExpenses);

  // Helper function to draw a proper bar chart with axes
  const drawProperBarChart = (title: string, chartData: ChartDataItem[], startY: number, color: [number, number, number]) => {
    let y = startY;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(title, pageWidth / 2, y, { align: 'center' });
    y += 10;

    if (chartData.length === 0) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text('No data available', pageWidth / 2, y, { align: 'center' });
      return y + 10;
    }

    const topData = chartData.slice(0, 8);
    const maxValue = Math.max(...topData.map(d => d.value));
    
    const chartX = 30;
    const chartY = y + 5;
    const chartWidth = 150;
    const chartHeight = 60;
    const barWidth = chartWidth / topData.length;
    
    // Draw Y-axis
    doc.setDrawColor(100, 100, 100);
    doc.line(chartX, chartY, chartX, chartY + chartHeight);
    
    // Draw X-axis
    doc.line(chartX, chartY + chartHeight, chartX + chartWidth, chartY + chartHeight);
    
    // Y-axis label
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Amount (UGX)', chartX - 5, chartY - 3, { angle: 0 });
    
    // Draw Y-axis ticks and labels
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    for (let i = 0; i <= 4; i++) {
      const tickY = chartY + chartHeight - (i * chartHeight / 4);
      const tickValue = (maxValue / 4) * i;
      doc.line(chartX - 2, tickY, chartX, tickY);
      const valueText = tickValue >= 1000000 ? `${(tickValue / 1000000).toFixed(1)}M` : 
                       tickValue >= 1000 ? `${(tickValue / 1000).toFixed(0)}K` : tickValue.toFixed(0);
      doc.text(valueText, chartX - 4, tickY + 1, { align: 'right' });
    }
    
    // Draw bars
    doc.setFillColor(color[0], color[1], color[2]);
    topData.forEach((item, index) => {
      const barHeight = maxValue > 0 ? (item.value / maxValue) * chartHeight : 0;
      const barX = chartX + (index * barWidth) + (barWidth * 0.1);
      const barY = chartY + chartHeight - barHeight;
      const actualBarWidth = barWidth * 0.8;
      
      doc.rect(barX, barY, actualBarWidth, barHeight, 'F');
      
      // X-axis labels
      doc.setFontSize(6);
      const label = item.name.length > 12 ? item.name.substring(0, 10) + '..' : item.name;
      doc.text(label, barX + actualBarWidth / 2, chartY + chartHeight + 4, { 
        align: 'center', 
        angle: 45 
      });
    });

    return chartY + chartHeight + 15;
  };

  // Helper function to draw a proper pie chart
  const drawProperPieChart = (title: string, chartData: ChartDataItem[], startY: number) => {
    let y = startY;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(title, pageWidth / 2, y, { align: 'center' });
    y += 10;

    if (chartData.length === 0) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text('No data available', pageWidth / 2, y, { align: 'center' });
      return y + 10;
    }

    const colors: [number, number, number][] = [
      [37, 99, 235],   // Blue
      [22, 163, 74],   // Green
      [234, 88, 12],   // Orange
      [220, 38, 38],   // Red
      [168, 85, 247],  // Purple
      [245, 158, 11],  // Amber
      [14, 165, 233],  // Sky
      [236, 72, 153],  // Pink
    ];

    const centerX = 60;
    const centerY = y + 25;
    const radius = 20;
    
    // Draw pie slices
    let currentAngle = -90; // Start from top
    const topData = chartData.slice(0, 8);
    
    topData.forEach((item, index) => {
      const sliceAngle = (item.percentage / 100) * 360;
      const color = colors[index % colors.length];
      
      doc.setFillColor(color[0], color[1], color[2]);
      
      // Draw pie slice using triangular segments
      const startAngleRad = (currentAngle * Math.PI) / 180;
      const endAngleRad = ((currentAngle + sliceAngle) * Math.PI) / 180;
      
      // Draw arc approximation with lines
      const segments = Math.max(2, Math.floor(sliceAngle / 10));
      for (let i = 0; i < segments; i++) {
        const angle1 = startAngleRad + (i * (endAngleRad - startAngleRad) / segments);
        const angle2 = startAngleRad + ((i + 1) * (endAngleRad - startAngleRad) / segments);
        
        // Create triangle for this segment
        const x1 = centerX + radius * Math.cos(angle1);
        const y1 = centerY + radius * Math.sin(angle1);
        const x2 = centerX + radius * Math.cos(angle2);
        const y2 = centerY + radius * Math.sin(angle2);
        
        doc.triangle(centerX, centerY, x1, y1, x2, y2, 'F');
      }
      
      currentAngle += sliceAngle;
    });
    
    // Draw legend
    const legendX = 100;
    let legendY = y + 5;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    
    topData.forEach((item, index) => {
      const color = colors[index % colors.length];
      
      // Draw color box
      doc.setFillColor(color[0], color[1], color[2]);
      doc.rect(legendX, legendY - 3, 4, 4, 'F');
      
      // Draw label and percentage
      const label = item.name.length > 25 ? item.name.substring(0, 22) + '...' : item.name;
      doc.text(label, legendX + 6, legendY);
      doc.text(`${item.percentage}%`, legendX + 75, legendY);
      
      legendY += 6;
    });

    return Math.max(centerY + radius + 10, legendY + 5);
  };

  // Helper function to draw comparison chart
  const drawComparisonChart = (title: string, chartData: ComparisonDataItem[], startY: number) => {
    let y = startY;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(title, pageWidth / 2, y, { align: 'center' });
    y += 10;

    if (chartData.length === 0) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text('No data available', pageWidth / 2, y, { align: 'center' });
      return y + 10;
    }

    const topData = chartData.slice(0, 6);
    const maxValue = Math.max(...topData.flatMap(d => [d.revenue, d.expenses]));
    
    const chartX = 30;
    const chartY = y + 5;
    const chartWidth = 150;
    const chartHeight = 60;
    const groupWidth = chartWidth / topData.length;
    const barWidth = groupWidth / 2.5;
    
    // Draw axes
    doc.setDrawColor(100, 100, 100);
    doc.line(chartX, chartY, chartX, chartY + chartHeight);
    doc.line(chartX, chartY + chartHeight, chartX + chartWidth, chartY + chartHeight);
    
    // Y-axis label
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Amount (UGX)', chartX - 5, chartY - 3);
    
    // Y-axis ticks
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    for (let i = 0; i <= 4; i++) {
      const tickY = chartY + chartHeight - (i * chartHeight / 4);
      const tickValue = (maxValue / 4) * i;
      doc.line(chartX - 2, tickY, chartX, tickY);
      const valueText = tickValue >= 1000000 ? `${(tickValue / 1000000).toFixed(1)}M` : 
                       tickValue >= 1000 ? `${(tickValue / 1000).toFixed(0)}K` : tickValue.toFixed(0);
      doc.text(valueText, chartX - 4, tickY + 1, { align: 'right' });
    }
    
    // Draw grouped bars
    topData.forEach((item, index) => {
      const groupX = chartX + (index * groupWidth);
      
      // Revenue bar (blue)
      const revenueHeight = maxValue > 0 ? (item.revenue / maxValue) * chartHeight : 0;
      doc.setFillColor(37, 99, 235);
      doc.rect(groupX + (groupWidth * 0.1), chartY + chartHeight - revenueHeight, barWidth, revenueHeight, 'F');
      
      // Expense bar (orange)
      const expenseHeight = maxValue > 0 ? (item.expenses / maxValue) * chartHeight : 0;
      doc.setFillColor(234, 88, 12);
      doc.rect(groupX + (groupWidth * 0.1) + barWidth, chartY + chartHeight - expenseHeight, barWidth, expenseHeight, 'F');
      
      // X-axis label
      doc.setFontSize(6);
      const label = item.name.length > 10 ? item.name.substring(0, 8) + '..' : item.name;
      doc.text(label, groupX + groupWidth / 2, chartY + chartHeight + 4, { 
        align: 'center', 
        angle: 45 
      });
    });

    // Legend
    y = chartY + chartHeight + 12;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setFillColor(37, 99, 235);
    doc.rect(chartX + chartWidth / 2 - 30, y, 3, 3, 'F');
    doc.text('Revenue', chartX + chartWidth / 2 - 25, y + 2);
    doc.setFillColor(234, 88, 12);
    doc.rect(chartX + chartWidth / 2 + 5, y, 3, 3, 'F');
    doc.text('Expenses', chartX + chartWidth / 2 + 10, y + 2);

    return y + 8;
  };

  // Add visual analysis pages
  doc.addPage();
  yPos = 20;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Visual Analysis', pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Revenue Analysis Section
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(240, 249, 255);
  doc.rect(15, yPos, pageWidth - 30, 8, 'F');
  doc.text('Revenue Analysis', 20, yPos + 5);
  yPos += 12;

  yPos = drawProperBarChart('Revenue by Property', getTopN(revenueByProperty, 8), yPos, [37, 99, 235]);
  yPos += 5;
  
  if (yPos > 200) {
    doc.addPage();
    yPos = 20;
  }

  yPos = drawProperPieChart('Payment Methods Distribution', paymentsByMethod, yPos);
  
  // Expense Analysis Section
  checkPageBreak(90);
  yPos += 10;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(254, 242, 242);
  doc.rect(15, yPos, pageWidth - 30, 8, 'F');
  doc.text('Expense Analysis', 20, yPos + 5);
  yPos += 12;

  yPos = drawProperPieChart('Expenses by Category', expensesByCategory, yPos);
  yPos += 5;
  
  if (yPos > 210) {
    doc.addPage();
    yPos = 20;
  }

  yPos = drawProperBarChart('Expenses by Property', getTopN(expensesByProperty, 8), yPos, [234, 88, 12]);

  // Comparative Analysis Section
  doc.addPage();
  yPos = 20;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(240, 253, 244);
  doc.rect(15, yPos, pageWidth - 30, 8, 'F');
  doc.text('Comparative Analysis', 20, yPos + 5);
  yPos += 12;

  yPos = drawComparisonChart('Revenue vs Expenses by Property', revenueVsExpenses.slice(0, 6), yPos);
  yPos += 10;

  // Revenue Details Section
  doc.addPage();
  yPos = 20;

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Revenue Details', 20, yPos);
  yPos += 10;

  // Group payments by property
  const paymentsByProperty = new Map<string, DetailedPayment[]>();
  data.detailedPayments.forEach(payment => {
    if (!paymentsByProperty.has(payment.propertyName)) {
      paymentsByProperty.set(payment.propertyName, []);
    }
    paymentsByProperty.get(payment.propertyName)!.push(payment);
  });

  // Render each property's payments
  paymentsByProperty.forEach((payments, propertyName) => {
    checkPageBreak(30);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Property: ${propertyName}`, 20, yPos);
    yPos += 7;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    if (payments.length > 0) {
      doc.text(`Location: ${payments[0].propertyLocation}`, 20, yPos);
      yPos += 8;
    }

    // Table header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Unit', 20, yPos);
    doc.text('Tenant', 35, yPos);
    doc.text('Amount', 80, yPos);
    doc.text('Date', 110, yPos);
    doc.text('Method', 135, yPos);
    doc.text('Month', 165, yPos);
    yPos += 5;

    // Draw line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 5;

    // Table rows
    doc.setFont('helvetica', 'normal');
    let propertyTotal = 0;

    payments.forEach(payment => {
      checkPageBreak(10);

      doc.setFontSize(7);
      doc.text(payment.unitNumber.substring(0, 8), 20, yPos);
      doc.text(payment.tenantName.substring(0, 20), 35, yPos);
      doc.text(formatCurrency(payment.amount), 80, yPos);
      doc.text(payment.paymentDate.substring(0, 12), 110, yPos);
      doc.text(payment.paymentMethod.substring(0, 15), 135, yPos);
      doc.text(payment.paymentForMonth.substring(0, 10), 165, yPos);
      yPos += 6;

      propertyTotal += payment.amount;
    });

    // Property subtotal
    yPos += 2;
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`Subtotal: ${formatCurrency(propertyTotal)}`, 20, yPos);
    yPos += 12;
  });

  // Expense Details Section
  doc.addPage();
  yPos = 20;

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Expense Details', 20, yPos);
  yPos += 10;

  // Group expenses by property
  const expensesByPropertyMap = new Map<string, DetailedExpense[]>();
  data.detailedExpenses.forEach(expense => {
    if (!expensesByPropertyMap.has(expense.propertyName)) {
      expensesByPropertyMap.set(expense.propertyName, []);
    }
    expensesByPropertyMap.get(expense.propertyName)!.push(expense);
  });

  // Render each property's expenses
  expensesByPropertyMap.forEach((expenses, propertyName) => {
    checkPageBreak(30);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Property: ${propertyName}`, 20, yPos);
    yPos += 7;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    if (expenses.length > 0) {
      doc.text(`Location: ${expenses[0].propertyLocation}`, 20, yPos);
      yPos += 8;
    }

    // Table header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Category', 20, yPos);
    doc.text('Description', 55, yPos);
    doc.text('Amount', 120, yPos);
    doc.text('Date', 150, yPos);
    doc.text('Created By', 175, yPos);
    yPos += 5;

    // Draw line
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 5;

    // Table rows
    doc.setFont('helvetica', 'normal');
    let propertyTotal = 0;

    expenses.forEach(expense => {
      checkPageBreak(10);

      doc.setFontSize(7);
      doc.text(expense.category.substring(0, 15), 20, yPos);
      doc.text(expense.description.substring(0, 30), 55, yPos);
      doc.text(formatCurrency(expense.amount), 120, yPos);
      doc.text(expense.expenseDate.substring(0, 12), 150, yPos);
      doc.text(expense.createdBy.substring(0, 12), 175, yPos);
      yPos += 6;

      propertyTotal += expense.amount;
    });

    // Property subtotal
    yPos += 2;
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`Subtotal: ${formatCurrency(propertyTotal)}`, 20, yPos);
    yPos += 12;
  });

  // Add page numbers and footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Detailed Financial Report - Page ${i} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  doc.save(`Detailed-Financial-Report-${data.period.replace(/\s+/g, '-')}.pdf`);
};

export const exportDetailedFinancialReportToExcel = (data: DetailedFinancialReportData) => {
  console.log('Excel export called with data:', {
    hasDetailedPayments: !!data.detailedPayments,
    paymentsCount: data.detailedPayments?.length || 0,
    hasDetailedExpenses: !!data.detailedExpenses,
    expensesCount: data.detailedExpenses?.length || 0
  });

  const workbook = XLSX.utils.book_new();
  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  // Sheet 1: Summary
  const summaryData = [
    ['Detailed Financial Report'],
    ['Period:', data.period],
    ['Generated:', new Date().toLocaleString()],
    [],
    ['Summary'],
    ['Total Revenue', formatCurrency(data.totalRevenue)],
    ['Total Expenses', formatCurrency(data.totalExpenses)],
    ['Net Income', formatCurrency(data.netIncome)],
    ['Occupancy Rate', `${data.collectionRate}%`],
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // Sheet 1.5: Visual Analysis Data (for creating charts in Excel)
  const revenueByProperty = aggregateRevenueByProperty(data.detailedPayments);
  const expensesByCategory = aggregateExpensesByCategory(data.detailedExpenses);
  const expensesByProperty = aggregateExpensesByProperty(data.detailedExpenses);
  const paymentsByMethod = aggregatePaymentsByMethod(data.detailedPayments);
  const paymentsByStatus = aggregatePaymentsByStatus(data.detailedPayments);
  const revenueVsExpenses = getRevenueVsExpensesByProperty(data.detailedPayments, data.detailedExpenses);

  const visualAnalysisData = [
    ['DETAILED FINANCIAL REPORT - VISUAL ANALYSIS'],
    ['Period:', data.period, '', 'Generated:', new Date().toLocaleDateString()],
    [],
    ['═══════════════════════════════════════════════════════════════════'],
    [],
    ['CHART 1: REVENUE BY PROPERTY'],
    ['📊 Use this data to create a Column or Bar Chart showing revenue distribution'],
    [],
    ['Property Name', 'Amount (UGX)', 'Percentage'],
    ...revenueByProperty.map(d => [d.name, d.value, d.percentage]),
    [],
    ['Total Revenue:', revenueByProperty.reduce((sum, d) => sum + d.value, 0)],
    [],
    [],
    ['═══════════════════════════════════════════════════════════════════'],
    [],
    ['CHART 2: EXPENSES BY CATEGORY'],
    ['🥧 Use this data to create a Pie Chart showing expense breakdown'],
    [],
    ['Category', 'Amount (UGX)', 'Percentage'],
    ...expensesByCategory.map(d => [d.name, d.value, d.percentage]),
    [],
    ['Total Expenses:', expensesByCategory.reduce((sum, d) => sum + d.value, 0)],
    [],
    [],
    ['═══════════════════════════════════════════════════════════════════'],
    [],
    ['CHART 3: EXPENSES BY PROPERTY'],
    ['📊 Use this data to create a Column or Bar Chart showing expense distribution'],
    [],
    ['Property Name', 'Amount (UGX)', 'Percentage'],
    ...expensesByProperty.map(d => [d.name, d.value, d.percentage]),
    [],
    ['Total Expenses:', expensesByProperty.reduce((sum, d) => sum + d.value, 0)],
    [],
    [],
    ['═══════════════════════════════════════════════════════════════════'],
    [],
    ['CHART 4: PAYMENT METHODS DISTRIBUTION'],
    ['🥧 Use this data to create a Pie Chart showing payment method usage'],
    [],
    ['Payment Method', 'Amount (UGX)', 'Percentage'],
    ...paymentsByMethod.map(d => [d.name, d.value, d.percentage]),
    [],
    ['Total:', paymentsByMethod.reduce((sum, d) => sum + d.value, 0)],
    [],
    [],
    ['═══════════════════════════════════════════════════════════════════'],
    [],
    ['CHART 5: PAYMENT STATUS OVERVIEW'],
    ['📈 Use this data to create a Column Chart showing payment status'],
    [],
    ['Status', 'Count', 'Percentage'],
    ...paymentsByStatus.map(d => [d.name, d.value, d.percentage]),
    [],
    ['Total Payments:', paymentsByStatus.reduce((sum, d) => sum + d.value, 0)],
    [],
    [],
    ['═══════════════════════════════════════════════════════════════════'],
    [],
    ['CHART 6: REVENUE VS EXPENSES BY PROPERTY'],
    ['📊 Use this data to create a Clustered Column Chart comparing revenue and expenses'],
    [],
    ['Property Name', 'Revenue (UGX)', 'Expenses (UGX)', 'Net Income (UGX)', 'Profit Margin (%)'],
    ...revenueVsExpenses.map(d => [
      d.name, 
      d.revenue, 
      d.expenses, 
      d.netIncome,
      d.revenue > 0 ? ((d.netIncome / d.revenue) * 100).toFixed(1) : 0
    ]),
    [],
    ['Totals:', 
      revenueVsExpenses.reduce((sum, d) => sum + d.revenue, 0),
      revenueVsExpenses.reduce((sum, d) => sum + d.expenses, 0),
      revenueVsExpenses.reduce((sum, d) => sum + d.netIncome, 0),
      ''
    ],
    [],
    [],
    [],
    ['═══════════════════════════════════════════════════════════════════'],
    ['QUICK GUIDE TO CREATING CHARTS IN EXCEL'],
    ['═══════════════════════════════════════════════════════════════════'],
    [],
    ['STEP-BY-STEP INSTRUCTIONS:'],
    [],
    ['1️⃣ SELECT DATA RANGE'],
    ['   • Click and drag to select the table for the chart you want'],
    ['   • Include column headers but exclude section titles'],
    ['   • Example: For "Revenue by Property", select A9:C' + (9 + revenueByProperty.length).toString()],
    [],
    ['2️⃣ INSERT CHART'],
    ['   • Go to the "Insert" tab in the Excel ribbon'],
    ['   • Click on the chart type you want (Column, Bar, Pie, etc.)'],
    ['   • Choose your preferred chart style'],
    [],
    ['3️⃣ RECOMMENDED CHART TYPES:'],
    ['   • Revenue by Property → Column Chart or Bar Chart'],
    ['   • Expenses by Category → Pie Chart or Doughnut Chart'],
    ['   • Expenses by Property → Column Chart or Bar Chart'],
    ['   • Payment Methods → Pie Chart'],
    ['   • Payment Status → Column Chart'],
    ['   • Revenue vs Expenses → Clustered Column Chart (shows both series)'],
    [],
    ['4️⃣ CUSTOMIZE YOUR CHART'],
    ['   • Click on the chart to show Chart Tools'],
    ['   • Use "Chart Design" to change colors and style'],
    ['   • Use "Format" to adjust labels, legends, and axes'],
    ['   • Add data labels by clicking "+" next to the chart'],
    [],
    ['5️⃣ TIPS FOR BETTER CHARTS'],
    ['   • Add chart title describing what it shows'],
    ['   • Show data labels for exact values'],
    ['   • Use consistent colors across all charts'],
    ['   • For pie charts, show percentages in labels'],
    ['   • For bar/column charts, format Y-axis as currency'],
    [],
    ['💡 PRO TIP: Create all charts on a separate "Charts Dashboard" sheet for a professional report!'],
  ];

  const visualSheet = XLSX.utils.aoa_to_sheet(visualAnalysisData);
  
  // Set column widths for visual analysis sheet
  visualSheet['!cols'] = [
    { wch: 40 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 18 }
  ];

  XLSX.utils.book_append_sheet(workbook, visualSheet, 'Visual Analysis');

  // Sheet 2: Revenue Details
  const revenueDetailsData = [
    [
      'Property',
      'Location',
      'Unit #',
      'Unit Type',
      'Tenant',
      'Phone',
      'Amount',
      'Payment Date',
      'Method',
      'Transaction Ref',
      'Status',
      'For Month',
      'Due Date',
      'Billing Period'
    ],
    ...data.detailedPayments.map(p => [
      p.propertyName,
      p.propertyLocation,
      p.unitNumber,
      p.unitType,
      p.tenantName,
      p.tenantPhone,
      formatCurrency(p.amount),
      p.paymentDate,
      p.paymentMethod,
      p.transactionRef,
      p.status,
      p.paymentForMonth,
      p.dueDate,
      p.billingPeriod
    ])
  ];
  const revenueSheet = XLSX.utils.aoa_to_sheet(revenueDetailsData);
  
  // Set column widths
  revenueSheet['!cols'] = [
    { wch: 20 }, { wch: 20 }, { wch: 10 }, { wch: 12 }, { wch: 20 },
    { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 15 },
    { wch: 10 }, { wch: 12 }, { wch: 15 }, { wch: 25 }
  ];
  
  XLSX.utils.book_append_sheet(workbook, revenueSheet, 'Revenue Details');

  // Sheet 3: Expense Details
  const expenseDetailsData = [
    [
      'Property',
      'Location',
      'Category',
      'Description',
      'Amount',
      'Expense Date',
      'End Date',
      'Recurring?',
      'Receipt URL',
      'Created By',
      'Created At'
    ],
    ...data.detailedExpenses.map(e => [
      e.propertyName,
      e.propertyLocation,
      e.category,
      e.description,
      formatCurrency(e.amount),
      e.expenseDate,
      e.endDate || 'N/A',
      e.isRecurring ? 'Yes' : 'No',
      e.receiptUrl || 'N/A',
      e.createdBy,
      e.createdAt
    ])
  ];
  const expenseSheet = XLSX.utils.aoa_to_sheet(expenseDetailsData);
  
  // Set column widths
  expenseSheet['!cols'] = [
    { wch: 20 }, { wch: 20 }, { wch: 15 }, { wch: 30 }, { wch: 15 },
    { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 30 }, { wch: 20 }, { wch: 20 }
  ];
  
  XLSX.utils.book_append_sheet(workbook, expenseSheet, 'Expense Details');

  // Sheet 4: Property Summary
  const propertySummaryMap = new Map<string, { revenue: number; expenses: number }>();
  
  data.detailedPayments.forEach(p => {
    const current = propertySummaryMap.get(p.propertyName) || { revenue: 0, expenses: 0 };
    current.revenue += p.amount;
    propertySummaryMap.set(p.propertyName, current);
  });

  data.detailedExpenses.forEach(e => {
    const current = propertySummaryMap.get(e.propertyName) || { revenue: 0, expenses: 0 };
    current.expenses += e.amount;
    propertySummaryMap.set(e.propertyName, current);
  });

  const propertySummaryData = [
    ['Property', 'Total Revenue', 'Total Expenses', 'Net Income'],
    ...Array.from(propertySummaryMap.entries()).map(([property, data]) => [
      property,
      formatCurrency(data.revenue),
      formatCurrency(data.expenses),
      formatCurrency(data.revenue - data.expenses)
    ])
  ];
  const propertySummarySheet = XLSX.utils.aoa_to_sheet(propertySummaryData);
  propertySummarySheet['!cols'] = [{ wch: 25 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];
  
  XLSX.utils.book_append_sheet(workbook, propertySummarySheet, 'Property Summary');

  XLSX.writeFile(workbook, `Detailed-Financial-Report-${data.period.replace(/\s+/g, '-')}.xlsx`);
};
