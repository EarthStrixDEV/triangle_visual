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

export default function PieChart({ dataset, config }: Props) {
  const margin = { top: 20, right: 20, bottom: 20, left: 20 };
  const [wrapperRef, dims] = useChartDimensions(margin);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || dims.boundedWidth <= 0 || dims.boundedHeight <= 0) return;
    const { labelAxis, valueAxis, colorScheme, donutHole, chartType, showLegend } = config;
    const lblKey = labelAxis ?? config.xAxis;
    const valKey = valueAxis ?? config.yAxis;
    if (!lblKey || !valKey) return;

    const rows = dataset.rows.filter((r) => r[lblKey] != null && r[valKey] != null);
    if (!rows.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const radius = Math.min(dims.boundedWidth, dims.boundedHeight) / 2;
    const isDonut = chartType === "donut";
    const innerRadius = isDonut ? radius * donutHole : 0;

    const labels = rows.map((r) => String(r[lblKey]));
    const colorScale = getColorScale(colorScheme, labels);

    const pie = d3.pie<Record<string, unknown>>()
      .value((d) => Number(d[valKey]))
      .sort(null);

    const arc = d3.arc<d3.PieArcDatum<Record<string, unknown>>>()
      .innerRadius(innerRadius)
      .outerRadius(radius - 4);

    const arcHover = d3.arc<d3.PieArcDatum<Record<string, unknown>>>()
      .innerRadius(innerRadius)
      .outerRadius(radius);

    const legendWidth = showLegend ? 120 : 0;
    const centerX = (dims.width - legendWidth) / 2;
    const centerY = dims.height / 2;

    const g = svg.append("g").attr("transform", `translate(${centerX},${centerY})`);

    const tooltip = d3.select("#chart-tooltip");
    const arcs = g.selectAll(".arc").data(pie(rows)).join("g").attr("class", "arc");

    arcs.append("path")
      .attr("d", (d) => arc(d))
      .attr("fill", (d) => colorScale(String(d.data[lblKey])))
      .attr("stroke", "#0a0a0f")
      .attr("stroke-width", 2)
      .attr("opacity", 0)
      .transition().duration(600).ease(d3.easeCubicOut)
      .attr("opacity", 0.9)
      .attrTween("d", function (d) {
        const i = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return (t) => arc(i(t)) ?? "";
      });

    arcs.selectAll("path")
      .on("mouseover", function (event, d: unknown) {
        const datum = d as d3.PieArcDatum<Record<string, unknown>>;
        const total = d3.sum(rows, (r) => Number(r[valKey]));
        const pct = ((datum.value / total) * 100).toFixed(1);
        tooltip.style("opacity", "1")
          .html(`${datum.data[lblKey]}: ${Number(datum.data[valKey]).toLocaleString()} (${pct}%)`);
        d3.select(this as Element).attr("d", (d: unknown) => arcHover(d as d3.PieArcDatum<Record<string, unknown>>) ?? "");
      })
      .on("mousemove", (event) => {
        tooltip.style("left", `${event.clientX + 12}px`).style("top", `${event.clientY - 10}px`);
      })
      .on("mouseleave", function (event, d: unknown) {
        const datum = d as d3.PieArcDatum<Record<string, unknown>>;
        tooltip.style("opacity", "0");
        d3.select(this as Element).attr("d", arc(datum) ?? "");
      });

    if (isDonut) {
      g.append("text")
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", "var(--text-primary)")
        .attr("font-size", Math.max(14, radius * 0.15))
        .attr("font-weight", "bold")
        .text(rows.length.toString());
      g.append("text")
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("y", Math.max(14, radius * 0.15) + 4)
        .attr("fill", "var(--text-secondary)")
        .attr("font-size", Math.max(10, radius * 0.1))
        .text("items");
    }

    if (showLegend) {
      const legend = svg.append("g")
        .attr("transform", `translate(${centerX + radius + 16},${centerY - (rows.length * 18) / 2})`);

      rows.slice(0, 12).forEach((row, i) => {
        const lg = legend.append("g").attr("transform", `translate(0,${i * 20})`);
        lg.append("rect").attr("width", 10).attr("height", 10).attr("rx", 2)
          .attr("fill", colorScale(String(row[lblKey])));
        lg.append("text")
          .attr("x", 14).attr("y", 9)
          .attr("fill", "#8888aa").attr("font-size", "11px")
          .text(String(row[lblKey]).slice(0, 14));
      });
    }
  }, [dataset, config, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <svg ref={svgRef} width={dims.width} height={dims.height} />
    </div>
  );
}
