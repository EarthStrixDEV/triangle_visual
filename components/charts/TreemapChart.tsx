"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { useChartDimensions } from "@/hooks/useChartDimensions";
import type { WidgetConfig } from "@/lib/types/widget";
import type { DataSet } from "@/lib/types/dataset";
import { getColorScale } from "@/lib/charts/colors";

interface Props {
  dataset: DataSet;
  config: WidgetConfig;
}

interface TreeDatum {
  children?: TreeDatum[];
  [key: string]: unknown;
}

export default function TreemapChart({ dataset, config }: Props) {
  const margin = { top: 10, right: 10, bottom: 10, left: 10 };
  const [wrapperRef, dims] = useChartDimensions(margin);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || dims.boundedWidth <= 0 || dims.boundedHeight <= 0) return;
    const { labelAxis, valueAxis, colorScheme } = config;
    const lblKey = labelAxis ?? config.xAxis;
    const valKey = valueAxis ?? config.yAxis;
    if (!lblKey || !valKey) return;

    const rows = dataset.rows.filter(
      (r) => r[lblKey] != null && r[valKey] != null && Number(r[valKey]) > 0
    );
    if (!rows.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const labels = rows.map((r) => String(r[lblKey]));
    const colorScale = getColorScale(colorScheme, labels);

    const rootData: TreeDatum = { children: rows as unknown as TreeDatum[] };

    const root = d3
      .hierarchy<TreeDatum>(rootData)
      .sum((d) => {
        const val = (d as unknown as Record<string, unknown>)[valKey];
        return val != null ? Number(val) : 0;
      });

    d3.treemap<TreeDatum>()
      .size([dims.width, dims.height])
      .padding(2)
      .round(true)(root);

    type RectNode = d3.HierarchyRectangularNode<TreeDatum>;

    const tooltip = d3.select("#chart-tooltip");
    const cells = svg
      .selectAll<SVGGElement, RectNode>(".cell")
      .data(root.leaves() as RectNode[])
      .join("g")
      .attr("class", "cell")
      .attr("transform", (d) => `translate(${d.x0},${d.y0})`);

    cells
      .append("rect")
      .attr("width", (d) => Math.max(0, d.x1 - d.x0))
      .attr("height", (d) => Math.max(0, d.y1 - d.y0))
      .attr("rx", 3)
      .attr("fill", (d) => {
        const row = d.data as Record<string, unknown>;
        return colorScale(String(row[lblKey]));
      })
      .attr("fill-opacity", 0)
      .attr("stroke", "#0a0a0f")
      .attr("stroke-width", 1)
      .transition()
      .duration(600)
      .delay((_, i) => i * 5)
      .attr("fill-opacity", 0.85);

    cells
      .append("clipPath")
      .attr("id", (_, i) => `clip-tm-${i}`)
      .append("rect")
      .attr("width", (d) => Math.max(0, d.x1 - d.x0))
      .attr("height", (d) => Math.max(0, d.y1 - d.y0));

    cells
      .append("text")
      .attr("clip-path", (_, i) => `url(#clip-tm-${i})`)
      .attr("x", 6)
      .attr("y", 18)
      .attr("fill", "rgba(255,255,255,0.9)")
      .attr("font-size", "11px")
      .attr("font-weight", "500")
      .text((d) => {
        const w = d.x1 - d.x0;
        if (w < 40) return "";
        const row = d.data as Record<string, unknown>;
        return String(row[lblKey]).slice(0, Math.floor(w / 7));
      });

    cells
      .on("mouseover", function (_, d) {
        const row = d.data as Record<string, unknown>;
        tooltip
          .style("opacity", "1")
          .html(`${row[lblKey]}: ${Number(row[valKey]).toLocaleString()}`);
        d3.select(this).select("rect").attr("fill-opacity", 1);
      })
      .on("mousemove", (event) =>
        tooltip
          .style("left", `${event.clientX + 12}px`)
          .style("top", `${event.clientY - 10}px`)
      )
      .on("mouseleave", function () {
        tooltip.style("opacity", "0");
        d3.select(this).select("rect").attr("fill-opacity", 0.85);
      });
  }, [dataset, config, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <svg ref={svgRef} width={dims.width} height={dims.height} />
    </div>
  );
}
