"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X, BarChart2, LineChart, PieChart, AreaChart, ScatterChart, Layers, Grid, Network } from "lucide-react";
import type { ChartType } from "@/lib/types/widget";

const CHARTS: {
  type: ChartType;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  { type: "bar",      label: "Bar",      description: "Compare values across categories",        icon: <BarChart2 size={28} /> },
  { type: "line",     label: "Line",     description: "Trends over time or sequence",             icon: <LineChart size={28} /> },
  { type: "pie",      label: "Pie",      description: "Part-to-whole for a single series",        icon: <PieChart size={28} /> },
  { type: "donut",    label: "Donut",    description: "Part-to-whole with a centre cutout",       icon: <PieChart size={28} strokeWidth={1} /> },
  { type: "area",     label: "Area",     description: "Volume and trends below a line",           icon: <AreaChart size={28} /> },
  { type: "scatter",  label: "Scatter",  description: "Correlation between two numeric values",   icon: <ScatterChart size={28} /> },
  { type: "bubble",   label: "Bubble",   description: "Three-variable comparison with size",      icon: <Layers size={28} /> },
  { type: "heatmap",  label: "Heatmap",  description: "Value intensity across two dimensions",    icon: <Grid size={28} /> },
  { type: "treemap",  label: "Treemap",  description: "Hierarchical proportional data",           icon: <Network size={28} /> },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (type: ChartType) => void;
}

export default function AddChartModal({ open, onClose, onAdd }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl rounded-2xl shadow-2xl animate-fade-in"
          style={{ background: "var(--bg-secondary)", border: "1px solid var(--glass-border)" }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Dialog.Title className="text-base font-semibold text-[var(--text-primary)]">
              Add Chart
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          {/* 3×3 grid */}
          <div className="p-5 grid grid-cols-3 gap-3">
            {CHARTS.map(({ type, label, description, icon }) => (
              <button
                key={type}
                onClick={() => { onAdd(type); onClose(); }}
                className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all glass hover:border-[var(--accent-cyan)]/40 hover:bg-white/6 group"
              >
                <span className="text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {icon}
                </span>
                <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
                <span className="text-[10px] text-[var(--text-muted)] leading-snug">{description}</span>
              </button>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
