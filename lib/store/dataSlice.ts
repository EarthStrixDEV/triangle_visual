import type { DataSet } from "../types/dataset";

export interface DataSlice {
  datasets: Record<string, DataSet>;
  addDataset: (dataset: DataSet) => void;
  removeDataset: (id: string) => void;
}

export const createDataSlice = (
  set: (fn: (state: DataSlice) => void) => void
): DataSlice => ({
  datasets: {},
  addDataset: (dataset) =>
    set((state) => {
      state.datasets[dataset.id] = dataset;
    }),
  removeDataset: (id) =>
    set((state) => {
      delete state.datasets[id];
    }),
});
