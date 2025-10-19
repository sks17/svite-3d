<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { graph, initializeGraph, savePositions } from '$lib/stores/graphStore.js';
	import { nodeColor, nodeSize, linkColor, linkWidth, linkCurvature, labelTextHeight, labelBackgroundColor, labelTextColor } from '$lib/visualConfig.js';
	import { startBridge, stopBridge } from '$lib/bridge.js';
	import { isBrowser } from '$lib/utils/ssr.js';
	import type { GraphData, PositionData } from '$lib/types/graph.js';
	
	// GUI Components (shadcn-like)
	import MiniRailV2 from '$lib/components/MiniRailV2.svelte';
	import CentralIslandV2 from '$lib/components/CentralIslandV2.svelte';
	import BottomBarV2 from '$lib/components/BottomBarV2.svelte';
	import { dismissIsland } from '$lib/stores/guiStore.js';

	let graphContainer: HTMLDivElement;
	let graphInstance: any;
	let unsubscribe: (() => void) | undefined;
	
	// Selection and highlighting state
	let selectedId: string | null = null;
	let neighborMap = new Map<string, Set<string>>(); // Direct neighbor lookup
	let prefersReducedMotion = false;
	
	// Visual configuration values
	const boldWidth = 4.0;
	const normalWidth = 1.5;
	const largeSize = 1.3;
	const defaultSize = 1.0;
	const highlightColor = '#3b82f6';
	const normalColor = '#999999';
	const neighborOpacity = 1.0;
	const distantOpacity = 0.4;

	// Build neighbor map from links for direct neighbor lookup
	function buildNeighborMap(graphData: GraphData): void {
		neighborMap.clear();
		
		// Initialize neighbor map for all nodes
		graphData.nodes.forEach(node => {
			neighborMap.set(node.id, new Set());
		});
		
		// Build direct neighbor relationships from links
		graphData.links.forEach((link) => {
			// Add bidirectional relationships
			if (neighborMap.has(link.source)) {
				neighborMap.get(link.source)!.add(link.target);
			}
			if (neighborMap.has(link.target)) {
				neighborMap.get(link.target)!.add(link.source);
			}
		});
	}
	
	function clearSelection(): void {
		selectedId = null;
		if (graphInstance) {
			graphInstance.refresh();
		}
	}
	
	function selectNode(nodeId: string): void {
		// Set selected node ID
		selectedId = nodeId;
		
		// Force refresh to apply new highlighting and halo
		if (graphInstance) {
			graphInstance.refresh();
		}
	}

	onMount(() => {
		if (!isBrowser) return;
		
		prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		// Initialize graph asynchronously
		(async () => {
			try {
				// Dynamically import 3d-force-graph, SpriteText, and THREE to avoid SSR issues
			const ForceGraph3D = (await import('3d-force-graph')).default;
			const SpriteText = (await import('three-spritetext')).default;
			const THREE = await import('three');
			
			// Initialize the graph with dummy data
			initializeGraph();
			
			// Build neighbor map from initial graph data
			buildNeighborMap($graph);
			
			// Create the 3D force graph instance
			graphInstance = ForceGraph3D()(graphContainer);
			
			// Configure the graph with accessors
			graphInstance
				.backgroundColor('#ffffff')
				.nodeColor((node: any) => {
					// Check if node is a direct neighbor of selected node
					if (selectedId) {
						const connectedNodeIds = neighborMap.get(selectedId) || new Set();
						if (connectedNodeIds.has(node.id)) {
							// Direct neighbor - use highlight color
							return highlightColor;
						} else {
							// Distant node - dim with opacity
							const originalColor = nodeColor(node);
							const alpha = Math.round(distantOpacity * 255).toString(16).padStart(2, '0');
							return originalColor + alpha;
						}
					}
					return nodeColor(node); // Default color when no selection
				})
				.nodeVal((node: any) => {
					// Check if node is a direct neighbor of selected node
					if (selectedId) {
						const connectedNodeIds = neighborMap.get(selectedId) || new Set();
						if (connectedNodeIds.has(node.id)) {
							// Direct neighbor - make larger
							return nodeSize(node) * largeSize;
						}
					}
					return nodeSize(node); // Default size when no selection
				})
				.linkColor((link: any) => {
					// Check if link is incident to selected node
					if (selectedId && (link.source === selectedId || link.target === selectedId)) {
						// Direct connection - use highlight color
						return highlightColor;
					} else if (selectedId) {
						// Distant link - dim with opacity
						const originalColor = linkColor(link);
						const alpha = Math.round(distantOpacity * 255).toString(16).padStart(2, '0');
						return originalColor + alpha;
					}
					return linkColor(link); // Default color when no selection
				})
				.linkWidth((link: any) => {
					// Check if link is incident to selected node
					if (selectedId && (link.source === selectedId || link.target === selectedId)) {
						// Direct connection - make bold
						return linkWidth(link) * boldWidth;
					}
					return linkWidth(link) * normalWidth; // Default width
				})
				.linkDirectionalParticles((link: any) => {
					// Add particles only to direct connections
					if (selectedId && (link.source === selectedId || link.target === selectedId)) {
						return 4; // Strong particle emphasis for incident edges
					}
					return 0; // No particles by default
				})
				.linkCurvature(linkCurvature)
				.enableNodeDrag(true)
				.nodeThreeObjectExtend(true)
				.nodeThreeObject((node: any) => {
					// Always create a group for labels
					const group = new THREE.Group();
					
					// If node is selected, create halo effect
					if (selectedId === node.id) {
						// Create halo - slightly larger transparent sphere
						const baseSize = nodeSize(node);
						const haloGeometry = new THREE.SphereGeometry(baseSize * 1.8, 16, 12);
						const haloMaterial = new THREE.MeshBasicMaterial({
							color: nodeColor(node),
							transparent: true,
							opacity: 0.35,
							depthWrite: false
						});
						const halo = new THREE.Mesh(haloGeometry, haloMaterial);
						group.add(halo);
						
						// Store halo reference for animation
						halo.userData = { nodeId: node.id };
					}
					
					// Always create the label with background and scaling
					const labelText = node.label || String(node.id);
					const baseTextHeight = labelTextHeight(node);
					
					// Use direct neighbor label scaling
					let labelScale = 1.0;
					if (selectedId) {
						const connectedNodeIds = neighborMap.get(selectedId) || new Set();
						if (connectedNodeIds.has(node.id)) {
							labelScale = 1.2; // Larger labels for direct neighbors
						}
					}
					
					const scaledTextHeight = baseTextHeight * labelScale;
					const bgColor = labelBackgroundColor(node);
					const textColor = labelTextColor(node);
					
					// Create label sprite with enhanced styling
					const label = new SpriteText(labelText);
					label.textHeight = scaledTextHeight;
					label.color = textColor;
					label.backgroundColor = bgColor;
					label.padding = 4 * labelScale; // Scale padding with label
					label.borderRadius = 8; // Rounded corners for pill/badge look
					
					// Position the label above the node sphere
					const baseSize = nodeSize(node);
					label.position.y = baseSize + 4;
					group.add(label);
					
					return group;
				})
				.onNodeDragEnd((node: any) => {
					// Save position when node drag ends
					const positions: PositionData = {};
					positions[node.id] = {
						x: node.x,
						y: node.y,
						z: node.z
					};
					savePositions(positions);
				})
				.onNodeClick((node: any) => {
					// Handle node selection
					selectNode(node.id);
				})
				.onNodeHover((node: any) => {
					// Future: Add hover effects
					console.log('Node hovered:', node);
				})
				.onBackgroundClick(() => {
					// Clear selection and dismiss island when clicking on graph background
					clearSelection();
					dismissIsland();
				})
				.onEngineTick(() => {
					// Animate halo if node is selected and motion is not reduced
					if (selectedId && !prefersReducedMotion && graphInstance) {
						const scene = graphInstance.scene();
						if (scene) {
							scene.traverse((child: any) => {
								if (child.userData && child.userData.nodeId === selectedId) {
									// Apply sinusoidal pulse animation to halo
									const pulseScale = 1.0 + Math.sin(Date.now() * 0.003) * 0.15;
									child.scale.setScalar(pulseScale);
								}
							});
						}
					}
				});

			// Subscribe to graph data changes
			unsubscribe = graph.subscribe((graphData: GraphData) => {
				if (graphInstance) {
					// Rebuild neighbor map when data changes
					buildNeighborMap(graphData);
					
					// Update graph data
					graphInstance.graphData(graphData);
					
					// Clear any existing selection when data changes
					clearSelection();
				}
			});

				// Start the data bridge (currently stubbed)
				startBridge();
			} catch (error) {
				console.error('Failed to initialize 3D graph:', error);
			}
		})();

		// Add keyboard event listener for ESC key
		const handleKeydown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				clearSelection();
			}
		};
		
		window.addEventListener('keydown', handleKeydown);
		
		// Cleanup function
		return () => {
			if (unsubscribe) unsubscribe();
			if (graphInstance) graphInstance = null;
			window.removeEventListener('keydown', handleKeydown);
		};
	});

	onDestroy(() => {
		// Cleanup
		if (unsubscribe) {
			unsubscribe();
		}
		
		if (graphInstance) {
			// Dispose Three.js scene if the method is available
			if (typeof graphInstance.dispose === 'function') {
				graphInstance.dispose();
			}
			
			// Clear the graph data to free memory
			graphInstance.graphData({ nodes: [], links: [] });
		}
		
		// Stop the data bridge
		stopBridge();
	});
</script>

<!-- Full viewport container with GUI shell -->
<div class="app-container">
	<!-- 3D Graph Container -->
	<div 
		bind:this={graphContainer}
		class="graph-container"
	></div>
	
	<!-- GUI Shell (shadcn-like) -->
	<MiniRailV2 />
	<CentralIslandV2 />
	<BottomBarV2 />
</div>

<style>
	.app-container {
		width: 100vw;
		height: 100vh;
		background: radial-gradient(circle at center, #ffffff 0%, #f8f9fa 100%);
		position: relative;
		overflow: hidden;
	}
	
	.graph-container {
		width: calc(100% - 96px);
		height: calc(100% - 96px);
		margin: 48px;
		background: #ffffff;
		border-radius: 16px;
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
		overflow: hidden;
	}
	
	/* Light mode global styles - minimal modifications */
	:global(html, body) {
		margin: 0;
		padding: 0;
		overflow: hidden;
		background: #f8f9fa;
		color: #2c3e50;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
	}
	
	/* Reduced motion support */
	:global(.prefers-reduced-motion *) {
		transition: none !important;
		animation: none !important;
	}
</style>
