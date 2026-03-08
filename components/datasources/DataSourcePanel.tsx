"use client";

import { useState } from "react";
import { Plus, X, Eye, Trash2, ChevronDown, ChevronRight, Database, Filter } from "lucide-react";
import { useStore } from "@/lib/store";
import { SOURCE_TYPE_META, SOURCE_ORDER } from "@/lib/utils/sourceTypes";
import { cn } from "@/lib/utils/cn";

export default function DataSourcePanel() {
  const open = useStore((s) => s.dataSourcePanelOpen);
  const datasets = useStore((s) => s.datasets);
  const widgets = useStore((s) => s.widgets);
  const removeDataset = useStore((s) => s.removeDataset);
  const setImportModalOpen = useStore((s) => s.setImportModalOpen);
  const setDataSourcePanelOpen = useStore((s) => s.setDataSourcePanelOpen);
  const activeDatasetFilter = useStore((s) => s.activeDatasetFilter);
  const setActiveDatasetFilter = useStore((s) => s.setActiveDatasetFilter);
  const setPreviewDatasetId = useStore((s) => s.setPreviewDatasetId);

  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  if (!open) return null;

  const datasetList = Object.values(datasets);

  const groups = SOURCE_ORDER.map((kind) => ({
    kind,
    meta: SOURCE_TYPE_META[kind],
    items: datasetList.filter((ds) => ds.source.kind === kind),
  })).filter((g) => g.items.length > 0);

  const widgetCountByDataset: Record<string, number> = {};
  Object.values(widgets).forEach((w) => {
    if (w.config.datasetId) {
      widgetCountByDataset[w.config.datasetId] =
        (widgetCountByDataset[w.config.datasetId] ?? 0) + 1;
    }
  });

  const toggleGroup = (kind: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(kind)) next.delete(kind);
      else next.add(kind);
      return next;
    });
  };

  const handleRemove = (datasetId: string) => {
    if (activeDatasetFilter === datasetId) setActiveDatasetFilter(null);
    removeDataset(datasetId);
  };

  return (
    <div
      className="flex-none w-60 flex flex-col overflow-hidden"
      style={{
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border-subtle)",
      }}
    >
      {/* Header with inline + button */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b flex-none"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex items-center gap-2">
          <Database size={13} className="text-[var(--accent-cyan)]" />
          <span className="text-sm font-semibold text-[var(--text-primary)]">Data Sources</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setImportModalOpen(true)}
            title="Add data source"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent-cyan)] hover:bg-white/5 transition-colors"
          >
            <Plus size={13} />
          </button>
          <button
            onClick={() => setDataSourcePanelOpen(false)}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Groups */}
      <div className="flex-1 overflow-y-auto py-1">
        {groups.length === 0 ? (
          <div className="px-4 py-10 text-center space-y-2">
            <Database size={28} className="mx-auto text-[var(--text-muted)] opacity-30 mb-2" />
            <p className="text-xs text-[var(--text-muted)]">No data sources yet</p>
            <button
              onClick={() => setImportModalOpen(true)}
              className="text-xs text-[var(--accent-cyan)] hover:opacity-80 transition-opacity underline"
            >
              Import your first dataset
            </button>
          </div>
        ) : (
          groups.map(({ kind, meta, items }) => {
            const collapsed = collapsedGroups.has(kind);
            return (
              <div key={kind}>
                <button
                  onClick={() => toggleGroup(kind)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/3 transition-colors"
                >
                  {collapsed ? <ChevronRight size={11} className="flex-none" /> : <ChevronDown size={11} className="flex-none" />}
                  <span className="w-2 h-2 rounded-full flex-none" style={{ background: meta.color }} />
                  <span className="font-medium truncate">{meta.groupLabel}</span>
                  <span className="ml-auto text-[var(--text-muted)] tabular-nums">{items.length}</span>
                </button>

                {!collapsed && items.map((ds) => {
                  const isActive = activeDatasetFilter === ds.id;
                  const wCount = widgetCountByDataset[ds.id] ?? 0;
                  return (
                    <div
                      key={ds.id}
                      onClick={() => setActiveDatasetFilter(isActive ? null : ds.id)}
                      className={cn(
                        "group/item mx-2 mb-0.5 px-2.5 py-2 rounded-lg cursor-pointer transition-colors",
                        isActive ? "border" : "hover:bg-white/4"
                      )}
                      style={isActive ? { background: `${meta.color}15`, borderColor: `${meta.color}40` } : undefined}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isActive
                          ? <Filter size={10} className="flex-none" style={{ color: meta.color }} />
                          : <span className="w-1.5 h-1.5 rounded-full flex-none" style={{ background: meta.color }} />
                        }
                        <span className={cn(
                          "text-xs font-medium truncate flex-1 min-w-0",
                          isActive ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                        )}>
                          {ds.name}
                        </span>
                        <div
                          className="flex gap-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity flex-none"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            title="Preview data"
                            onClick={() => setPreviewDatasetId(ds.id)}
                            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent-cyan)] transition-colors"
                          >
                            <Eye size={11} />
                          </button>
                          <button
                            title="Remove"
                            onClick={() => handleRemove(ds.id)}
                            className="p-1 rounded text-[var(--text-muted)] hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 pl-3.5">
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {ds.rows.length} rows · {ds.columns.length} cols
                        </span>
                        {wCount > 0 && (
                          <span className="text-[10px] text-[var(--text-muted)]">
                            · {wCount} chart{wCount !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      {/* Filter footer */}
      {activeDatasetFilter && datasets[activeDatasetFilter] && (
        <div
          className="px-3 py-2 border-t flex items-center gap-2 flex-none"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <Filter size={11} className="text-[var(--accent-cyan)] flex-none" />
          <span className="text-[10px] text-[var(--text-muted)] truncate flex-1">
            {datasets[activeDatasetFilter].name}
          </span>
          <button
            onClick={() => setActiveDatasetFilter(null)}
            className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-none"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
