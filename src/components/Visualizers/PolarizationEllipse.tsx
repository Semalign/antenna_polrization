/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { PolarizationState } from '../../types';

interface PolarizationEllipseProps {
  state: PolarizationState;
}

export default function PolarizationEllipse({ state }: PolarizationEllipseProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const { ex, ey, phaseX, phaseY } = state;

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 200;
    const height = 200;
    const margin = 20;
    const radius = Math.min(width, height) / 2 - margin;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg.append("g")
      .attr("transform", `translate(${width / 2}, ${height / 2})`);

    // Axes
    g.append("line")
      .attr("x1", -radius)
      .attr("y1", 0)
      .attr("x2", radius)
      .attr("y2", 0)
      .attr("stroke", "#444")
      .attr("stroke-dasharray", "2,2");

    g.append("line")
      .attr("x1", 0)
      .attr("y1", -radius)
      .attr("x2", 0)
      .attr("y2", radius)
      .attr("stroke", "#444")
      .attr("stroke-dasharray", "2,2");

    // Ellipse Points
    const numPoints = 100;
    const points: [number, number][] = [];
    for (let i = 0; i <= numPoints; i++) {
        const t = (i / numPoints) * 2 * Math.PI;
        const x = ex * Math.cos(t + phaseX);
        const y = ey * Math.cos(t + phaseY);
        points.push([x * radius, -y * radius]); 
    }

    const line = d3.line<[number, number]>()
      .curve(d3.curveLinear);

    g.append("path")
      .datum(points)
      .attr("fill", "none")
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 2)
      .attr("opacity", 0.3)
      .attr("d", line);

    // Live Dot
    const dot = g.append("circle")
      .attr("r", 4)
      .attr("fill", "#ef4444")
      .attr("filter", "blur(1px)");

    // Live Vector
    const vector = g.append("line")
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 2)
      .attr("x1", 0)
      .attr("y1", 0);

    let animationId: number;
    let startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000;
      const t = elapsed * 3; // Sync speed
      
      const x = ex * Math.cos(t + phaseX) * radius;
      const y = -ey * Math.cos(t + phaseY) * radius;

      dot.attr("cx", x).attr("cy", y);
      vector.attr("x2", x).attr("y2", y);

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    // Labels
    g.append("text")
      .attr("x", radius + 5)
      .attr("y", 0)
      .attr("fill", "#888")
      .attr("font-size", "10px")
      .attr("dominant-baseline", "middle")
      .text("Ex");

    g.append("text")
      .attr("x", 0)
      .attr("y", -radius - 5)
      .attr("fill", "#888")
      .attr("font-size", "10px")
      .attr("text-anchor", "middle")
      .text("Ey");

    // Receiver orientation arrow
    const recAngleRad = (state.receiverAngle * Math.PI) / 180;
    const rx = Math.cos(recAngleRad) * radius;
    const ry = -Math.sin(recAngleRad) * radius;

    g.append("line")
      .attr("x1", -rx)
      .attr("y1", -ry)
      .attr("x2", rx)
      .attr("y2", ry)
      .attr("stroke", "#fbbf24")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "4,2");

    return () => cancelAnimationFrame(animationId);
  }, [ex, ey, phaseX, phaseY, state.receiverAngle]);

  return (
    <div className="flex flex-col items-center">
      <svg ref={svgRef} width={200} height={200} className="bg-transparent" />
      <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">XY Plane Cross-Section</span>
    </div>
  );
}
