"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Tabs from "@radix-ui/react-tabs";
import { X, FileUp, Database, Sheet, Globe } from "lucide-react";
import { useStore } from "@/lib/store";
import type { DataSet } from "@/lib/types/dataset";
import FileUploadTab from "./FileUploadTab";
import SqlEditorTab from "./SqlEditorTab";
import GoogleSheetsTab from "./GoogleSheetsTab";
import JsonUrlTab from "./JsonUrlTab";
import { cn } from "@/lib/utils/cn";

export default function ImportModal() {
  const open = useStore((s) => s.importModalOpen);
  const setOpen = useStore((s) => s.setImportModalOpen);
  const addDataset = useStore((s) => s.addDataset);
  const addWidget = useStore((s) => s.addWidget);
  const updateWidgetConfig = useStore((s) => s.updateWidgetConfig);

  const handleDataset = (ds: DataSet) => {
    addDataset(ds);
    const widgetId = addWidget("bar");
    updateWidgetConfig(widgetId, { datasetId: ds.id, title: ds.name });
    setOpen(false);
  };

  const tabs = [
    { id: "file", label: "File", icon: <FileUp size={14} /> },
    { id: "sql", label: "SQL", icon: <Database size={14} /> },
    { id: "sheets", label: "Google Sheets", icon: <Sheet size={14} /> },
    { id: "json", label: "JSON URL", icon: <Globe size={14} /> },
  ];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl animate-fade-in"
          style={{ background: "var(--bg-secondary)", border: "1px solid var(--glass-border)" }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Dialog.Title className="text-lg font-semibold text-[var(--text-primary)]">
              Import Data
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          {/* Tabs */}
          <Tabs.Root defaultValue="file" className="flex flex-col h-full">
            <Tabs.List
              className="flex gap-1 px-6 pt-4"
              style={{ borderBottom: "1px solid var(--border-subtle)" }}
            >
              {tabs.map((tab) => (
                <Tabs.Trigger
                  key={tab.id}
                  value={tab.id}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2 text-sm rounded-t-lg transition-colors",
                    "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                    "data-[state=active]:text-[var(--accent-cyan)]",
                    "data-[state=active]:border-b-2 data-[state=active]:border-[var(--accent-cyan)]",
                    "-mb-px"
                  )}
                >
                  {tab.icon}
                  {tab.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            <div className="overflow-y-auto" style={{ maxHeight: "calc(85vh - 140px)" }}>
              <Tabs.Content value="file" className="p-6">
                <FileUploadTab onDataset={handleDataset} />
              </Tabs.Content>
              <Tabs.Content value="sql" className="p-6">
                <SqlEditorTab onDataset={handleDataset} />
              </Tabs.Content>
              <Tabs.Content value="sheets" className="p-6">
                <GoogleSheetsTab onDataset={handleDataset} />
              </Tabs.Content>
              <Tabs.Content value="json" className="p-6">
                <JsonUrlTab onDataset={handleDataset} />
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
