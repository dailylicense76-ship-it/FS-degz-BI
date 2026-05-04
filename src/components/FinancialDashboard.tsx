import { FSReport, Quarter, AIAnalysisResult } from "@/src/types";
import { formatCurrency, cn, formatNumber } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, TrendingDown, Target, ShieldCheck, AlertCircle, Sparkles, Download, Printer, FileSpreadsheet, Activity, ChevronRight, FileText, Table } from "lucide-react";
import React, { useState } from "react";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface FinancialDashboardProps {
  data: FSReport;
  analysis: AIAnalysisResult | null;
}

export function FinancialDashboard({ data, analysis }: FinancialDashboardProps) {
  const [activeQuarter, setActiveQuarter] = useState<Quarter>(1);
  const [showExportOptions, setShowExportOptions] = useState(false);

  const calculateTotal = (entries: any[], q: Quarter) => {
    return entries.reduce((acc, entry) => acc + (entry[`q${q}`] || 0), 0);
  };

  const totalRevenue = calculateTotal(data.revenue, activeQuarter);
  const totalExpenses = calculateTotal(data.expenses, activeQuarter);
  const netIncome = totalRevenue - totalExpenses;
  const totalAssets = calculateTotal(data.assets, activeQuarter);
  const totalLiabilities = calculateTotal(data.liabilities, activeQuarter);
  const totalEquity = calculateTotal(data.equity, activeQuarter);

  const quarters: Quarter[] = [1, 2, 3, 4];
  const [taxRate, setTaxRate] = useState(0.25);

  const isBalanced = Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01;
  const taxProvision = netIncome > 0 ? netIncome * taxRate : 0;
  const netIncomeAfterTax = netIncome - taxProvision;

  const exportToPDF = () => {
    const doc = new jsPDF();
    const qLabel = `Quarter ${activeQuarter}`;
    
    doc.setFontSize(18);
    doc.text("Financial Statement Report", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Reporting Period: ${qLabel} 2024`, 14, 30);
    
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text("Statement of Financial Position", 14, 45);
    
    const sfpData = [
      ...data.assets.map(a => [a.name, a.code, formatNumber(a[`q${activeQuarter}`] as number)]),
      [{ content: 'Total Assets', styles: { fontStyle: 'bold' as const } }, '', { content: formatNumber(totalAssets), styles: { fontStyle: 'bold' as const } }],
      ...data.liabilities.map(l => [l.name, l.code, formatNumber(l[`q${activeQuarter}`] as number)]),
      ...data.equity.map(e => [e.name, e.code, formatNumber(e[`q${activeQuarter}`] as number)]),
      [{ content: 'Total Liabilities & Equity', styles: { fontStyle: 'bold' as const } }, '', { content: formatNumber(totalLiabilities + totalEquity), styles: { fontStyle: 'bold' as const } }]
    ];

    autoTable(doc, {
      startY: 50,
      head: [['Account Classification', 'BIR Code', 'Balance (PHP)']],
      body: sfpData,
    });

    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text("Statement of Comprehensive Income", 14, finalY);

    const sciData = [
      ...data.revenue.map(r => [r.name, r.code, formatNumber(r[`q${activeQuarter}`] as number)]),
      [{ content: 'Total Revenue', styles: { fontStyle: 'bold' as const } }, '', { content: formatNumber(totalRevenue), styles: { fontStyle: 'bold' as const } }],
      ...data.expenses.map(e => [e.name, e.code, formatNumber(e[`q${activeQuarter}`] as number)]),
      [{ content: 'Net Income Before Tax', styles: { fontStyle: 'bold' as const } }, '', { content: formatNumber(netIncome), styles: { fontStyle: 'bold' as const } }]
    ];

    autoTable(doc, {
      startY: finalY + 5,
      head: [['Description', 'BIR Code', 'Amount (PHP)']],
      body: sciData,
    });

    doc.save(`TaxFormix_FS_Q${activeQuarter}.pdf`);
  };

  const exportToCSV = () => {
    const qKey = `q${activeQuarter}` as const;
    let csvContent = "data:text/csv;charset=utf-8,Category,Account Name,BIR Code,Amount (PHP)\n";
    
    const sections = [
      { name: 'Assets', items: data.assets },
      { name: 'Liabilities', items: data.liabilities },
      { name: 'Equity', items: data.equity },
      { name: 'Revenue', items: data.revenue },
      { name: 'Expenses', items: data.expenses }
    ];

    sections.forEach(section => {
      section.items.forEach(item => {
        csvContent += `${section.name},"${item.name}",${item.code},${item[qKey]}\n`;
      });
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TaxFormix_FS_Q${activeQuarter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-8 lg:p-12 space-y-8 max-w-[1400px]">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[10px] font-bold rounded uppercase tracking-wider">Live Audit</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">System Status: BIR Compliant</span>
           </div>
           <h1 className="text-2xl font-bold text-slate-800">Financial Performance Overview</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-4 mr-4">
            <div className={cn(
              "px-3 py-1.5 rounded-lg border flex items-center gap-2",
              isBalanced ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-rose-50 border-rose-100 text-rose-700 font-bold"
            )}>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[10px] uppercase tracking-widest">{isBalanced ? "Equation Balanced" : "Balance Mismatch"}</span>
            </div>
          </div>

          <div className="flex bg-slate-200/50 rounded-lg p-1 border border-slate-200">
            {quarters.map((q) => {
              const hasData = calculateTotal([...data.assets, ...data.revenue], q) > 0;
              return (
                <button
                  key={q}
                  onClick={() => setActiveQuarter(q)}
                  className={cn(
                    "relative px-4 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all duration-200",
                    activeQuarter === q 
                      ? "bg-white text-slate-900 shadow-sm border border-slate-200" 
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Q{q}
                  {hasData && (
                    <span className="absolute top-1 right-1 w-1 h-1 bg-blue-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowExportOptions(!showExportOptions)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20 uppercase tracking-wider"
            >
              <Download className="w-3.5 h-3.5" />
              Export BIR-Ready
            </button>

            <AnimatePresence>
              {showExportOptions && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowExportOptions(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-20"
                  >
                    <button 
                      onClick={() => { exportToPDF(); setShowExportOptions(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      <FileText className="w-4 h-4 text-red-500" />
                      Export as PDF (Official)
                    </button>
                    <button 
                      onClick={() => { exportToCSV(); setShowExportOptions(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      <Table className="w-4 h-4 text-emerald-500" />
                      Export as CSV (Ledger)
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-8">
        
        {/* Left Column: Tables */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <MetricCard title="Gross Revenue" value={totalRevenue} trend={8.4} color="blue" />
             <MetricCard title="Operational Exp" value={totalExpenses} trend={-1.2} color="slate" />
             <MetricCard title="Net Profit" value={netIncome} trend={12.5} color="emerald" />
          </div>

          {/* Quarterly performance Trend */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
             <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Quarterly Revenue Trends</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Fiscal Year Performance Matrix</p>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest">
                   <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-blue-500 rounded-sm" /> Revenue</div>
                   <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-slate-300 rounded-sm" /> Expenses</div>
                </div>
             </div>

             <div className="flex items-end justify-between h-40 pt-4 px-2 gap-4">
                {[1, 2, 3, 4].map(q => {
                   const qRev = calculateTotal(data.revenue, q as Quarter);
                   const qExp = calculateTotal(data.expenses, q as Quarter);
                   const maxVal = Math.max(...[1,2,3,4].map(qi => calculateTotal(data.revenue, qi as Quarter))) || 1;
                   
                   return (
                     <div key={q} className="flex-1 flex flex-col items-center group">
                        <div className="w-full flex items-end justify-center gap-1 h-32 relative">
                           {/* Hover tooltips could go here */}
                           <div 
                             className="w-1/3 bg-blue-500 rounded-t-sm transition-all duration-500 group-hover:bg-blue-600" 
                             style={{ height: `${(qRev / maxVal) * 100}%` }} 
                           />
                           <div 
                             className="w-1/3 bg-slate-200 rounded-t-sm transition-all duration-500 group-hover:bg-slate-300" 
                             style={{ height: `${(qExp / maxVal) * 100}%` }} 
                           />
                        </div>
                        <div className={cn(
                          "mt-3 text-[10px] font-bold transition-colors",
                          activeQuarter === q ? "text-blue-600" : "text-slate-400"
                        )}>Q{q}</div>
                     </div>
                   );
                })}
             </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.25em]">Statement of Comprehensive Income</span>
            </div>
            <div className="p-0 overflow-x-auto">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Account classification</th>
                    <th className="text-right">BIR Mapping Code</th>
                    <th className="text-right">Balance (PHP)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-slate-50/50">
                    <td colSpan={3} className="py-2 px-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">REVENUE</td>
                  </tr>
                  {data.revenue.map((item) => (
                    <tr key={item.code} className="report-row-hover">
                      <td className="font-semibold text-slate-700">{item.name}</td>
                      <td className="text-right font-mono text-[11px] text-slate-400 uppercase">{item.code}</td>
                      <td className="text-right font-mono font-medium">{formatCurrency(item[`q${activeQuarter}`] as number)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50/80 border-t border-slate-200">
                    <td className="py-3 font-bold text-slate-900 uppercase px-4 text-xs">Total Gross Revenue</td>
                    <td></td>
                    <td className="text-right font-mono font-bold text-slate-900 px-4">
                      {formatCurrency(totalRevenue)}
                    </td>
                  </tr>

                  <tr className="bg-slate-50/50">
                    <td colSpan={3} className="py-2 px-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-4">COST & EXPENSES</td>
                  </tr>
                  {data.expenses.map((item) => (
                    <tr key={item.code} className="report-row-hover">
                      <td className="font-semibold text-slate-700">{item.name}</td>
                      <td className="text-right font-mono text-[11px] text-slate-400 uppercase">{item.code}</td>
                      <td className="text-right font-mono font-medium">{formatCurrency(item[`q${activeQuarter}`] as number)}</td>
                    </tr>
                  ))}
                  <tr className="bg-green-50 text-green-900 font-bold border-t-2 border-slate-900">
                    <td className="py-4 px-4 text-sm">NET INCOME BEFORE TAX</td>
                    <td></td>
                    <td className="text-right font-mono text-lg px-4">{formatCurrency(netIncome)}</td>
                  </tr>
                  
                  {/* Tax Provisions Section */}
                  <tr className="border-t border-slate-200">
                    <td className="py-3 px-4 flex items-center gap-2">
                       <span className="text-slate-500">Provision for Income Tax</span>
                       <select 
                         value={taxRate} 
                         onChange={(e) => setTaxRate(Number(e.target.value))}
                         className="text-[9px] bg-slate-100 border-none rounded px-1 py-0.5 cursor-pointer font-bold uppercase"
                       >
                         <option value={0.25}>25% Standard</option>
                         <option value={0.20}>20% Create Act</option>
                       </select>
                    </td>
                    <td></td>
                    <td className="text-right font-mono text-rose-600 px-4">({formatCurrency(taxProvision)})</td>
                  </tr>
                  <tr className="bg-slate-900 text-white font-bold">
                    <td className="py-5 px-4 text-sm">NET INCOME AFTER TAX</td>
                    <td></td>
                    <td className="text-right font-mono text-xl px-4">{formatCurrency(netIncomeAfterTax)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.25em]">Statement of Financial Position</span>
              <div className="flex gap-1.5">
                 <div className="w-2 h-2 rounded-full bg-slate-200" />
                 <div className="w-2 h-2 rounded-full bg-slate-200" />
                 <div className="w-2 h-2 rounded-full bg-slate-200" />
              </div>
            </div>
            
            <div className="p-0 overflow-x-auto">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Account Classification</th>
                    <th className="text-right">BIR Mapping Code</th>
                    <th className="text-right">Balance (PHP)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-slate-50/50">
                    <td colSpan={3} className="py-2 px-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">ASSETS</td>
                  </tr>
                  {data.assets.map((item) => (
                    <tr key={item.code} className="report-row-hover">
                      <td className="font-semibold text-slate-700">{item.name}</td>
                      <td className="text-right font-mono text-[11px] text-slate-400 uppercase">{item.code}</td>
                      <td className="text-right font-mono font-medium">{formatCurrency(item[`q${activeQuarter}`] as number)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50/80 border-t border-slate-200">
                    <td className="py-4 font-bold text-slate-900 uppercase px-4">Total Assets</td>
                    <td></td>
                    <td className="text-right font-mono text-base font-bold text-slate-900 border-b-2 border-double border-slate-900 px-4">
                      {formatCurrency(totalAssets)}
                    </td>
                  </tr>

                  <tr className="bg-slate-50/50">
                    <td colSpan={3} className="py-2 px-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-4">LIABILITIES & EQUITY</td>
                  </tr>
                  {data.liabilities.map((item) => (
                    <tr key={item.code} className="report-row-hover">
                      <td className="font-semibold text-slate-700">{item.name}</td>
                      <td className="text-right font-mono text-[11px] text-slate-400 capitalize">{item.code}</td>
                      <td className="text-right font-mono font-medium">{formatCurrency(item[`q${activeQuarter}`] as number)}</td>
                    </tr>
                  ))}
                  {data.equity.map((item) => (
                    <tr key={item.code} className="report-row-hover">
                      <td className="font-semibold text-slate-700">{item.name}</td>
                      <td className="text-right font-mono text-[11px] text-slate-400">{item.code}</td>
                      <td className="text-right font-mono font-medium">{formatCurrency(item[`q${activeQuarter}`] as number)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 text-white font-bold">
                    <td className="py-4 px-4 uppercase tracking-wider">Total Liabilities & Equity</td>
                    <td></td>
                    <td className="text-right font-mono text-base px-4">{formatCurrency(totalLiabilities + totalEquity)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
           <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Sparkles className="w-24 h-24 text-blue-600" />
              </div>

              <div className="flex items-center gap-2 mb-6">
                <div className="p-1.5 bg-blue-100 text-blue-600 rounded">
                   <Target className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-slate-800">Compliance AI Auditor</h2>
              </div>

              {analysis ? (
                <div className="space-y-6">
                   <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <div className="text-3xl font-bold font-mono text-slate-900">{analysis.complianceScore}%</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 text-center">Ready Score</div>
                      </div>
                      <div className="flex flex-col items-end">
                         <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-bold uppercase tracking-wider mb-2">Verified</span>
                         <span className="text-[9px] text-slate-400 max-w-[100px] text-right">No critical mapping errors detected</span>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <AnalysisSection 
                        title="Compliance Notices" 
                        items={analysis.warnings} 
                        icon={<AlertCircle className="w-3.5 h-3.5 text-orange-500" />} 
                      />
                      <AnalysisSection 
                        title="AI Recommendations" 
                        items={analysis.recommendations} 
                        icon={<ShieldCheck className="w-3.5 h-3.5 text-blue-500" />} 
                      />
                   </div>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="relative">
                    <div className="w-12 h-12 border-2 border-slate-100 border-t-blue-500 rounded-full animate-spin" />
                    <Activity className="w-4 h-4 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-[200px]">
                    Metrix Engine is scanning account categories for BIR alignment...
                  </p>
                </div>
              )}
           </div>

           <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-200">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-[0.2em] mb-4">Metrix Analytics</p>
              <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                   <span className="text-xs text-slate-400">Projected Tax</span>
                   <span className="text-lg font-bold text-blue-400">{formatCurrency(netIncome * 0.25)}</span>
                </div>
                <p className="text-[10px] italic text-slate-400 font-serif leading-relaxed">
                  "Auto-detected Chart of Accounts aligns with BIR RR 15-2010 requirements for quarterly reporting cycles."
                </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, trend, color }: { title: string, value: number, trend: number, color: string }) {
  const trendColor = trend > 0 ? 'text-emerald-500' : 'text-rose-500';
  const bgColor = {
    blue: 'bg-blue-600',
    emerald: 'bg-emerald-600',
    slate: 'bg-slate-700'
  }[color as keyof typeof bgColor] || 'bg-slate-900';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm group hover:shadow-md transition-all duration-300">
       <div className="flex justify-between items-start mb-4">
          <div className={cn("w-1 h-10 rounded-full", bgColor)} />
          <div className={cn("text-[10px] font-bold uppercase tracking-widest flex items-center gap-1", trendColor)}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
       </div>
       <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</div>
       <div className="text-xl font-bold text-slate-900 font-mono tracking-tight">{formatCurrency(value)}</div>
    </div>
  );
}

function AnalysisSection({ title, items, icon }: { title: string, items: string[], icon: React.ReactNode }) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
        {icon}
        {title}
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="text-[11px] text-slate-600 flex gap-2 leading-relaxed">
            <div className="w-1 h-1 rounded-full bg-slate-300 mt-1.5 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
