import { parseCsvText } from "./csvParser";
import type { DataSet } from "../types/dataset";

export function transformToExportUrl(shareUrl: string): string {
  // Handle various Google Sheets URL formats
  const match = shareUrl.match(
    /docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/
  );
  if (!match) throw new Error("Invalid Google Sheets URL");
  const id = match[1];
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`;
}

export async function parseGoogleSheet(shareUrl: string): Promise<DataSet> {
  const exportUrl = transformToExportUrl(shareUrl);

  const res = await fetch(
    `/api/proxy-csv?url=${encodeURIComponent(exportUrl)}`
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch Google Sheets: ${res.statusText}`);
  }
  const csvText = await res.text();
  return parseCsvText(csvText, "Google Sheet", {
    kind: "googleSheets",
    url: shareUrl,
  });
}
