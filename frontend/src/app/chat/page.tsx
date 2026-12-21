"use client";

import { useState } from "react";

export default function ChatPage() {
  const [messages,setMessages]=useState<{role:"user"|"assistant";text:string}[]>([]);
  const [input,setInput]=useState("");
  const send=()=>{if(!input.trim())return;setMessages(v=>[...v,{role:"user",text:input},{role:"assistant",text:"Mock response: configure the Groq, Gemini, and Pinecone providers to enable live retrieval."}]);setInput("")};
  return (
    <main className="grid min-h-screen grid-cols-[240px_1fr] bg-[#080808] text-[#f4f4f4]">
      <aside className="border-r border-[#292929] p-5"><b>RetriveOs</b><div className="mt-8 text-[11px] text-[#777]">New conversation</div></aside>
      <section className="flex flex-col"><header className="h-[72px] border-b border-[#292929] px-6 py-5"><b>Pipeline Playground</b></header><div className="flex flex-1 flex-col justify-end gap-3 p-6">{messages.length===0?<div className="m-auto text-[12px] text-[#777]">Start a conversation with your deployed RAG pipeline.</div>:messages.map((m,i)=><div key={i} className={`max-w-[640px] rounded border border-[#292929] p-3 text-[12px] ${m.role==="user"?"ml-auto bg-[#151515]":"bg-[#101010]"}`}>{m.text}</div>)}</div><div className="m-6 flex h-12 border border-[#292929]"><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} aria-label="Message" className="flex-1 bg-transparent px-4 outline-none" placeholder="Ask a question..." /><button onClick={send} className="m-1 w-20 rounded-[4px] bg-[#f4f4f4] text-[11px] text-[#080808]">Send</button></div></section>
    </main>
  );
}
