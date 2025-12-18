import { NextResponse } from "next/server"

export async function GET() {
  // Generate mock network data
  const nodes = Array.from({ length: 10 }, (_, i) => ({
    id: `phone_${i}`,
    label: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    type: "phone" as const,
    value: Math.floor(Math.random() * 10) + 3,
    color: i === 0 ? "#ef4444" : "#3b82f6",
  }))

  const edges = []
  for (let i = 1; i < nodes.length; i++) {
    edges.push({
      source: nodes[0].id,
      target: nodes[i].id,
      value: Math.floor(Math.random() * 50) + 10,
    })
  }

  // Add some inter-connections
  for (let i = 0; i < 5; i++) {
    const src = Math.floor(Math.random() * (nodes.length - 1)) + 1
    const tgt = Math.floor(Math.random() * (nodes.length - 1)) + 1
    if (src !== tgt) {
      edges.push({
        source: nodes[src].id,
        target: nodes[tgt].id,
        value: Math.floor(Math.random() * 20) + 5,
      })
    }
  }

  return NextResponse.json({ nodes, edges })
}
