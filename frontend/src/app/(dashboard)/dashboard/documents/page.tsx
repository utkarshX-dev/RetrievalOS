"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { Upload } from "lucide-react";
import { useState } from "react";

export default function DocumentsPage(){
 const [drag,setDrag]=useState(false);
 const [files,setFiles]=useState<{name:string;size:string}[]>([]);
 const add=(list:FileList|null)=>{if(!list)return;setFiles(prev=>[...prev,...Array.from(list).map(f=>({name:f.name,size:`${Math.max(1,Math.round(f.size/1024))} KB`}))])};
 return <DashboardShell title="Documents" eyebrow="KNOWLEDGE BASE"><section onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);add(e.dataTransfer.files)}} className={`flex h-[210px] flex-col items-center justify-center border border-dashed ${drag?"border-[#777] bg-[#151515]":"border-[#292929] bg-[#101010]"}`}><Upload size={22} className="mb-4 text-[#777]"/><b className="text-[12px]">Drop documents here</b><p className="mt-2 text-[10px] text-[#777]">PDF, TXT, MD or DOCX · up to 50 MB</p><label className="mt-5 flex h-9 items-center rounded border border-[#353535] bg-[#181818] px-3 text-[10px]">Choose files<input type="file" multiple className="hidden" onChange={e=>add(e.target.files)}/></label></section><div className="mt-4 border border-[#292929]"><div className="grid h-10 grid-cols-[1fr_100px_100px] items-center border-b border-[#292929] px-4 text-[9px] text-[#777]"><span>Name</span><span>Size</span><span>Status</span></div>{files.length===0?<div className="h-24 text-center text-[10px] leading-[96px] text-[#777]">No documents uploaded</div>:files.map((f,i)=><div key={i} className="grid h-14 grid-cols-[1fr_100px_100px] items-center border-b border-[#292929] px-4 text-[11px]"><span>{f.name}</span><span className="text-[#777]">{f.size}</span><span className="font-mono text-[8px] text-[#777]">UPLOADED</span></div>)}</div></DashboardShell>
}
