import { NextResponse } from "next/server"

export async function GET() {
  // Generate mock data for demonstration
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
  const data = hours.map(() => Math.floor(Math.random() * 100) + 50)

  return NextResponse.json({
    labels: hours,
    datasets: [
      {
        label: "Calls",
        data,
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        fill: true,
      },
    ],
  })
}
