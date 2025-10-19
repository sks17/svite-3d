import { writable, type Writable } from 'svelte/store';
import type { GraphData, GraphNode, GraphPatch, PositionData } from '../types/graph.js';
import { isBrowser } from '../utils/ssr.js';

const STORAGE_KEY = 'graph-positions';

// Create the main graph store
export const graph: Writable<GraphData> = writable({
	nodes: [],
	links: []
});

/**
 * Set the complete graph data
 */
export function setGraph(data: GraphData): void {
	graph.set(data);
}

/**
 * Patch the graph data with additions, updates, or removals
 */
export function patchGraph(patch: GraphPatch): void {
	graph.update(currentGraph => {
		let newGraph = { ...currentGraph };

		// Add new data
		if (patch.add) {
			newGraph.nodes = [...newGraph.nodes, ...patch.add.nodes];
			newGraph.links = [...newGraph.links, ...patch.add.links];
		}

		// Update existing data
		if (patch.update) {
			if (patch.update.nodes) {
				newGraph.nodes = newGraph.nodes.map(node => {
					const update = patch.update!.nodes?.find(n => n.id === node.id);
					return update ? { ...node, ...update } : node;
				});
			}
			if (patch.update.links) {
				newGraph.links = newGraph.links.map(link => {
					const update = patch.update!.links?.find(l => 
						l.source === link.source && l.target === link.target
					);
					return update ? { ...link, ...update } : link;
				});
			}
		}

		// Remove nodes and links
		if (patch.remove) {
			if (patch.remove.nodeIds) {
				newGraph.nodes = newGraph.nodes.filter(node => 
					!patch.remove!.nodeIds!.includes(node.id)
				);
				// Also remove links connected to removed nodes
				newGraph.links = newGraph.links.filter(link => 
					!patch.remove!.nodeIds!.includes(link.source) && 
					!patch.remove!.nodeIds!.includes(link.target)
				);
			}
			if (patch.remove.linkIds) {
				newGraph.links = newGraph.links.filter((link, index) => 
					!patch.remove!.linkIds!.includes(index.toString())
				);
			}
		}

		return newGraph;
	});
}

/**
 * Save node positions to session storage
 */
export function savePositions(positions: PositionData): void {
	if (!isBrowser) return;
	
	try {
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
	} catch (error) {
		console.warn('Failed to save positions to sessionStorage:', error);
	}
}

/**
 * Load node positions from session storage
 */
export function loadPositions(): PositionData {
	if (!isBrowser) return {};
	
	try {
		const stored = sessionStorage.getItem(STORAGE_KEY);
		return stored ? JSON.parse(stored) : {};
	} catch (error) {
		console.warn('Failed to load positions from sessionStorage:', error);
		return {};
	}
}

/**
 * Apply saved positions to nodes
 */
export function applySavedPositions(nodes: GraphNode[]): GraphNode[] {
	const savedPositions = loadPositions();
	
	return nodes.map(node => {
		const position = savedPositions[node.id];
		if (position) {
			return {
				...node,
				fx: position.x,
				fy: position.y,
				fz: position.z
			};
		}
		return node;
	});
}

/**
 * Initialize graph with dummy data and apply saved positions
 */
export function initializeGraph(): void {
	const dummyData: GraphData = {
		nodes: Array.from({ length: 20 }, (_, i) => ({
			id: `node-${i}`,
			label: `Node ${i}`,
			group: `group-${i % 4}`,
			degree: Math.floor(Math.random() * 50) + 10, // Simulate degree/connectivity
			size: Math.random() * 10 + 5
		})),
		links: Array.from({ length: 30 }, (_, i) => ({
			source: `node-${Math.floor(Math.random() * 20)}`,
			target: `node-${Math.floor(Math.random() * 20)}`,
			width: Math.random() * 3 + 1
		}))
	};

	// Apply saved positions to dummy nodes
	dummyData.nodes = applySavedPositions(dummyData.nodes);
	
	setGraph(dummyData);
}
