import { Menu, LogOut, ChevronDown, Bell, Search } from "lucide-react";
import React from "react";

export function Navbar() {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-50">
      <div className="flex flex-col">
        <h1 className="text-sm font-bold text-slate-800 uppercase tracking-wider">BIR Quarterly FS Reporting Engine</h1>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.15em]">Quarter 3 • Fiscal Year 2024</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden lg:flex items-center bg-slate-100 rounded-full px-4 py-1.5 gap-2 border border-slate-200">
          <Search className="w-3 h-3 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search accounts..." 
            className="bg-transparent border-none text-xs focus:ring-0 w-32 placeholder:text-slate-400 font-medium"
          />
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-400 hover:text-slate-600">
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-blue-600 rounded-full border border-white" />
          </button>
          
          <div className="w-px h-6 bg-slate-200" />
          
          <button className="flex items-center gap-3 px-3 py-1.5 hover:bg-slate-50 rounded-lg transition-all group">
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600 border border-slate-200">
              JD
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-800 leading-none">Juan Dela Cruz</p>
              <p className="text-[9px] text-slate-400 mt-0.5 uppercase tracking-tighter">Corporate Auditor</p>
            </div>
            <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600 transition-colors" />
          </button>
        </div>
      </div>
    </header>
  );
}
