import { type NextRequest, NextResponse } from "next/server"
import { MergeOrchestrator } from "@/lib/integration/merge-orchestrator"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectA, projectB, mergeRules } = body

    const orchestrator = new MergeOrchestrator()
    const status = await orchestrator.executeIntegration(projectA, projectB, mergeRules)

    return NextResponse.json({ status })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
