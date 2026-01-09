
import React, { useMemo, useEffect, useRef } from 'react';
import CytoscapeComponent from 'react-cytoscapejs';
import cytoscape from 'cytoscape';

export default function GraphViewer({ graph, activeStateIds }) {
    // graph = { states: [], transitions: [] }
    // activeStateIds = ["0", "2"] (States currently active in simulation for highlighting)

    const elements = useMemo(() => {
        if (!graph) return [];

        const nodes = graph.states.map(s => ({
            data: {
                id: s.id,
                label: s.label ? `${s.name}\n(${s.label})` : s.name,
                isInitial: s.isInitial,
                isFinal: s.isFinal
            },
            position: { x: s.x, y: s.y },
            classes: [
                s.isInitial ? 'initial' : '',
                s.isFinal ? 'final' : '',
                activeStateIds?.includes(s.id) ? 'active' : ''
            ].join(' ')
        }));

        // Group transitions by source+target to combine labels if needed, 
        // but JFLAP usually has distinct edges.
        // To make it pretty, let's keep them separate but maybe standard bezier.
        const edges = graph.transitions.map((t, idx) => ({
            data: {
                source: t.from,
                target: t.to,
                label: t.read || "λ"
            },
            classes: 'autorotate'
        }));

        return [...nodes, ...edges];
    }, [graph, activeStateIds]);

    const stylesheet = [
        {
            selector: 'node',
            style: {
                'background-color': '#666',
                'label': 'data(label)',
                'text-valign': 'center',
                'text-halign': 'center',
                'color': '#fff',
                'text-outline-width': 2,
                'text-outline-color': '#666',
                'width': 50,
                'height': 50,
                'font-size': '12px'
            }
        },
        {
            selector: '.initial',
            style: {
                'background-color': '#2563eb', // Blue
                'border-width': 2,
                'border-color': '#fff'
            }
        },
        {
            selector: '.final',
            style: {
                'border-width': 4,
                'border-color': '#10b981', // Green double border effect (simulated with width)
                'background-color': '#059669'
            }
        },
        {
            selector: '.active',
            style: {
                'background-color': '#f59e0b', // Amber/Orange highlighting
                'width': 60,
                'height': 60,
                'transition-property': 'background-color, width, height',
                'transition-duration': '0.3s'
            }
        },
        {
            selector: 'edge',
            style: {
                'width': 2,
                'line-color': '#94a3b8',
                'target-arrow-color': '#94a3b8',
                'target-arrow-shape': 'triangle',
                'curve-style': 'bezier',
                'label': 'data(label)',
                'text-rotation': 'autorotate',
                'text-margin-y': -10,
                'color': '#cbd5e1',
                'font-size': '10px'
            }
        }
    ];

    const cyRef = useRef(null);

    useEffect(() => {
        if (cyRef.current) {
            // Fit logic or auto-layout if no positions
            // But JFLAP usually provides positions (x,y).
            // Since we provided positions, we should just fit.
            cyRef.current.fit();
        }
    }, [graph]);

    return (
        <div className="w-full h-full bg-slate-900 rounded-lg overflow-hidden border border-slate-700 shadow-inner">
            <CytoscapeComponent
                elements={elements}
                style={{ width: '100%', height: '100%' }}
                stylesheet={stylesheet}
                cy={cy => { cyRef.current = cy; }}
                layout={{ name: 'preset' }} // Use JFLAP coordinates
                wheelSensitivity={0.2}
            />
        </div>
    );
}
