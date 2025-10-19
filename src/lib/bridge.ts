/**
 * WebSocket bridge module for external data sources
 * 
 * This module provides a robust WebSocket connection for receiving real-time
 * graph updates from external Python scripts or other data sources.
 * 
 * Message formats:
 * - Set: { type: "set", version: string, seq: number, nodes: GraphNode[], links: GraphLink[] }
 * - Patch: { type: "patch", version: string, seq: number, add?, update?, remove? }
 * 
 * Link format: { source: string, target: string, weight?: number, color?: string, curvature?: number }
 */

import { setGraph, patchGraph } from './stores/graphStore.js';
import type { GraphData, GraphPatch } from './types/graph.js';
import { isBrowser } from './utils/ssr.js';

interface WebSocketMessage {
	type: 'set' | 'patch';
	version: string;
	seq: number;
	nodes?: any[];
	links?: any[];
	add?: GraphData;
	update?: Partial<GraphData>;
	remove?: {
		nodeIds?: string[];
		linkIds?: string[];
	};
}

let ws: WebSocket | null = null;
let isRunning = false;
let reconnectAttempts = 0;
let lastSequence = -1;
const MAX_RECONNECT_ATTEMPTS = 5;
const WS_URL = 'ws://localhost:8765';
const RECONNECT_DELAY = 2000;

/**
 * Start the WebSocket bridge connection
 */
export function startBridge(): void {
	if (!isBrowser) {
		console.warn('WebSocket bridge can only run in browser environment');
		return;
	}

	if (isRunning) {
		console.warn('Bridge is already running');
		return;
	}

	console.log('🚀 Starting WebSocket bridge...');
	connectWebSocket();
}

/**
 * Stop the WebSocket bridge connection
 */
export function stopBridge(): void {
	if (!isRunning) {
		console.warn('Bridge is not running');
		return;
	}

	isRunning = false;
	reconnectAttempts = 0;
	lastSequence = -1;

	if (ws) {
		ws.close();
		ws = null;
	}

	console.log('🛑 WebSocket bridge stopped');
}

/**
 * Connect to the WebSocket server
 */
function connectWebSocket(): void {
	try {
		ws = new WebSocket(WS_URL);

		ws.onopen = () => {
			console.log('✅ WebSocket connected to', WS_URL);
			isRunning = true;
			reconnectAttempts = 0;
		};

		ws.onmessage = (event) => {
			handleMessage(event.data);
		};

		ws.onclose = (event) => {
			console.log('🔌 WebSocket connection closed:', event.code, event.reason);
			ws = null;
			
			if (isRunning) {
				handleReconnect();
			}
		};

		ws.onerror = (error) => {
			console.error('❌ WebSocket error:', error);
		};

	} catch (error) {
		console.error('❌ Failed to create WebSocket connection:', error);
		handleReconnect();
	}
}

/**
 * Handle incoming WebSocket messages
 */
function handleMessage(data: string): void {
	try {
		const message: WebSocketMessage = JSON.parse(data);
		
		// Ignore messages with sequence numbers lower than the last applied
		if (message.seq <= lastSequence) {
			console.log(`⏭️  Skipping message seq ${message.seq} (last: ${lastSequence})`);
			return;
		}

		console.log(`📨 Received message:`, {
			type: message.type,
			version: message.version,
			seq: message.seq,
			hasNodes: !!message.nodes,
			hasLinks: !!message.links
		});

		switch (message.type) {
			case 'set':
				if (message.nodes && message.links) {
					// Convert links with weight to width for compatibility
					const links = message.links.map(link => ({
						source: link.source,
						target: link.target,
						color: link.color,
						width: link.weight || 2,
						curvature: link.curvature
					}));

					setGraph({ 
						nodes: message.nodes, 
						links: links 
					});
					
					lastSequence = message.seq;
					console.log(`✅ Applied SET update (seq: ${message.seq})`);
				} else {
					console.warn('⚠️  SET message missing nodes or links');
				}
				break;

			case 'patch':
				if (message.add || message.update || message.remove) {
					const patch: GraphPatch = {
						add: message.add,
						update: message.update,
						remove: message.remove
					};
					
					patchGraph(patch);
					lastSequence = message.seq;
					console.log(`✅ Applied PATCH update (seq: ${message.seq})`);
				} else {
					console.warn('⚠️  PATCH message has no add/update/remove data');
				}
				break;

			default:
				console.warn('⚠️  Unknown message type:', message.type);
		}
	} catch (error) {
		console.error('❌ Failed to process message:', error, 'Raw data:', data);
	}
}

/**
 * Handle WebSocket reconnection with exponential backoff
 */
function handleReconnect(): void {
	if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
		console.error('❌ Max reconnection attempts reached. Bridge stopped.');
		isRunning = false;
		return;
	}

	reconnectAttempts++;
	const delay = RECONNECT_DELAY * Math.pow(2, reconnectAttempts - 1);

	console.log(`🔄 Reconnecting in ${delay}ms (attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);

	setTimeout(() => {
		if (isRunning) {
			connectWebSocket();
		}
	}, delay);
}

/**
 * Get connection status
 */
export function getBridgeStatus(): { isRunning: boolean; reconnectAttempts: number; lastSequence: number } {
	return {
		isRunning,
		reconnectAttempts,
		lastSequence
	};
}
