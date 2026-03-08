"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { useChartDimensions } from "@/hooks/useChartDimensions";
import type { WidgetConfig } from "@/lib/types/widget";
import type { DataSet } from "@/lib/types/dataset";
import { COLOR_SCHEMES } from "@/lib/charts/colors";

interface Props {
  dataset: DataSet;
  config: WidgetConfig;
}

export default function HeatmapChart({ dataset, config }: Props) {
  const margin = { top: 30, right: 30, bottom: 60, left: 70 };
  const [wrapperRef, dims] = useChartDimensions(margin);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || dims.boundedWidth <= 0 || dims.boundedHeight <= 0) return;
    const { xAxis, yAxis, valueAxis, colorScheme } = config;
    const valKey = valueAxis ?? config.groupBy;
    if (!xAxis || !yAxis || !valKey) return;

    const rows = dataset.rows.filter((r) => r[xAxis] != null && r[yAxis] != null && r[valKey] != null);
    if (!rows.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const g = svg.append("g").attr("transform", `translate(${dims.margin.left},${dims.margin.top})`);

    const xVals = Array.from(new Set(rows.map((r) => String(r[xAxis]))));
    const yVals = Array.from(new Set(rows.map((r) => String(r[yAxis]))));
    const numVals = rows.map((r) => Number(r[valKey]));

    const xScale = d3.scaleBand().domain(xVals).range([0, dims.boundedWidth]).padding(0.05);
    const yScale = d3.scaleBand().domain(yVals).range([0, dims.boundedHeight]).padding(0.05);
    const colors = COLOR_SCHEMES[colorScheme];
    const colorScale = d3.scaleSequential()
      .domain(d3.extent(numVals) as [number, number])
      .interpolator(d3.interpolateRgbBasis([colors[colors.length - 1], colors[0]]));

    g.append("g").call(d3.axisBottom(xScale))
      .attr("transform", `translate(0,${dims.boundedHeight})`)
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "10px").attr("text-anchor", "end").attr("transform", "rotate(-35)"));

    g.append("g").call(d3.axisLeft(yScale))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "10px"));

    const tooltip = d3.select("#chart-tooltip");
    g.selectAll(".cell").data(rows).join("rect")
      .attr("class", "cell")
      .attr("x", (d) => xScale(String(d[xAxis]))!)
      .attr("y", (d) => yScale(String(d[yAxis]))!)
      .attr("width", xScale.bandwidth())
      .attr("height", yScale.bandwidth())
      .attr("rx", 2)
      .attr("fill", "#0a0a0f")
      .attr("opacity", 0)
      .transition().duration(600).delay((_, i) => i * 3)
      .attr("fill", (d) => colorScale(Number(d[valKey])))
      .attr("opacity", 1);

    g.selectAll(".cell")
      .on("mouseover", function (event, d: unknown) {
        const row = d as Record<string, unknown>;
        tooltip.style("opacity", "1")
          .html(`${row[xAxis]} × ${row[yAxis]}: ${Number(row[valKey]).toLocaleString()}`);
        d3.select(this as Element).attr("stroke", "white").attr("stroke-width", 1);
      })
      .on("mousemove", (event) => tooltip.style("left", `${event.clientX + 12}px`).style("top", `${event.clientY - 10}px`))
      .on("mouseleave", function () { tooltip.style("opacity", "0"); d3.select(this as Element).attr("stroke", "none"); });
  }, [dataset, config, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <svg ref={svgRef} width={dims.width} height={dims.height} />
    </div>
  );
}
