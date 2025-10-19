/**
 * TypeScript interfaces for 3D force graph data structures
 */

export interface GraphNode {
	id: string;
	label?: string;
	group?: string;
	color?: string;
	size?: number;
	fx?: number;
	fy?: number;
	fz?: number;
}

export interface GraphLink {
	source: string;
	target: string;
	color?: string;
	width?: number;
	curvature?: number;
}

export interface GraphData {
	nodes: GraphNode[];
	links: GraphLink[];
}

export interface PositionData {
	[id: string]: {
		x: number;
		y: number;
		z: number;
	};
}

export interface GraphPatch {
	add?: GraphData;
	update?: Partial<GraphData>;
	remove?: {
		nodeIds?: string[];
		linkIds?: string[];
	};
}
