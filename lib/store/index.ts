import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { createDataSlice, type DataSlice } from "./dataSlice";
import { createDashboardSlice, type DashboardSlice } from "./dashboardSlice";
import { createUISlice, type UISlice } from "./uiSlice";

export type StoreState = DataSlice & DashboardSlice & UISlice;

// Immer + persist combined store
export const useStore = create<StoreState>()(
  immer(
    persist(
      (set, get) => ({
        ...createDataSlice(set as (fn: (s: DataSlice) => void) => void),
        ...createDashboardSlice(
          set as (fn: (s: DashboardSlice) => void) => void,
          get as () => DashboardSlice
        ),
        ...createUISlice(set as (fn: (s: UISlice) => void) => void),
      }),
      {
        name: "triangle-visual-store",
        // Only persist widget configs and layouts — NOT raw row data
        partialize: (state) => ({
          widgets: state.widgets,
          layouts: state.layouts,
        }),
      }
    )
  )
);
