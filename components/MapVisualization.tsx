import React, { useRef, useEffect, useState } from 'react';
import type { FeatureCollection, GeoJsonProperties, Geometry } from 'geojson';
import type { FlightData, Airport } from '../types';

declare const d3: any;
declare const topojson: any;

interface MapVisualizationProps {
  flightData: FlightData[];
  targetAirport: Airport;
}

export const MapVisualization: React.FC<MapVisualizationProps> = ({ flightData, targetAirport }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [worldData, setWorldData] = useState<FeatureCollection<Geometry, GeoJsonProperties> | null>(null);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(response => response.json())
      .then(data => {
        setWorldData(topojson.feature(data, data.objects.countries));
      });
  }, []);

  useEffect(() => {
    if (!worldData || !svgRef.current || !containerRef.current) return;

    const { width, height } = containerRef.current.getBoundingClientRect();
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    const projection = d3.geoMercator()
      .center([30, 35]) // Center between Europe and Asia for a global view
      .scale(Math.min(width, height) / 3.5) // Zoom out to see more of the world
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    // Zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.8, 12])
      .on('zoom', (event: any) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    const g = svg.append('g');

    // Draw world map
    g.selectAll('path')
      .data(worldData.features)
      .enter().append('path')
      .attr('d', path)
      .attr('fill', '#4A5568') // gray-700
      .attr('stroke', '#2D3748') // gray-800
      .attr('stroke-width', 0.5);

    // Tooltip
    const tooltip = d3.select(containerRef.current)
        .append("div")
        .attr("class", "absolute z-10 p-2 text-xs bg-gray-900 text-white rounded-md border border-gray-600 pointer-events-none opacity-0 transition-opacity")
        .style("transform", "translate(-50%, -110%)");

    const maxFlights = d3.max(flightData, (d: FlightData) => d.flight_count) || 1;
    const radiusScale = d3.scaleSqrt().domain([0, maxFlights]).range([3, 15]);

    // Draw flight paths (arcs)
    g.selectAll('path.flight-path')
      .data(flightData)
      .enter()
      .append('path')
      .attr('class', 'flight-path')
      .attr('id', (_: any, i: number) => `path-${i}`)
      .attr('d', (d: FlightData) => {
        const from = [d.longitude, d.latitude];
        const to = [targetAirport.lon, targetAirport.lat];
        const geoLine = { type: 'LineString', coordinates: [from, to] };
        return path(geoLine);
      })
      .attr('fill', 'none')
      .attr('stroke', '#0891B2') // cyan-600
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.3);

    // Draw origin points
    g.selectAll('circle.origin')
      .data(flightData)
      .enter()
      .append('circle')
      .attr('class', 'origin')
      .attr('cx', (d: FlightData) => projection([d.longitude, d.latitude])![0])
      .attr('cy', (d: FlightData) => projection([d.longitude, d.latitude])![1])
      .attr('r', (d: FlightData) => radiusScale(d.flight_count))
      .attr('fill', '#67E8F9') // cyan-300
      .attr('stroke', '#0891B2') // cyan-600
      .attr('stroke-width', 1)
      .attr('fill-opacity', 0.7)
      .on("mouseover", (event: MouseEvent, d: FlightData) => {
        tooltip.transition().duration(200).style("opacity", .9);
        tooltip.html(`<strong>${d.departure_city}, ${d.departure_country}</strong><br/>Flights: ${d.flight_count}`)
          .style("left", `${event.pageX - containerRef.current!.offsetLeft}px`)
          .style("top", `${event.pageY - containerRef.current!.offsetTop}px`);
      })
      .on("mouseout", () => {
        tooltip.transition().duration(500).style("opacity", 0);
      });
      

    // Draw target airport
    const targetCoords = projection([targetAirport.lon, targetAirport.lat])!;
    g.append('circle')
      .attr('cx', targetCoords[0])
      .attr('cy', targetCoords[1])
      .attr('r', 6)
      .attr('fill', '#FBBF24') // amber-400
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);
    
    g.append('text')
     .attr('x', targetCoords[0] + 8)
     .attr('y', targetCoords[1] + 4)
     .text(targetAirport.code)
     .attr('fill', '#FBBF24')
     .attr('font-size', '12px')
     .attr('font-weight', 'bold');

    // Add airplanes to animate
    const airplanes = g.selectAll('path.airplane')
        .data(flightData)
        .enter()
        .append('path')
        .attr('class', 'airplane')
        .attr('d', 'M0,-7 L2,-5 L2,-2 L8,2 L2,3 L4,7 L2,7 L0,9 L-2,7 L-4,7 L-2,3 L-8,2 L-2,-2 L-2,-5 Z') // Realistic airplane shape
        .attr('fill', 'white')
        .attr('stroke', '#A0AEC0') // gray-500
        .attr('stroke-width', 0.5);
    
    // Animation function
    function animatePlanes() {
        airplanes.each(function(_: any, i: number) {
            const plane = d3.select(this);
            const pathNode = g.select(`#path-${i}`).node();
            
            if (!pathNode) return;

            (function transition() {
                plane.transition()
                    .duration(2500 + Math.random() * 2500) // Random duration 2.5s-5s
                    .delay(Math.random() * 4000)       // Random start delay 0s-4s
                    .ease(d3.easeLinear)
                    .attrTween('transform', () => {
                        const length = pathNode.getTotalLength();
                        return function(t: number) {
                            const point = pathNode.getPointAtLength(t * length);
                            // Get a point slightly ahead to calculate the angle
                            const nextPoint = pathNode.getPointAtLength(Math.min((t + 0.001) * length, length));
                            
                            const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * (180 / Math.PI);
                            
                            return `translate(${point.x}, ${point.y}) rotate(${angle + 90}) scale(0.6)`;
                        };
                    })
                    .on('end', transition); // Loop animation
            })();
        });
    }
    
    animatePlanes();

  }, [worldData, flightData, targetAirport]);
  
  return (
    <div ref={containerRef} className="w-full h-full relative bg-gray-900">
      <svg ref={svgRef} width="100%" height="100%"></svg>
    </div>
  );
};