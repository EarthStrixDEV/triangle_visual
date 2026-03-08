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

export default function ScatterChart({ dataset, config }: Props) {
  const margin = { top: 20, right: 20, bottom: 50, left: 55 };
  const [wrapperRef, dims] = useChartDimensions(margin);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || dims.boundedWidth <= 0 || dims.boundedHeight <= 0) return;
    const { xAxis, yAxis, groupBy, colorScheme, showGrid } = config;
    if (!xAxis || !yAxis) return;

    const rows = dataset.rows.filter((r) => r[xAxis] != null && r[yAxis] != null);
    if (!rows.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const g = svg.append("g").attr("transform", `translate(${dims.margin.left},${dims.margin.top})`);

    const xVals = rows.map((r) => Number(r[xAxis]));
    const yVals = rows.map((r) => Number(r[yAxis]));
    const xScale = d3.scaleLinear().domain(d3.extent(xVals) as [number, number]).nice().range([0, dims.boundedWidth]);
    const yScale = d3.scaleLinear().domain(d3.extent(yVals) as [number, number]).nice().range([dims.boundedHeight, 0]);

    if (showGrid) {
      g.append("g").call(d3.axisLeft(yScale).tickSize(-dims.boundedWidth).tickFormat(() => ""))
        .call((g) => g.select(".domain").remove())
        .call((g) => g.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.06)"));
      g.append("g").call(d3.axisBottom(xScale).tickSize(dims.boundedHeight).tickFormat(() => ""))
        .call((g) => g.select(".domain").remove())
        .call((g) => g.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.06)").attr("transform", `translate(0,-${dims.boundedHeight})`));
    }

    g.append("g").call(d3.axisBottom(xScale).ticks(6))
      .attr("transform", `translate(0,${dims.boundedHeight})`)
      .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
      .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "11px"));

    g.append("g").call(d3.axisLeft(yScale).ticks(5))
      .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
      .call((g) => g.selectAll(".tick line").remove())
      .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "11px"));

    const groups = groupBy ? Array.from(new Set(rows.map((r) => String(r[groupBy])))) : ["default"];
    const colorScale = getColorScale(colorScheme, groups);

    const tooltip = d3.select("#chart-tooltip");
    const dots = g.selectAll(".dot").data(rows).join("circle")
      .attr("class", "dot")
      .attr("cx", (d) => xScale(Number(d[xAxis])))
      .attr("cy", (d) => yScale(Number(d[yAxis])))
      .attr("r", 0)
      .attr("fill", (d) => colorScale(groupBy ? String(d[groupBy]) : "default"))
      .attr("fill-opacity", 0.8)
      .attr("stroke", "none");

    dots.transition().duration(500).delay((_, i) => i * 2)
      .attr("r", 5);

    dots.on("mouseover", function (event, d: unknown) {
        const row = d as Record<string, unknown>;
        tooltip.style("opacity", "1")
          .html(`x: ${Number(row[xAxis]).toFixed(2)}<br/>y: ${Number(row[yAxis]).toFixed(2)}${groupBy ? `<br/>${groupBy}: ${row[groupBy]}` : ""}`);
        d3.select(this as Element).attr("r", 8).attr("fill-opacity", 1);
      })
      .on("mousemove", (event) => tooltip.style("left", `${event.clientX + 12}px`).style("top", `${event.clientY - 10}px`))
      .on("mouseleave", function () { tooltip.style("opacity", "0"); d3.select(this as Element).attr("r", 5).attr("fill-opacity", 0.8); });

    // Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 10])
      .on("zoom", (event) => {
        g.attr("transform", `translate(${dims.margin.left + event.transform.x},${dims.margin.top + event.transform.y}) scale(${event.transform.k})`);
      });
    svg.call(zoom);
  }, [dataset, config, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <svg ref={svgRef} width={dims.width} height={dims.height} style={{ cursor: "crosshair" }} />
    </div>
  );
}
