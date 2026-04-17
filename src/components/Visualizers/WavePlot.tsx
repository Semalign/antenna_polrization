/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { PolarizationState } from '../../types';

interface WavePlotProps {
  state: PolarizationState;
}

export default function WavePlot({ state }: WavePlotProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const margin = { top: 10, right: 10, bottom: 20, left: 30 };
    const width = 300 - margin.left - margin.right;
    const height = 120 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([0, 2 * Math.PI]).range([0, width]);
    const y = d3.scaleLinear().domain([-2.2, 2.2]).range([height, 0]);

    // X Axis
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(() => ''))
      .attr('class', 'text-gray-600 opacity-30');

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(y).ticks(3))
      .attr('class', 'text-gray-600 opacity-30');

    // EX path
    const pathX = g.append('path')
      .attr('fill', 'none')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2);

    // EY path
    const pathY = g.append('path')
      .attr('fill', 'none')
      .attr('stroke', '#fca5a5')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,2');

    const dataSteps = d3.range(0, 2 * Math.PI, 0.1);
    
    const lineGeneratorX = (timeOffset: number) => d3.line<number>()
      .x((d) => x(d))
      .y(d => y(state.ex * Math.cos(d - timeOffset + state.phaseX)));

    const lineGeneratorY = (timeOffset: number) => d3.line<number>()
      .x((d) => x(d))
      .y(d => y(state.ey * Math.cos(d - timeOffset + state.phaseY)));

    // Labels
    g.append('text').attr('x', 5).attr('y', 15).attr('fill', '#ef4444').attr('font-size', '9px').attr('font-weight', 'bold').text('Ex');
    g.append('text').attr('x', 25).attr('y', 15).attr('fill', '#fca5a5').attr('font-size', '9px').attr('font-weight', 'bold').text('Ey');

    let animationId: number;
    let startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000;
      const timeOffset = elapsed * 3; // Match 3D speed

      pathX.attr('d', lineGeneratorX(timeOffset)(dataSteps));
      pathY.attr('d', lineGeneratorY(timeOffset)(dataSteps));

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, [state]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center px-1">
        <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Temporal Components</span>
      </div>
      <svg 
        ref={svgRef} 
        viewBox="0 0 300 120" 
        className="w-full h-auto bg-black/40 rounded-lg border border-white/5"
      />
    </div>
  );
}
