import React from 'react';
import { FileText, FileSpreadsheet } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';

const ExportButtons = ({ analyticsData }) => {
  if (!analyticsData) return null;

  const exportToCSV = () => {
    const { allocation } = analyticsData;
    if (!allocation || !allocation.topHoldings || allocation.topHoldings.length === 0) {
      alert('No data to export');
      return;
    }

    const csvData = allocation.topHoldings.map(h => ({
      Symbol: h.symbol,
      Company: h.companyName || '',
      Value: h.value,
      Allocation: `${h.percentage}%`,
      'P&L': h.pnl,
      'P&L %': `${h.pnlPercentage}%`,
      Currency: h.currency,
      Shares: h.shares
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    const { summary, allocation, performance } = analyticsData;
    if (!summary) {
      alert('No data to export');
      return;
    }

    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Portfolio Analytics Report', 14, 20);
    
    // Date
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Summary
    doc.setFontSize(14);
    doc.text('Summary', 14, 45);
    doc.autoTable({
      startY: 50,
      head: [['Metric', 'Value']],
      body: [
        ['Total Value', `$${summary.totalValue?.toLocaleString() || 0}`],
        ['Total P&L', `$${summary.totalPnl?.toLocaleString() || 0}`],
        ['Return %', `${summary.returnPercentage || 0}%`],
        ['Holdings Count', summary.holdingsCount || 0],
        ['Currencies', summary.currenciesCount || 0],
        ['Brokers', summary.brokersCount || 0]
      ],
      theme: 'striped'
    });
    
    // Top Holdings
    if (allocation?.topHoldings && allocation.topHoldings.length > 0) {
      doc.setFontSize(14);
      doc.text('Top Holdings', 14, doc.lastAutoTable.finalY + 15);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Symbol', 'Company', 'Value', 'P&L %']],
        body: allocation.topHoldings.map(h => [
          h.symbol,
          h.companyName || h.symbol,
          `$${h.value?.toLocaleString() || 0}`,
          `${h.pnlPercentage || 0}%`
        ]),
        theme: 'striped'
      });
    }
    
    doc.save(`portfolio-analytics-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="flex gap-3 justify-end">
      <button
        onClick={exportToCSV}
        className="px-4 py-2 bg-accent-600 text-white rounded-lg hover:bg-accent-700 transition-colors flex items-center gap-2 shadow-sm font-medium"
      >
        <FileSpreadsheet size={16} />
        Export CSV
      </button>
      <button
        onClick={exportToPDF}
        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 shadow-sm font-medium"
      >
        <FileText size={16} />
        Export PDF
      </button>
    </div>
  );
};

export default ExportButtons;

