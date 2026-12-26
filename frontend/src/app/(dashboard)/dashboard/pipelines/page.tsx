"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { Background, Controls, MiniMap, ReactFlow, Node, Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useState } from "react";

const nodes:Node[]=[
 ["Document Input","Document Ingestion"],["Document Analyzer","Analysis"],["Chunking Engine","Chunking"],["Embedding Model","Embedding"],["Pinecone Index","Vector index"],["Query Processing","Query"],["Retrieval","Retrieval"],["Reranking","Reranking"],["Context Assembly","Context"],["Groq LLM","Generation"],["Final Response","Response"]
].map(([label,subtitle],i)=>({id:String(i+1),position:{x:(i%4)*190+(i>=8?190:0),y:Math.floor(i/4)*150},data:{label,subtitle},style:{width:150,color:"#eee",background:"#1E293B",border:"1px solid #1E293B",borderRadius:4,fontSize:11}}));
const edges:Edge[]=nodes.slice(0,-1).map((n,i)=>({id:`e${i}`,source:n.id,target:nodes[i+1].id,animated:i===4||i===7,style:{stroke:"#777"}}));

export default function PipelinesPage(){
 const [selected,setSelected]=useState<Node|null>(null);
 return <DashboardShell title="Pipelines" eyebrow="ARCHITECTURE"><div className="grid h-[520px] grid-cols-[1fr_260px] border border-[#1E293B] max-lg:grid-cols-1"><div className="bg-[#111827]"><ReactFlow nodes={nodes} edges={edges} fitView onNodeClick={(_,node)=>setSelected(node)}><Background color="#1E293B" gap={24} size={1}/><Controls/><MiniMap pannable zoomable nodeColor="#1E293B" maskColor="rgba(8,8,8,.8)"/></ReactFlow></div><aside className="border-l border-[#1E293B] bg-[#111827] p-5 max-lg:hidden"><span className="font-mono text-[8px] text-[#777]">NODE DETAILS</span>{selected?<div className="mt-5"><h2 className="text-[16px]">{String(selected.data.label)}</h2><p className="mt-3 text-[10px] leading-5 text-[#777]">{String(selected.data.subtitle)} node in the autonomous RAG pipeline.</p><div className="mt-6 space-y-3 text-[10px]"><div className="flex justify-between border-b border-[#1E293B] pb-2"><span className="text-[#777]">Status</span><span>READY</span></div><div className="flex justify-between border-b border-[#1E293B] pb-2"><span className="text-[#777]">Type</span><span>Mock</span></div></div></div>:<p className="mt-5 text-[10px] leading-5 text-[#777]">Select a node to inspect its configuration.</p>}</aside></div></DashboardShell>
}
