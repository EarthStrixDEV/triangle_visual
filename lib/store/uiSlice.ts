export interface UISlice {
  importModalOpen: boolean;
  configPanelWidgetId: string | null;
  mappingModalWidgetId: string | null;
  isExporting: boolean;
  dataSourcePanelOpen: boolean;
  activeDatasetFilter: string | null;
  previewDatasetId: string | null;
  setImportModalOpen: (open: boolean) => void;
  setConfigPanelWidgetId: (id: string | null) => void;
  setMappingModalWidgetId: (id: string | null) => void;
  setIsExporting: (exporting: boolean) => void;
  setDataSourcePanelOpen: (open: boolean) => void;
  setActiveDatasetFilter: (id: string | null) => void;
  setPreviewDatasetId: (id: string | null) => void;
}

export const createUISlice = (
  set: (fn: (state: UISlice) => void) => void
): UISlice => ({
  importModalOpen: false,
  configPanelWidgetId: null,
  mappingModalWidgetId: null,
  isExporting: false,
  dataSourcePanelOpen: false,
  activeDatasetFilter: null,
  previewDatasetId: null,
  setImportModalOpen: (open) =>
    set((state) => {
      state.importModalOpen = open;
    }),
  setConfigPanelWidgetId: (id) =>
    set((state) => {
      state.configPanelWidgetId = id;
    }),
  setMappingModalWidgetId: (id) =>
    set((state) => {
      state.mappingModalWidgetId = id;
    }),
  setIsExporting: (exporting) =>
    set((state) => {
      state.isExporting = exporting;
    }),
  setDataSourcePanelOpen: (open) =>
    set((state) => {
      state.dataSourcePanelOpen = open;
    }),
  setActiveDatasetFilter: (id) =>
    set((state) => {
      state.activeDatasetFilter = id;
    }),
  setPreviewDatasetId: (id) =>
    set((state) => {
      state.previewDatasetId = id;
    }),
});
