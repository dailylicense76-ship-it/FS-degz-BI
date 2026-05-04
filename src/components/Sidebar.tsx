import React from "react";
import { Activity, FileSpreadsheet, ShieldCheck, LayoutDashboard, Database, Settings } from "lucide-react";
import { cn } from "@/src/lib/utils";

export function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 flex flex-col h-screen shrink-0 overflow-y-auto">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">TaxFormix AI</span>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 mt-4">
        <div className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-4 px-4">Main Menu</div>
        
        <SidebarLink icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" active />
        <SidebarLink icon={<Database className="w-4 h-4" />} label="Financial Statements" />
        <SidebarLink icon={<Activity className="w-4 h-4" />} label="Compliance Audit" />
        <SidebarLink icon={<FileSpreadsheet className="w-4 h-4" />} label="BIR Export" />
        
        <div className="pt-8 text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-4 px-4">System</div>
        <SidebarLink icon={<Settings className="w-4 h-4" />} label="Settings" />
      </nav>
      
      <div className="p-6 mt-auto">
        <div className="bg-slate-800 rounded-xl p-4">
          <p className="text-[10px] text-slate-400 mb-1 uppercase font-bold tracking-widest">Account Tier</p>
          <p className="text-sm text-white font-medium">Enterprise Pro</p>
          <div className="mt-3 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 w-3/4"></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">75% Usage Reached</p>
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <a 
      href="#" 
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group text-sm",
        active 
          ? "bg-blue-600/10 text-blue-400 border border-blue-600/20" 
          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
      )}
    >
      <span className={cn("transition-colors", active ? "text-blue-400" : "group-hover:text-white")}>
        {icon}
      </span>
      {label}
    </a>
  );
}
