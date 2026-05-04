import { motion } from "motion/react";
import { Upload, FileSpreadsheet, AlertCircle } from "lucide-react";
import React, { useState } from "react";
import { cn } from "@/src/lib/utils";

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
}

export function FileUploader({ onFileSelect }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      onFileSelect(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative group border border-slate-200 rounded-[2rem] p-16 transition-all duration-500",
          "flex flex-col items-center justify-center text-center shadow-sm",
          isDragging 
            ? "border-blue-600 bg-blue-50/50" 
            : "bg-white hover:border-slate-300 hover:shadow-xl hover:shadow-slate-200/50"
        )}
      >
        <div className="w-24 h-24 rounded-3xl bg-slate-50 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-blue-600 transition-all duration-500 shadow-sm border border-slate-100">
          {isDragging ? (
            <Upload className="w-10 h-10 text-blue-600" />
          ) : (
            <FileSpreadsheet className="w-10 h-10 text-slate-400 group-hover:text-white" />
          )}
        </div>
        
        <h2 className="text-2xl font-bold mb-3 text-slate-800 tracking-tight text-balance max-w-md">Connect your Corporate Ledger</h2>
        <p className="text-slate-500 mb-10 max-w-sm text-sm leading-relaxed">
          Standardized 6-book trial balance intake. Auto-mapping for BIR compliance forms.
        </p>

        <label className="cursor-pointer relative overflow-hidden group/btn px-10 py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm transition-all hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/20 uppercase tracking-widest">
          <input 
            type="file" 
            className="hidden" 
            accept=".xlsx, .xls"
            onChange={handleFileInput}
          />
          <span className="relative z-10 flex items-center gap-2">
             <Upload className="w-4 h-4" />
             Select Files
          </span>
        </label>

        <div className="mt-12 flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
          <div className="w-8 h-[1px] bg-slate-200" />
          Supports SEC & BIR Registered Formats
          <div className="w-8 h-[1px] bg-slate-200" />
        </div>
      </div>
    </motion.div>
  );
}
