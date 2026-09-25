import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';
import { Button } from '../Common/Button';
import { AppIcon } from '../../design/Icons';
import { useCurrency } from '../../contexts/CurrencyContext';
import { portfolioService } from '../../services/portfolio';
import { convertMixedCurrencyTotals } from '../../utils/currencyTotals';

const ExportButtons = ({ analyticsData, currency }) => {
  const { displayCurrency: contextCurrency, convertAmount } = useCurrency();
  const displayCurrency = currency || contextCurrency;
  const [exporting, setExporting] = useState(null);
  const [exportError, setExportError] = useState(null);

  if (!analyticsData) return null;

  const loadHoldings = async () => {
    const response = await portfolioService.getPortfolio();
    const holdings = Array.isArray(response?.data) ? response.data : [];
    if (holdings.length === 0) {
      throw new Error('No holdings to export');
    }
    return holdings;
  };

  const rowsForExport = (holdings) => {
    const totals = convertMixedCurrencyTotals({
      summary: analyticsData.summary,
      allocation: analyticsData.allocation,
      displayCurrency,
      convertAmount,
    });

    const mapped = holdings.map((holding) => {
      const nativeCurrency = holding.currency || 'USD';
      const nativeValue = Number(holding.currentValue ?? holding.totalInvested) || 0;
      const invested =
        Number(holding.totalInvested) ||
        Number(holding.shares || 0) * Number(holding.averagePurchasePrice || 0);
      const pnl = holding.pnl != null ? Number(holding.pnl) : nativeValue - invested;
      const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;

      return {
        symbol: holding.symbol || '',
        company: holding.companyName || '',
        shares: Number(holding.shares) || 0,
        avgPrice: Number(holding.averagePurchasePrice) || 0,
        currentPrice: Number(holding.currentPrice) || 0,
        nativeCurrency,
        nativeValue,
        value: convertAmount(nativeValue, nativeCurrency, displayCurrency),
        invested: convertAmount(invested, nativeCurrency, displayCurrency),
        pnl: convertAmount(pnl, nativeCurrency, displayCurrency),
        pnlPct,
        broker: holding.institutionName || holding.broker || '',
      };
    });

    mapped.sort((a, b) => b.value - a.value);
    return { rows: mapped, totals };
  };

  const exportToCSV = async () => {
    setExportError(null);
    setExporting('csv');
    try {
      const holdings = await loadHoldings();
      const { rows } = rowsForExport(holdings);
      const csv = Papa.unparse(
        rows.map((row) => ({
          Symbol: row.symbol,
          Company: row.company,
          Shares: row.shares,
          'Avg Price': round(row.avgPrice),
          'Current Price': round(row.currentPrice),
          'Native Currency': row.nativeCurrency,
          'Native Value': round(row.nativeValue),
          [`Value (${displayCurrency})`]: round(row.value),
          [`Invested (${displayCurrency})`]: round(row.invested),
          [`P&L (${displayCurrency})`]: round(row.pnl),
          'P&L %': round(row.pnlPct),
          Broker: row.broker,
        }))
      );
      downloadBlob(csv, `portfolio-holdings-${today()}.csv`, 'text/csv');
    } catch (error) {
      console.error('CSV export failed:', error);
      setExportError(error.message || 'CSV export failed');
    } finally {
      setExporting(null);
    }
  };

  const exportToPDF = async () => {
    setExportError(null);
    setExporting('pdf');
    try {
      const holdings = await loadHoldings();
      const { rows, totals } = rowsForExport(holdings);
      const summary = analyticsData.summary || {};
      const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const date = new Date().toLocaleDateString();

      doc.setFontSize(16);
      doc.setTextColor(20, 22, 26);
      doc.text('Portfolio holdings', 40, 36);
      doc.setFontSize(10);
      doc.setTextColor(92, 98, 112);
      doc.text(`Generated ${date}  -  ${rows.length} holdings  -  ${displayCurrency}`, 40, 52);

      let cursorY = 66;
      autoTable(doc, {
        startY: cursorY,
        didDrawPage: (hook) => {
          if (hook.cursor?.y != null) cursorY = hook.cursor.y;
        },
        head: [['Metric', 'Value']],
        body: [
          ['Total value', pdfMoney(totals.totalValue, displayCurrency)],
          ['Total P&L', pdfMoney(totals.totalPnl, displayCurrency)],
          ['Return', `${Number(summary.returnPercentage || 0).toFixed(2)}%`],
          ['Holdings', String(rows.length)],
          ['Currencies', String(summary.currenciesCount || 0)],
          ['Brokers', String(summary.brokersCount || 0)],
        ],
        theme: 'plain',
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [24, 27, 33], textColor: 255, fontStyle: 'bold' },
        columnStyles: { 0: { cellWidth: 140 } },
      });

      autoTable(doc, {
        startY: cursorY + 18,
        head: [
          [
            'Symbol',
            'Company',
            'Shares',
            'Native',
            `Value (${displayCurrency})`,
            `P&L (${displayCurrency})`,
            'P&L %',
            'Broker',
          ],
        ],
        body: rows.map((row) => [
          row.symbol,
          row.company,
          String(row.shares),
          `${pdfMoney(row.nativeValue, row.nativeCurrency)}`,
          pdfMoney(row.value, displayCurrency),
          pdfMoney(row.pnl, displayCurrency),
          `${row.pnlPct.toFixed(2)}%`,
          row.broker,
        ]),
        theme: 'striped',
        styles: { fontSize: 8, cellPadding: 3, overflow: 'linebreak' },
        headStyles: { fillColor: [24, 27, 33], textColor: 255, fontStyle: 'bold' },
        columnStyles: {
          0: { cellWidth: 70 },
          1: { cellWidth: 130 },
          2: { cellWidth: 50, halign: 'right' },
          4: { halign: 'right' },
          5: { halign: 'right' },
          6: { halign: 'right', cellWidth: 50 },
        },
      });

      doc.save(`portfolio-holdings-${today()}.pdf`);
    } catch (error) {
      console.error('PDF export failed:', error);
      setExportError(error.message || 'PDF export failed');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-3 justify-end flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          onClick={exportToCSV}
          disabled={!!exporting}
          loading={exporting === 'csv'}
          icon={<AppIcon name="csv" size={16} />}
        >
          Export CSV
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={exportToPDF}
          disabled={!!exporting}
          loading={exporting === 'pdf'}
          icon={<AppIcon name="file" size={16} />}
        >
          Export PDF
        </Button>
      </div>
      {exportError && <p className="text-xs text-cp-loss">{exportError}</p>}
    </div>
  );
};

function today() {
  return new Date().toISOString().split('T')[0];
}

function round(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function pdfMoney(value, currency) {
  const amount = (Number(value) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount} ${currency}`;
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}

export default ExportButtons;
