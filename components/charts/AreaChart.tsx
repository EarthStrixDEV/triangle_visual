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

export default function AreaChart({ dataset, config }: Props) {
  const margin = { top: 20, right: 20, bottom: 50, left: 55 };
  const [wrapperRef, dims] = useChartDimensions(margin);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || dims.boundedWidth <= 0 || dims.boundedHeight <= 0) return;
    const { xAxis, yAxis, colorScheme, showGrid, lineInterpolation } = config;
    if (!xAxis || !yAxis) return;

    const rows = dataset.rows.filter((r) => r[xAxis] != null && r[yAxis] != null);
    if (!rows.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const g = svg.append("g").attr("transform", `translate(${dims.margin.left},${dims.margin.top})`);

    const xCol = dataset.columns.find((c) => c.name === xAxis);
    const isNumericX = xCol?.type === "number" || xCol?.type === "year";
    const isYearX = xCol?.type === "year";
    const yVals = rows.map((r) => Number(r[yAxis]));

    // Sort chronologically for year columns
    const sortedRows = isYearX
      ? [...rows].sort((a, b) => Number(a[xAxis]) - Number(b[xAxis]))
      : rows;

    const xScale = isNumericX
      ? d3.scaleLinear()
          .domain(d3.extent(sortedRows.map((r) => Number(r[xAxis]))) as [number, number])
          .range([0, dims.boundedWidth])
      : d3.scalePoint()
          .domain(sortedRows.map((r) => String(r[xAxis])))
          .range([0, dims.boundedWidth])
          .padding(0.3);

    const yScale = d3.scaleLinear()
      .domain([0, (d3.max(yVals) ?? 0) * 1.1])
      .range([dims.boundedHeight, 0]);

    if (showGrid) {
      g.append("g")
        .call(d3.axisLeft(yScale).tickSize(-dims.boundedWidth).tickFormat(() => ""))
        .call((g) => g.select(".domain").remove())
        .call((g) => g.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.06)"));
    }

    const axisXBase = d3.axisBottom(xScale as d3.ScaleLinear<number, number>).ticks(6);
    const axisXGen = isNumericX
      ? (isYearX ? axisXBase.tickFormat(d3.format('d')) : axisXBase)
      : d3.axisBottom(xScale as d3.ScalePoint<string>);

    g.append("g").call(axisXGen)
      .attr("transform", `translate(0,${dims.boundedHeight})`)
      .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
      .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "11px").attr("text-anchor", "end").attr("transform", "rotate(-30)"));

    g.append("g").call(d3.axisLeft(yScale).ticks(5))
      .call((g) => g.select(".domain").attr("stroke", "rgba(255,255,255,0.1)"))
      .call((g) => g.selectAll(".tick line").remove())
      .call((g) => g.selectAll("text").attr("fill", "#8888aa").attr("font-size", "11px"));

    const curveMap: Record<string, d3.CurveFactory> = {
      linear: d3.curveLinear,
      monotone: d3.curveMonotoneX,
      step: d3.curveStep,
    };
    const curve = curveMap[lineInterpolation] ?? d3.curveMonotoneX;
    const getX = (d: Record<string, unknown>) =>
      isNumericX
        ? (xScale as d3.ScaleLinear<number, number>)(Number(d[xAxis]))
        : ((xScale as d3.ScalePoint<string>)(String(d[xAxis])) ?? 0);

    const colors = COLOR_SCHEMES[colorScheme];

    const gradId = `area-grad-${Math.random().toString(36).slice(2, 7)}`;
    const defs = svg.append("defs");
    const grad = defs.append("linearGradient").attr("id", gradId)
      .attr("x1", "0").attr("x2", "0").attr("y1", "0").attr("y2", "1");
    grad.append("stop").attr("offset", "0%").attr("stop-color", colors[0]).attr("stop-opacity", 0.6);
    grad.append("stop").attr("offset", "100%").attr("stop-color", colors[0]).attr("stop-opacity", 0.02);

    const areaGen = d3.area<Record<string, unknown>>()
      .x(getX).y0(dims.boundedHeight).y1((d) => yScale(Number(d[yAxis]))).curve(curve);

    g.append("path").datum(sortedRows)
      .attr("fill", `url(#${gradId})`)
      .attr("d", areaGen);

    const lineGen = d3.line<Record<string, unknown>>()
      .x(getX).y((d) => yScale(Number(d[yAxis]))).curve(curve);

    const path = g.append("path").datum(sortedRows)
      .attr("fill", "none")
      .attr("stroke", colors[0])
      .attr("stroke-width", 2.5)
      .attr("d", lineGen);

    const totalLength = path.node()?.getTotalLength() ?? 0;
    path.attr("stroke-dasharray", `${totalLength} ${totalLength}`)
      .attr("stroke-dashoffset", totalLength)
      .transition().duration(800).ease(d3.easeCubicOut)
      .attr("stroke-dashoffset", 0);

    const tooltip = d3.select("#chart-tooltip");
    g.selectAll(".dot").data(sortedRows).join("circle")
      .attr("class", "dot")
      .attr("cx", getX).attr("cy", (d) => yScale(Number(d[yAxis])))
      .attr("r", 0).attr("fill", colors[0]).attr("stroke", "#0a0a0f").attr("stroke-width", 2)
      .transition().delay(500).duration(300).attr("r", 3.5);

    g.selectAll(".dot")
      .on("mouseover", function (event, d: unknown) {
        const row = d as Record<string, unknown>;
        tooltip.style("opacity", "1").html(`${row[xAxis]}: ${Number(row[yAxis]).toLocaleString()}`);
        d3.select(this as Element).attr("r", 6);
      })
      .on("mousemove", (event) => tooltip.style("left", `${event.clientX + 12}px`).style("top", `${event.clientY - 10}px`))
      .on("mouseleave", function () { tooltip.style("opacity", "0"); d3.select(this as Element).attr("r", 3.5); });
  }, [dataset, config, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <svg ref={svgRef} width={dims.width} height={dims.height} />
    </div>
  );
}
