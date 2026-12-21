import DashboardShell from "@/components/dashboard/DashboardShell";
import { Activity, FileText, FlaskConical, Layers3 } from "lucide-react";

export default function DashboardPage() {
  const stats=[
    {label:"Projects",value:"1",icon:Layers3},
    {label:"Documents",value:"0",icon:FileText},
    {label:"Chunks",value:"0",icon:Activity},
    {label:"Experiments",value:"0",icon:FlaskConical},
  ];
  return (
    <DashboardShell title="Overview" eyebrow="WORKSPACE">
      <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {stats.map(({label,value,icon:Icon})=><article key={label} className="h-28 border border-[#292929] bg-[#101010] p-4 transition hover:border-[#4a4a4a]"><div className="flex justify-between text-[10px] text-[#777]"><span>{label}</span><Icon size={14}/></div><div className="mt-5 text-3xl font-semibold">{value}</div></article>)}
      </div>
      <div className="mt-4 grid grid-cols-[1.4fr_.6fr] gap-4 max-lg:grid-cols-1">
        <section className="h-[300px] border border-[#292929] bg-[#101010] p-5"><div className="flex justify-between"><h2 className="text-[13px]">Pipeline health</h2><span className="font-mono text-[8px] text-[#777]">NO LIVE RUNS</span></div><div className="mt-16 text-center text-[11px] text-[#777]">Create a project and upload documents to begin.</div></section>
        <section className="h-[300px] border border-[#292929] bg-[#101010] p-5"><h2 className="text-[13px]">Recent activity</h2><div className="mt-16 text-center text-[11px] text-[#777]">No activity yet</div></section>
      </div>
    </DashboardShell>
  );
}
