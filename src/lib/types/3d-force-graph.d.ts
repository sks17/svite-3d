/**
 * Ambient type declarations for 3d-force-graph
 */

declare module '3d-force-graph' {
	interface GraphNode {
		id: string;
		label?: string;
		group?: string;
		color?: string;
		size?: number;
		fx?: number;
		fy?: number;
		fz?: number;
		x?: number;
		y?: number;
		z?: number;
	}

	interface GraphLink {
		source: string;
		target: string;
		color?: string;
		width?: number;
		curvature?: number;
	}

	interface ForceGraph3DInstance {
		graphData(data: { nodes: GraphNode[]; links: GraphLink[] }): this;
		nodeColor(fn: (node: GraphNode) => string): this;
		nodeVal(fn: (node: GraphNode) => number): this;
		linkColor(fn: (link: GraphLink) => string): this;
		linkWidth(fn: (link: GraphLink) => number): this;
		linkCurvature(fn: (link: GraphLink) => number): this;
		enableNodeDrag(enabled: boolean): this;
		onNodeDragEnd(fn: (node: GraphNode) => void): this;
		onNodeHover(fn: (node: GraphNode | null) => void): this;
		onNodeClick(fn: (node: GraphNode) => void): this;
		dispose?(): void;
	}

	function ForceGraph3D(): (container: HTMLElement) => ForceGraph3DInstance;
	export default ForceGraph3D;
}
