"use client";

export async function exportWidgetAsPng(
  element: HTMLElement,
  filename = "chart.png"
): Promise<void> {
  const { default: html2canvas } = await import("html2canvas");
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: "#0a0a0f",
    useCORS: true,
    logging: false,
  });
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function exportWidgetAsSvg(
  svgElement: SVGSVGElement,
  filename = "chart.svg"
): void {
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svgElement);
  const blob = new Blob([svgStr], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

export async function exportDashboardAsPng(
  element: HTMLElement,
  filename = "dashboard.png"
): Promise<void> {
  await exportWidgetAsPng(element, filename);
}
