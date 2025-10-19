#!/usr/bin/env python3
"""
Test client for the 3D Force Graph WebSocket server
==================================================

This script demonstrates how to send graph updates from Python
to the SvelteKit frontend without modifying any frontend code.

Usage:
    python test_client.py
"""

import asyncio
import json
import websockets
import random

async def send_test_updates():
    """Send various test updates to demonstrate the system."""
    uri = "ws://localhost:8765"
    
    try:
        async with websockets.connect(uri) as websocket:
            print("✅ Connected to WebSocket server")
            
            # Test 1: Send a complete graph
            print("\n📊 Sending complete graph...")
            nodes = [
                {"id": "python_node_1", "label": "Python Node 1", "group": "python", "size": 15, "color": "#3776ab"},
                {"id": "python_node_2", "label": "Python Node 2", "group": "python", "size": 12, "color": "#3776ab"},
                {"id": "data_node", "label": "Data Node", "group": "data", "size": 18, "color": "#ff6b6b"},
                {"id": "analysis_node", "label": "Analysis", "group": "analysis", "size": 20, "color": "#4ecdc4"}
            ]
            
            links = [
                {"source": "python_node_1", "target": "data_node", "weight": 3, "color": "#3776ab"},
                {"source": "python_node_2", "target": "data_node", "weight": 2, "color": "#3776ab"},
                {"source": "data_node", "target": "analysis_node", "weight": 4, "color": "#ff6b6b"}
            ]
            
            message = {
                "type": "set",
                "version": "1.0",
                "seq": 1,
                "nodes": nodes,
                "links": links
            }
            
            await websocket.send(json.dumps(message))
            print("✅ Complete graph sent")
            
            await asyncio.sleep(3)
            
            # Test 2: Add new nodes
            print("\n➕ Adding new nodes...")
            message = {
                "type": "patch",
                "version": "1.0",
                "seq": 2,
                "add": {
                    "nodes": [
                        {"id": "ml_node", "label": "ML Model", "group": "ml", "size": 25, "color": "#feca57"},
                        {"id": "viz_node", "label": "Visualization", "group": "viz", "size": 16, "color": "#96ceb4"}
                    ],
                    "links": [
                        {"source": "analysis_node", "target": "ml_node", "weight": 3, "color": "#feca57"},
                        {"source": "ml_node", "target": "viz_node", "weight": 2, "color": "#96ceb4"}
                    ]
                }
            }
            
            await websocket.send(json.dumps(message))
            print("✅ New nodes added")
            
            await asyncio.sleep(3)
            
            # Test 3: Update node properties
            print("\n🔄 Updating node properties...")
            message = {
                "type": "patch",
                "version": "1.0",
                "seq": 3,
                "update": {
                    "nodes": [
                        {"id": "data_node", "color": "#ff0000", "size": 30},
                        {"id": "ml_node", "color": "#00ff00", "size": 35}
                    ]
                }
            }
            
            await websocket.send(json.dumps(message))
            print("✅ Node properties updated")
            
            await asyncio.sleep(3)
            
            # Test 4: Remove some nodes
            print("\n🗑️  Removing nodes...")
            message = {
                "type": "patch",
                "version": "1.0",
                "seq": 4,
                "remove": {
                    "nodeIds": ["python_node_2", "viz_node"]
                }
            }
            
            await websocket.send(json.dumps(message))
            print("✅ Nodes removed")
            
            await asyncio.sleep(3)
            
            # Test 5: Send random updates
            print("\n🎲 Sending random updates...")
            for i in range(5):
                colors = ["#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4", "#feca57", "#ff9ff3"]
                message = {
                    "type": "patch",
                    "version": "1.0",
                    "seq": 5 + i,
                    "update": {
                        "nodes": [
                            {
                                "id": random.choice(["python_node_1", "data_node", "analysis_node", "ml_node"]),
                                "color": random.choice(colors),
                                "size": random.randint(10, 30)
                            }
                        ]
                    }
                }
                
                await websocket.send(json.dumps(message))
                print(f"✅ Random update {i+1} sent")
                await asyncio.sleep(1)
            
            print("\n🎉 All test updates completed!")
            print("Check your browser to see the real-time graph updates!")
            
    except websockets.exceptions.ConnectionRefused:
        print("❌ Could not connect to WebSocket server")
        print("Make sure the Python server is running: python python_server.py")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    print("🚀 Starting 3D Force Graph test client...")
    print("📡 Connecting to ws://localhost:8765")
    print("🔗 Make sure both the Python server and SvelteKit app are running!")
    print()
    
    asyncio.run(send_test_updates())
