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

type BubbleNode = d3.SimulationNodeDatum & Record<string, unknown> & {
  r: number;
  id: number;
};

export default function BubbleChart({ dataset, config }: Props) {
  const margin = { top: 20, right: 20, bottom: 20, left: 20 };
  const [wrapperRef, dims] = useChartDimensions(margin);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || dims.boundedWidth <= 0 || dims.boundedHeight <= 0) return;
    const { labelAxis, sizeAxis, groupBy, colorScheme } = config;
    const lblKey = labelAxis ?? config.xAxis;
    const sizeKey = sizeAxis ?? config.yAxis;
    if (!lblKey || !sizeKey) return;

    const rows = dataset.rows.filter((r) => r[lblKey] != null && r[sizeKey] != null);
    if (!rows.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const sizeVals = rows.map((r) => Number(r[sizeKey]));
    const rScale = d3.scaleSqrt().domain([0, d3.max(sizeVals)!]).range([10, 60]);
    const groups = groupBy
      ? Array.from(new Set(rows.map((r) => String(r[groupBy]))))
      : rows.map((r) => String(r[lblKey]));
    const colorScale = getColorScale(colorScheme, groups);

    const nodes: BubbleNode[] = rows.map((r, i) => ({
      ...r,
      r: rScale(Number(r[sizeKey])),
      x: dims.width / 2 + (Math.random() - 0.5) * dims.boundedWidth * 0.5,
      y: dims.height / 2 + (Math.random() - 0.5) * dims.boundedHeight * 0.5,
      id: i,
    }));

    const sim = d3.forceSimulation<BubbleNode>(nodes)
      .force("charge", d3.forceManyBody().strength(5))
      .force("center", d3.forceCenter(dims.width / 2, dims.height / 2))
      .force("collide", d3.forceCollide<BubbleNode>().radius((d) => d.r + 3).strength(0.8))
      .stop();

    for (let i = 0; i < 120; i++) sim.tick();

    const tooltip = d3.select("#chart-tooltip");
    const circles = svg.selectAll<SVGCircleElement, BubbleNode>(".bubble")
      .data(nodes)
      .join("circle")
      .attr("class", "bubble")
      .attr("cx", (d) => d.x ?? 0)
      .attr("cy", (d) => d.y ?? 0)
      .attr("r", 0)
      .attr("fill", (d) => colorScale(groupBy ? String(d[groupBy]) : String(d[lblKey])))
      .attr("fill-opacity", 0.8)
      .attr("stroke", "rgba(255,255,255,0.1)")
      .attr("stroke-width", 1);

    circles.transition().duration(600).delay((_, i) => i * 10)
      .attr("r", (d) => d.r);

    svg.selectAll<SVGTextElement, BubbleNode>(".bubble-label")
      .data(nodes)
      .join("text")
      .attr("class", "bubble-label")
      .attr("x", (d) => d.x ?? 0)
      .attr("y", (d) => (d.y ?? 0) + 4)
      .attr("text-anchor", "middle")
      .attr("fill", "rgba(255,255,255,0.8)")
      .attr("font-size", (d) => Math.max(9, Math.min(14, d.r / 3)))
      .attr("pointer-events", "none")
      .text((d) => String(d[lblKey]).slice(0, 10));

    circles
      .on("mouseover", function (event, d) {
        tooltip.style("opacity", "1")
          .html(`${d[lblKey]}: ${Number(d[sizeKey]).toLocaleString()}`);
        d3.select(this).attr("fill-opacity", 1);
      })
      .on("mousemove", (event) =>
        tooltip.style("left", `${event.clientX + 12}px`).style("top", `${event.clientY - 10}px`)
      )
      .on("mouseleave", function () {
        tooltip.style("opacity", "0");
        d3.select(this).attr("fill-opacity", 0.8);
      });
  }, [dataset, config, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <svg ref={svgRef} width={dims.width} height={dims.height} />
    </div>
  );
}
