"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, Select, Skeleton } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { AnalyticsResponse } from "@/types";

export default function AnalyticsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [days, setDays] = useState(14);

  const { data, isLoading } = useQuery({
    queryKey: ["analytics", projectId, days],
    queryFn: () =>
      api<AnalyticsResponse>(`/api/v1/projects/${projectId}/analytics?days=${days}`),
  });

  return (
    <DashboardShell
      title="Analytics"
      eyebrow="MONITORING & USAGE"
      projectId={projectId}
      actions={
        <Select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="w-[150px] h-8 text-[12px]"
          aria-label="Time window"
        >
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </Select>
      }
    >
      {isLoading || !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: "Total Queries", v: data.total_queries.toLocaleString() },
              { k: "Avg / P95 Latency", v: `${data.avg_latency_ms} / ${data.p95_latency_ms} ms` },
              { k: "Failed / Unanswered", v: `${data.failed_queries} / ${data.unanswered_queries}` },
              { k: "Est. Cost", v: `$${data.estimated_cost_usd.toFixed(5)}` },
            ].map((m) => (
              <Card key={m.k} className="p-4">
                <div className="text-[11px] text-[#858585]">{m.k}</div>
                <div className="mt-2.5 text-[24px] font-medium tracking-[-0.6px] text-[#F4F4F4]">
                  {m.v}
                </div>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[14px] font-medium text-[#F4F4F4]">Query Volume</h2>
                <span className="font-mono text-[10px] text-[#777777]">LAST {days}D</span>
              </div>
              <div className="h-[230px]">
                {data.volume_series.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-[12px] text-[#777777]">
                    No query activity in selected period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.volume_series}>
                      <CartesianGrid stroke="#202020" vertical={false} />
                      <XAxis dataKey="date" stroke="#777777" fontSize={10} />
                      <YAxis stroke="#777777" fontSize={10} />
                      <Tooltip contentStyle={{ background: "#141414", border: "1px solid #292929", fontSize: 11 }} />
                      <Bar dataKey="queries" fill="#F4F4F4" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[14px] font-medium text-[#F4F4F4]">Latency Trend (ms)</h2>
                <span className="font-mono text-[10px] text-[#777777]">
                  P50 {data.p50_latency_ms} ms
                </span>
              </div>
              <div className="h-[230px]">
                {data.volume_series.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-[12px] text-[#777777]">
                    No latency data in selected period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.volume_series}>
                      <CartesianGrid stroke="#202020" vertical={false} />
                      <XAxis dataKey="date" stroke="#777777" fontSize={10} />
                      <YAxis stroke="#777777" fontSize={10} />
                      <Tooltip contentStyle={{ background: "#141414", border: "1px solid #292929", fontSize: 11 }} />
                      <Line type="monotone" dataKey="avg_latency_ms" stroke="#E5E5E5" strokeWidth={1.8} dot={{ fill: "#F4F4F4", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-5">
              <h2 className="mb-3 border-b border-[#202020] pb-2.5 text-[13.5px] font-medium text-[#F4F4F4]">
                Common Queries
              </h2>
              {data.common_queries.length === 0 ? (
                <div className="py-6 text-[12px] text-[#777777]">No queries recorded yet.</div>
              ) : (
                <div className="space-y-2 text-[12px]">
                  {data.common_queries.map((q) => (
                    <div key={q.query} className="flex justify-between gap-2 text-[#A2A2A2]">
                      <span className="truncate">{q.query}</span>
                      <span className="font-mono text-[#F4F4F4]">{q.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 border-b border-[#202020] pb-2.5 text-[13.5px] font-medium text-[#F4F4F4]">
                Unanswered Questions
              </h2>
              {data.unanswered_list.length === 0 ? (
                <div className="py-6 text-[12px] text-[#777777]">None detected.</div>
              ) : (
                <div className="space-y-2 text-[12px] text-[#A2A2A2]">
                  {data.unanswered_list.map((q, i) => (
                    <div key={i} className="truncate">{q.query}</div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 border-b border-[#202020] pb-2.5 text-[13.5px] font-medium text-[#F4F4F4]">
                Feedback &amp; Tokens
              </h2>
              <div className="space-y-2.5 font-mono text-[11.5px]">
                <div className="flex justify-between"><span className="text-[#777777]">Positive</span><span className="text-[#F4F4F4]">{data.positive_feedback}</span></div>
                <div className="flex justify-between"><span className="text-[#777777]">Negative</span><span className="text-[#F4F4F4]">{data.negative_feedback}</span></div>
                <div className="flex justify-between"><span className="text-[#777777]">Total Tokens</span><span className="text-[#F4F4F4]">{data.total_tokens.toLocaleString()}</span></div>
              </div>
              <p className="mt-4 border-t border-[#202020] pt-3 text-[11px] text-[#666666]">
                {data.cost_basis}
              </p>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
