import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { FileUploader } from './components/FileUploader';
import { FinancialDashboard } from './components/FinancialDashboard';
import { processExcelFile } from './services/excelProcessor';
import { analyzeFinancialCompliance } from './services/geminiService';
import { FSReport, AIAnalysisResult } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Sparkles, Building2 } from 'lucide-react';
import React from 'react';

export default function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [reportData, setReportData] = useState<FSReport | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const { report } = await processExcelFile(file);
      setReportData(report);
      
      const dataSummary = `
        Quarterly Revenue: Q1:${report.revenue.reduce((a, b) => a + b.q1, 0)}, Q2:${report.revenue.reduce((a, b) => a + b.q2, 0)}, Q3:${report.revenue.reduce((a, b) => a + b.q3, 0)}, Q4:${report.revenue.reduce((a, b) => a + b.q4, 0)}
        Quarterly Expenses: Q1:${report.expenses.reduce((a, b) => a + b.q1, 0)}, Q2:${report.expenses.reduce((a, b) => a + b.q2, 0)}, Q3:${report.expenses.reduce((a, b) => a + b.q3, 0)}, Q4:${report.expenses.reduce((a, b) => a + b.q4, 0)}
        Total Assets (Year-End/Latest): ${report.assets.reduce((a, b) => a + b.q4 || b.q3 || b.q2 || b.q1, 0)}
        Total Liabilities (Year-End/Latest): ${report.liabilities.reduce((a, b) => a + b.q4 || b.q3 || b.q2 || b.q1, 0)}
      `;

      analyzeFinancialCompliance(dataSummary).then(setAnalysis);
    } catch (err) {
      console.error(err);
      setError("Failed to process file. Ensure it follows BIR ledger formatting.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!reportData && !isProcessing && (
              <motion.div
                key="uploader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-8 lg:p-12"
              >
                <div className="mb-12">
                  <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Financial Data Intake</h2>
                  <p className="text-slate-500 mt-1">Upload your quarterly books to generate BIR-compliant statements.</p>
                </div>
                <FileUploader onFileSelect={handleFileSelect} />
                
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
                   <FeatureCard icon={<Building2 className="w-5 h-5" />} title="BIR Regulation 15-2010" description="Compliant chart mapping" />
                   <FeatureCard icon={<Sparkles className="w-5 h-5" />} title="Metrix AI Core" description="Trial Balance auditing" />
                   <FeatureCard icon={<Loader2 className="w-5 h-5" />} title="Auto-Generation" description="Quarterly PDF/XLS export" />
                </div>
              </motion.div>
            )}

            {isProcessing && (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full py-40 gap-6"
              >
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
                  <Sparkles className="w-8 h-8 text-blue-500 absolute -top-4 -right-4 animate-bounce" />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-slate-800">Analyzing Financial Matrix</h3>
                  <p className="text-slate-500 max-w-xs mx-auto text-sm mt-1">
                    Detecting accounts and verifying compliance against BIR standards...
                  </p>
                </div>
              </motion.div>
            )}

            {reportData && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <FinancialDashboard data={reportData} analysis={analysis} />
                
                <div className="px-8 pb-12">
                  <button 
                    onClick={() => { setReportData(null); setAnalysis(null); }}
                    className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest"
                  >
                    <span>←</span> Return to upload center
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <div className="max-w-md mx-auto mt-8 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-center gap-3 shadow-sm">
              <span className="text-lg">⚠️</span>
              <p className="font-medium">{error}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
   return (
     <div className="p-6 bg-white border border-slate-200 rounded-2xl">
       <div className="p-2 bg-slate-50 rounded-lg w-fit text-slate-600 mb-4">{icon}</div>
       <h4 className="font-bold text-slate-800 text-sm mb-1">{title}</h4>
       <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
     </div>
   );
}
