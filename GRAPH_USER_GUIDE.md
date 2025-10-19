# 3D Force Graph - User Guide

## Overview

This guide explains how to populate and update the 3D force graph from external Python scripts **without touching any frontend code**. The system uses WebSocket communication to send real-time graph updates to the SvelteKit frontend.

## Quick Start

### 1. Start the Python WebSocket Server

```bash
# Install dependencies (one-time setup)
pip install websockets

# Start the server
python python_server.py
```

The server will start on `ws://localhost:8765` and automatically send initial graph data to connected clients.

### 2. Start the Frontend

```bash
# In another terminal, start the SvelteKit app
npm run dev
```

Open `http://localhost:5174` in your browser. The graph will automatically connect to the Python server and display real-time updates.

## Message Formats

The system supports two types of messages:

### SET Message (Complete Graph Replacement)
```json
{
  "type": "set",
  "version": "1.0",
  "seq": 1,
  "nodes": [
    {
      "id": "node_1",
      "label": "My Node",
      "group": "research",
      "color": "#ff6b6b",
      "size": 15
    }
  ],
  "links": [
    {
      "source": "node_1",
      "target": "node_2",
      "weight": 3,
      "color": "#666666",
      "curvature": 0.1
    }
  ]
}
```

### PATCH Message (Incremental Updates)
```json
{
  "type": "patch",
  "version": "1.0",
  "seq": 2,
  "add": {
    "nodes": [{"id": "new_node", "label": "New"}],
    "links": [{"source": "new_node", "target": "existing_node"}]
  },
  "update": {
    "nodes": [{"id": "existing_node", "color": "#00ff00"}]
  },
  "remove": {
    "nodeIds": ["old_node"],
    "linkIds": ["link_index"]
  }
}
```

## Node Properties

| Property | Type | Description | Example |
|----------|------|-------------|---------|
| `id` | string | **Required** Unique identifier | `"node_1"` |
| `label` | string | Display text | `"Research Node"` |
| `group` | string | Grouping for color mapping | `"research"` |
| `color` | string | Hex color override | `"#ff6b6b"` |
| `size` | number | Node size (5-25 recommended) | `15` |

## Link Properties

| Property | Type | Description | Example |
|----------|------|-------------|---------|
| `source` | string | **Required** Source node ID | `"node_1"` |
| `target` | string | **Required** Target node ID | `"node_2"` |
| `weight` | number | Link thickness (1-10) | `3` |
| `color` | string | Link color | `"#666666"` |
| `curvature` | number | Link curvature (0-0.5) | `0.1` |

## Python Integration Examples

### Basic Usage

```python
import asyncio
import json
import websockets

async def send_graph_update():
    uri = "ws://localhost:8765"
    
    async with websockets.connect(uri) as websocket:
        # Send a SET message to replace the entire graph
        message = {
            "type": "set",
            "version": "1.0",
            "seq": 1,
            "nodes": [
                {"id": "node_1", "label": "Node 1", "group": "research", "size": 10},
                {"id": "node_2", "label": "Node 2", "group": "engineering", "size": 15}
            ],
            "links": [
                {"source": "node_1", "target": "node_2", "weight": 2}
            ]
        }
        
        await websocket.send(json.dumps(message))
        print("Graph update sent!")

# Run the update
asyncio.run(send_graph_update())
```

### Adding New Nodes

```python
async def add_new_nodes():
    uri = "ws://localhost:8765"
    
    async with websockets.connect(uri) as websocket:
        message = {
            "type": "patch",
            "version": "1.0",
            "seq": 2,
            "add": {
                "nodes": [
                    {"id": "new_node", "label": "New Node", "group": "design", "size": 12}
                ],
                "links": [
                    {"source": "new_node", "target": "existing_node", "weight": 1}
                ]
            }
        }
        
        await websocket.send(json.dumps(message))

asyncio.run(add_new_nodes())
```

### Updating Existing Nodes

```python
async def update_node_properties():
    uri = "ws://localhost:8765"
    
    async with websockets.connect(uri) as websocket:
        message = {
            "type": "patch",
            "version": "1.0",
            "seq": 3,
            "update": {
                "nodes": [
                    {"id": "existing_node", "color": "#ff0000", "size": 20}
                ]
            }
        }
        
        await websocket.send(json.dumps(message))

asyncio.run(update_node_properties())
```

### Removing Nodes

```python
async def remove_nodes():
    uri = "ws://localhost:8765"
    
    async with websockets.connect(uri) as websocket:
        message = {
            "type": "patch",
            "version": "1.0",
            "seq": 4,
            "remove": {
                "nodeIds": ["old_node_1", "old_node_2"]
            }
        }
        
        await websocket.send(json.dumps(message))

asyncio.run(remove_nodes())
```

## Advanced Usage

### Custom Python Server

You can create your own Python server that integrates with your data sources:

```python
import asyncio
import websockets
import json
from typing import Set

class GraphServer:
    def __init__(self):
        self.clients: Set[websockets.WebSocketServerProtocol] = set()
        self.sequence = 0
    
    async def register_client(self, websocket):
        self.clients.add(websocket)
        print(f"Client connected. Total: {len(self.clients)}")
    
    async def unregister_client(self, websocket):
        self.clients.discard(websocket)
        print(f"Client disconnected. Total: {len(self.clients)}")
    
    async def broadcast_update(self, update_type: str, data: dict):
        if not self.clients:
            return
        
        message = {
            "type": update_type,
            "version": "1.0",
            "seq": self.get_next_sequence(),
            **data
        }
        
        disconnected = set()
        for client in self.clients:
            try:
                await client.send(json.dumps(message))
            except websockets.exceptions.ConnectionClosed:
                disconnected.add(client)
        
        self.clients.difference_update(disconnected)
        print(f"Broadcasted {update_type} to {len(self.clients)} clients")
    
    def get_next_sequence(self):
        self.sequence += 1
        return self.sequence
    
    async def push_graph_update(self, update_type: str, **kwargs):
        """Main function to push updates to all connected clients"""
        await self.broadcast_update(update_type, kwargs)

# Usage
server = GraphServer()

async def handler(websocket, path):
    await server.register_client(websocket)
    try:
        async for message in websocket:
            # Handle incoming messages if needed
            pass
    finally:
        await server.unregister_client(websocket)

# Start server
start_server = websockets.serve(handler, "localhost", 8765)
asyncio.get_event_loop().run_until_complete(start_server)
asyncio.get_event_loop().run_forever()
```

### Integration with Data Sources

```python
import pandas as pd
import networkx as nx

async def push_networkx_graph(graph: nx.Graph):
    """Convert NetworkX graph to our format and push to frontend"""
    
    # Convert nodes
    nodes = []
    for node_id, data in graph.nodes(data=True):
        nodes.append({
            "id": str(node_id),
            "label": data.get("label", str(node_id)),
            "group": data.get("group", "default"),
            "size": data.get("size", 10),
            "color": data.get("color")
        })
    
    # Convert edges
    links = []
    for source, target, data in graph.edges(data=True):
        links.append({
            "source": str(source),
            "target": str(target),
            "weight": data.get("weight", 2),
            "color": data.get("color")
        })
    
    # Push to frontend
    await push_graph_update("set", nodes=nodes, links=links)

# Example usage with pandas DataFrame
async def push_from_dataframe(df: pd.DataFrame):
    nodes = []
    links = []
    
    # Process your DataFrame here...
    for _, row in df.iterrows():
        nodes.append({
            "id": str(row['id']),
            "label": row['name'],
            "group": row['category'],
            "size": row['importance']
        })
    
    await push_graph_update("set", nodes=nodes, links=links)
```

## Troubleshooting

### Connection Issues
- Ensure the Python server is running on `ws://localhost:8765`
- Check that no firewall is blocking the connection
- Verify the frontend is running and can connect to the server

### Message Format Errors
- Always include `type`, `version`, and `seq` fields
- Ensure `seq` numbers are incrementing (used for message ordering)
- Validate JSON format before sending

### Performance Tips
- Use `patch` messages for incremental updates instead of `set` for large graphs
- Batch multiple updates into single messages when possible
- Consider node/link limits for optimal performance (recommended: <1000 nodes)

## API Reference

### Message Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | string | Yes | Message type: "set" or "patch" |
| `version` | string | Yes | API version (currently "1.0") |
| `seq` | number | Yes | Sequence number for ordering |
| `nodes` | array | Set only | Array of node objects |
| `links` | array | Set only | Array of link objects |
| `add` | object | Patch only | Nodes/links to add |
| `update` | object | Patch only | Nodes/links to update |
| `remove` | object | Patch only | Node/link IDs to remove |

### Server Status

The server logs connection status and message processing. Check the console output for:
- ✅ Successful connections
- 📨 Received messages
- 🔄 Reconnection attempts
- ❌ Error messages

---

**Need Help?** Check the browser console for detailed logging and error messages from the WebSocket bridge.
