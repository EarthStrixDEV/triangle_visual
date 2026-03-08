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

export default function BarChart({ dataset, config }: Props) {
  const margin = { top: 20, right: 20, bottom: 50, left: 55 };
  const [wrapperRef, dims] = useChartDimensions(margin);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || dims.boundedWidth <= 0 || dims.boundedHeight <= 0) return;

    const { xAxis, yAxis, colorScheme, barOrientation, showGrid } = config;
    if (!xAxis || !yAxis) return;

    const xCol = dataset.columns.find((c) => c.name === xAxis);
    const isYearX = xCol?.type === "year";

    let rows = dataset.rows.filter((r) => r[xAxis] != null && r[yAxis] != null);
    if (!rows.length) return;

    // Sort year columns chronologically
    if (isYearX) {
      rows = [...rows].sort((a, b) => Number(a[xAxis]) - Number(b[xAxis]));
    }

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg
      .append("g")
      .attr("transform", `translate(${dims.margin.left},${dims.margin.top})`);

    const isHorizontal = barOrientation === "horizontal";
    const xVals = [...new Set(rows.map((r) => String(r[xAxis])))];
    const yVals = rows.map((r) => Number(r[yAxis]));
    const yMax = d3.max(yVals) ?? 0;
    const colorScale = getColorScale(colorScheme, xVals);

    if (isHorizontal) {
      const yScale = d3.scaleBand().domain(xVals).range([0, dims.boundedHeight]).padding(0.25);
      const xScale = d3.scaleLinear().domain([0, yMax * 1.1]).range([0, dims.boundedWidth]);

      if (showGrid) {
        g.append("g").attr("class", "grid")
          .call(d3.axisBottom(xScale).tickSize(dims.boundedHeight).tickFormat(() => ""))
          .call((g) => g.select(".domain").remove())
          .call((g) => g.selectAll(".tick line")
            .attr("stroke", "rgba(255,255,255,0.06)").attr("transform", `translate(0,-${dims.boundedHeight})`));
      }

      g.append("g").call(d3.axisLeft(yScale))
        .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
        .call((g) => g.selectAll(".tick line").remove())
        .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "11px"));

      g.append("g").call(d3.axisBottom(xScale).ticks(5))
        .attr("transform", `translate(0,${dims.boundedHeight})`)
        .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
        .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "11px"));

      const bars = g.selectAll(".bar").data(rows).join("rect")
        .attr("class", "bar")
        .attr("y", (d) => yScale(String(d[xAxis]))!)
        .attr("height", yScale.bandwidth())
        .attr("x", 0)
        .attr("width", 0)
        .attr("fill", (d) => colorScale(String(d[xAxis])))
        .attr("rx", 3)
        .attr("opacity", 0.9);

      bars.transition().duration(600).ease(d3.easeCubicOut)
        .attr("width", (d) => xScale(Number(d[yAxis])));

      setupTooltip(bars, (d) => `${d[xAxis]}: ${Number(d[yAxis]).toLocaleString()}`);

    } else {
      const xScale = d3.scaleBand().domain(xVals).range([0, dims.boundedWidth]).padding(0.25);
      const yScale = d3.scaleLinear().domain([0, yMax * 1.1]).range([dims.boundedHeight, 0]);

      if (showGrid) {
        g.append("g").attr("class", "grid")
          .call(d3.axisLeft(yScale).tickSize(-dims.boundedWidth).tickFormat(() => ""))
          .call((g) => g.select(".domain").remove())
          .call((g) => g.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.06)"));
      }

      g.append("g").call(d3.axisLeft(yScale).ticks(5))
        .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
        .call((g) => g.selectAll(".tick line").remove())
        .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "11px"));

      g.append("g").call(d3.axisBottom(xScale))
        .attr("transform", `translate(0,${dims.boundedHeight})`)
        .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
        .call((g) => g.selectAll(".tick line").remove())
        .call((g) => g.selectAll("text")
          .attr("fill", "#8888aa")
          .attr("font-size", "11px")
          .attr("text-anchor", "end")
          .attr("transform", "rotate(-30)"));

      const bars = g.selectAll(".bar").data(rows).join("rect")
        .attr("class", "bar")
        .attr("x", (d) => xScale(String(d[xAxis]))!)
        .attr("width", xScale.bandwidth())
        .attr("y", dims.boundedHeight)
        .attr("height", 0)
        .attr("fill", (d) => colorScale(String(d[xAxis])))
        .attr("rx", 3)
        .attr("opacity", 0.9);

      bars.transition().duration(600).ease(d3.easeCubicOut)
        .attr("y", (d) => yScale(Number(d[yAxis])))
        .attr("height", (d) => dims.boundedHeight - yScale(Number(d[yAxis])));

      setupTooltip(bars, (d) => `${d[xAxis]}: ${Number(d[yAxis]).toLocaleString()}`);
    }
  }, [dataset, config, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <svg ref={svgRef} width="100%" height="100%" />
    </div>
  );
}

function setupTooltip(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  selection: d3.Selection<any, Record<string, unknown>, SVGGElement, unknown>,
  getText: (d: Record<string, unknown>) => string
) {
  const tooltip = d3.select("#chart-tooltip");
  selection
    .on("mouseover", function (event, d) {
      tooltip.style("opacity", "1").html(getText(d));
      d3.select(this).attr("opacity", 1);
    })
    .on("mousemove", function (event) {
      tooltip
        .style("left", `${event.clientX + 12}px`)
        .style("top", `${event.clientY - 10}px`);
    })
    .on("mouseleave", function () {
      tooltip.style("opacity", "0");
      d3.select(this).attr("opacity", 0.9);
    });
}
