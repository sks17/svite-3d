/**
 * Centralized visual configuration for the 3D force graph
 */

import type { GraphNode, GraphLink } from './types/graph.js';

// Default configuration values
export const VISUAL_CONFIG = {
	node: {
		minSize: 8,
		maxSize: 32,
		defaultSize: 12,
		sizeAttribute: 'degree' // Attribute to use for size calculation
	},
	link: {
		defaultWidth: 2,
		defaultCurvature: 0.1
	},
	colors: {
		// Color mapping by group
		groups: {
			'group-0': '#ff6b6b',
			'group-1': '#4ecdc4', 
			'group-2': '#45b7d1',
			'group-3': '#96ceb4',
			'group-4': '#feca57',
			'group-5': '#ff9ff3',
			'group-6': '#54a0ff',
			'group-7': '#5f27cd'
		},
		default: '#999999',
		link: '#666666'
	},
	labels: {
		textHeight: 6,
		maxTextHeight: 8,
		backgroundColor: '#f3f4f6',
		textColor: '#1f2937',
		padding: 2
	}
};

/**
 * Get node color based on group
 */
export function nodeColor(node: GraphNode): string {
	if (node.color) {
		return node.color;
	}
	
	if (node.group && VISUAL_CONFIG.colors.groups[node.group as keyof typeof VISUAL_CONFIG.colors.groups]) {
		return VISUAL_CONFIG.colors.groups[node.group as keyof typeof VISUAL_CONFIG.colors.groups];
	}
	
	return VISUAL_CONFIG.colors.default;
}

/**
 * Get node size, normalized to the configured range with attribute-based variation
 */
export function nodeSize(node: GraphNode): number {
	// If explicit size is provided, use it (clamped)
	if (node.size !== undefined) {
		return Math.max(
			VISUAL_CONFIG.node.minSize,
			Math.min(VISUAL_CONFIG.node.maxSize, node.size)
		);
	}
	
	// Calculate size based on configured attribute (e.g., degree, weight, score)
	const sizeAttribute = VISUAL_CONFIG.node.sizeAttribute;
	const attributeValue = node[sizeAttribute as keyof GraphNode];
	
	if (attributeValue !== undefined && typeof attributeValue === 'number') {
		// Normalize the attribute value to our size range
		// This assumes attribute values are in a reasonable range (0-100)
		// Adjust this scaling based on your actual data range
		const normalizedValue = Math.max(0, Math.min(100, attributeValue));
		const sizeRange = VISUAL_CONFIG.node.maxSize - VISUAL_CONFIG.node.minSize;
		const calculatedSize = VISUAL_CONFIG.node.minSize + (normalizedValue / 100) * sizeRange;
		
		return Math.max(
			VISUAL_CONFIG.node.minSize,
			Math.min(VISUAL_CONFIG.node.maxSize, calculatedSize)
		);
	}
	
	// Fallback to default size
	return VISUAL_CONFIG.node.defaultSize;
}

/**
 * Get link color
 */
export function linkColor(link: GraphLink): string {
	return link.color || VISUAL_CONFIG.colors.link;
}

/**
 * Get link width
 */
export function linkWidth(link: GraphLink): number {
	return link.width || VISUAL_CONFIG.link.defaultWidth;
}

/**
 * Get link curvature
 */
export function linkCurvature(link: GraphLink): number {
	return link.curvature !== undefined ? link.curvature : VISUAL_CONFIG.link.defaultCurvature;
}

/**
 * Get label text height with clamping
 */
export function labelTextHeight(node: GraphNode): number {
	const baseHeight = VISUAL_CONFIG.labels.textHeight;
	const maxHeight = VISUAL_CONFIG.labels.maxTextHeight;
	return Math.min(baseHeight, maxHeight);
}

/**
 * Get label background color
 */
export function labelBackgroundColor(node: GraphNode): string {
	return VISUAL_CONFIG.labels.backgroundColor;
}

/**
 * Get label text color
 */
export function labelTextColor(node: GraphNode): string {
	return VISUAL_CONFIG.labels.textColor;
}
