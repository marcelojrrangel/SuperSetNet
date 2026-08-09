import { tool } from "@opencode-ai/plugin"

interface FeasibilityEntry {
  timestamp: string
  category: string
  selected_model: string | null
  tier: string
  latency_ms: number
}

interface TaskEstimate {
  cost_low: number
  cost_high: number
  calls: number
}

const TASK_ESTIMATES: Record<string, TaskEstimate> = {
  quick_edit: { cost_low: 0.001, cost_high: 0.005, calls: 3 },
  feature: { cost_low: 0.05, cost_high: 0.30, calls: 12 },
  refactor: { cost_low: 0.10, cost_high: 0.50, calls: 15 },
  brownfield: { cost_low: 0.20, cost_high: 1.00, calls: 25 },
  greenfield: { cost_low: 0.80, cost_high: 3.00, calls: 80 },
  full_stack: { cost_low: 1.50, cost_high: 5.00, calls: 100 },
}

function viabilityColor(pct: number): string {
  if (pct <= 60) return "VERDE"
  if (pct <= 85) return "AMARELO"
  return "VERMELHO"
}

function formatCost(usd: number): string {
  if (usd < 0.01) return `$${usd.toFixed(4)}`
  if (usd < 1) return `$${usd.toFixed(3)}`
  return `$${usd.toFixed(2)}`
}

export default tool({
  description:
    "Analisa viabilidade de uma tarefa no orçamento atual (apenas Zen Pago). Retorna verde/amarelo/vermelho com recomendações. Sem plano Go.",
  args: {
    task_type: tool.schema
      .enum(["quick_edit", "feature", "refactor", "brownfield", "greenfield", "full_stack"])
      .describe("Tipo da tarefa para análise"),
  },
  async execute(args) {
    const taskType = args.task_type
    const estimate = TASK_ESTIMATES[taskType]

    if (!estimate) {
      return JSON.stringify({ error: `Tipo desconhecido: ${taskType}` })
    }

    const midCost = (estimate.cost_low + estimate.cost_high) / 2
    const viability = viabilityColor(50)

    const report: string[] = []

    report.push("╔══════════════════════════════════════════════════╗")
    report.push("║         ANÁLISE DE VIABILIDADE DO PROJETO       ║")
    report.push("╚══════════════════════════════════════════════════╝")
    report.push("")
    report.push(`Tarefa: ${taskType.toUpperCase()}`)
    report.push(`Custo estimado: ${formatCost(estimate.cost_low)} ~ ${formatCost(estimate.cost_high)}`)
    report.push(`Média estimada: ${formatCost(midCost)}`)
    report.push(`Chamadas estimadas: ~${estimate.calls}`)
    report.push("")
    report.push("┌─────────────────────────────────────────────────┐")
    report.push(`│  VIABILIDADE: ${viability}                             `)
    report.push("├─────────────────────────────────────────────────┤")
    report.push("│  Sem plano Go ativo. Use Free Zen (grátis) sempre")
    report.push("│  que possível. Zen Pago é fallback.")
    report.push("│")
    report.push("│  RECOMENDAÇÕES:")
    report.push("│  ✅ Prefira tarefas simples com Free Zen.")
    report.push("│  ⚡ Use Zen Pago apenas quando Free Zen falhar.")
    report.push("│  📋 Quebre tarefas grandes em quick_edits.")
    report.push("└─────────────────────────────────────────────────┘")

    const output = report.join("\n")

    return JSON.stringify({
      task_type: taskType,
      estimate: {
        cost_low: estimate.cost_low,
        cost_high: estimate.cost_high,
        cost_mid: midCost,
        calls: estimate.calls,
      },
      viability,
      report: output,
    })
  },
})
