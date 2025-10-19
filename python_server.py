#!/usr/bin/env python3
"""
Python WebSocket Server for 3D Force Graph
===========================================

This server provides real-time graph data updates to the SvelteKit frontend
via WebSocket connections. It supports both 'set' and 'patch' message types
for complete graph replacement or incremental updates.

Usage:
    python python_server.py

Requirements:
    pip install websockets

Message Formats:
    SET:   { "type": "set", "version": "1.0", "seq": 1, "nodes": [...], "links": [...] }
    PATCH: { "type": "patch", "version": "1.0", "seq": 2, "add": {...}, "update": {...}, "remove": {...} }
"""

import asyncio
import json
import logging
import random
import time
from datetime import datetime
from typing import Dict, List, Set

import websockets
from websockets.server import WebSocketServerProtocol

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global variables
connected_clients: Set[WebSocketServerProtocol] = set()
sequence_counter = 0
server_version = "1.0"

# Graph data templates
def create_sample_nodes(count: int = 15) -> List[Dict]:
    """Create sample nodes with various properties."""
    groups = ['research', 'engineering', 'design', 'marketing', 'sales']
    colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57']
    
    nodes = []
    for i in range(count):
        group = random.choice(groups)
        color_idx = groups.index(group)
        
        nodes.append({
            'id': f'node_{i}',
            'label': f'Node {i}',
            'group': group,
            'color': colors[color_idx],
            'size': random.uniform(8, 18)
        })
    
    return nodes

def create_sample_links(nodes: List[Dict], count: int = 25) -> List[Dict]:
    """Create sample links between nodes."""
    links = []
    node_ids = [node['id'] for node in nodes]
    
    for i in range(count):
        source = random.choice(node_ids)
        target = random.choice([nid for nid in node_ids if nid != source])
        
        links.append({
            'source': source,
            'target': target,
            'weight': random.uniform(1, 5),
            'color': '#666666',
            'curvature': random.uniform(0, 0.3)
        })
    
    return links

def create_initial_graph() -> Dict:
    """Create the initial graph data."""
    nodes = create_sample_nodes(15)
    links = create_sample_links(nodes, 25)
    
    return {
        'type': 'set',
        'version': server_version,
        'seq': get_next_sequence(),
        'nodes': nodes,
        'links': links
    }

def get_next_sequence() -> int:
    """Get the next sequence number."""
    global sequence_counter
    sequence_counter += 1
    return sequence_counter

async def broadcast(data: Dict) -> None:
    """Broadcast data to all connected clients."""
    if not connected_clients:
        logger.warning("No connected clients to broadcast to")
        return
    
    message = json.dumps(data)
    logger.info(f"Broadcasting to {len(connected_clients)} clients: {data['type']} (seq: {data['seq']})")
    
    # Send to all connected clients
    disconnected = set()
    for client in connected_clients:
        try:
            await client.send(message)
        except websockets.exceptions.ConnectionClosed:
            logger.info(f"Client disconnected during broadcast")
            disconnected.add(client)
        except Exception as e:
            logger.error(f"Error sending to client: {e}")
            disconnected.add(client)
    
    # Remove disconnected clients
    connected_clients.difference_update(disconnected)

async def push_graph_update(update_type: str, **kwargs) -> None:
    """
    Push a graph update to all connected clients.
    
    Args:
        update_type: 'set' or 'patch'
        **kwargs: Additional data for the update
    """
    data = {
        'type': update_type,
        'version': server_version,
        'seq': get_next_sequence()
    }
    data.update(kwargs)
    
    await broadcast(data)

async def handle_client(websocket: WebSocketServerProtocol, path: str) -> None:
    """Handle a new WebSocket client connection."""
    client_addr = websocket.remote_address
    logger.info(f"New client connected: {client_addr}")
    
    # Add to connected clients
    connected_clients.add(websocket)
    
    try:
        # Send initial graph data
        initial_graph = create_initial_graph()
        await websocket.send(json.dumps(initial_graph))
        logger.info(f"Sent initial graph to {client_addr}")
        
        # Listen for messages from client (optional)
        async for message in websocket:
            try:
                data = json.loads(message)
                logger.info(f"Received from {client_addr}: {data}")
                
                # Echo back a response (optional)
                response = {
                    'type': 'ack',
                    'version': server_version,
                    'seq': get_next_sequence(),
                    'received': data
                }
                await websocket.send(json.dumps(response))
                
            except json.JSONDecodeError:
                logger.error(f"Invalid JSON from {client_addr}: {message}")
            except Exception as e:
                logger.error(f"Error processing message from {client_addr}: {e}")
    
    except websockets.exceptions.ConnectionClosed:
        logger.info(f"Client disconnected: {client_addr}")
    except Exception as e:
        logger.error(f"Error handling client {client_addr}: {e}")
    finally:
        connected_clients.discard(websocket)
        logger.info(f"Client removed: {client_addr}")

async def demo_updates() -> None:
    """Send periodic demo updates to showcase the system."""
    await asyncio.sleep(5)  # Wait for initial connections
    
    logger.info("Starting demo updates...")
    
    # Demo 1: Add new nodes
    await asyncio.sleep(10)
    new_nodes = create_sample_nodes(3)
    new_links = create_sample_links(new_nodes, 2)
    
    await push_graph_update('patch', add={
        'nodes': new_nodes,
        'links': new_links
    })
    
    # Demo 2: Update node properties
    await asyncio.sleep(10)
    await push_graph_update('patch', update={
        'nodes': [
            {'id': 'node_0', 'color': '#ff0000', 'size': 25},
            {'id': 'node_1', 'color': '#00ff00', 'size': 30}
        ]
    })
    
    # Demo 3: Remove some nodes
    await asyncio.sleep(10)
    await push_graph_update('patch', remove={
        'nodeIds': ['node_2', 'node_3']
    })
    
    # Demo 4: Complete graph replacement
    await asyncio.sleep(10)
    fresh_graph = create_initial_graph()
    await push_graph_update('set', nodes=fresh_graph['nodes'], links=fresh_graph['links'])

async def main():
    """Main server function."""
    logger.info("🚀 Starting Python WebSocket server for 3D Force Graph")
    logger.info("📡 Server will run on ws://localhost:8765")
    
    # Start the WebSocket server
    server = await websockets.serve(
        handle_client,
        "localhost",
        8765,
        ping_interval=20,
        ping_timeout=10
    )
    
    logger.info("✅ Server started successfully")
    logger.info("🔗 Connect your SvelteKit app to ws://localhost:8765")
    
    # Start demo updates in the background
    asyncio.create_task(demo_updates())
    
    try:
        # Keep the server running
        await server.wait_closed()
    except KeyboardInterrupt:
        logger.info("🛑 Server shutdown requested")
    finally:
        server.close()
        await server.wait_closed()
        logger.info("👋 Server stopped")

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("👋 Server stopped by user")
    except Exception as e:
        logger.error(f"❌ Server error: {e}")
