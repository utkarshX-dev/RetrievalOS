"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function SettingsPage(){
 const [mode,setMode]=useState("mock");
 useEffect(()=>{api<{mode:string}>("/api/providers").then(v=>setMode(v.mode)).catch(()=>setMode("mock"))},[]);
 return <DashboardShell title="Settings" eyebrow="CONFIGURATION"><div className="mb-4 flex justify-between border border-[#1E293B] bg-[#111827] px-5 py-4"><span className="text-[11px] text-[#777]">Provider mode</span><span className="font-mono text-[8px] text-[#aaa]">{mode.toUpperCase()}</span></div><div className="border border-[#1E293B]">{["Groq API","Pinecone Embeddings","Pinecone","MongoDB"].map((provider,i)=><div key={provider} className="grid h-16 grid-cols-[1fr_100px] items-center border-b border-[#1E293B] px-5 last:border-b-0"><div><b className="text-[12px]">{provider}</b><p className="mt-1 text-[9.5px] text-[#777]">{i<3?"Provider credential status from the backend":"Optional persistence connection"}</p></div><span className="text-right font-mono text-[8px] text-[#777]">CONFIGURABLE</span></div>)}</div></DashboardShell>
}
