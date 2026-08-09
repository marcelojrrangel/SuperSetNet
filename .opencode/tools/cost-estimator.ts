import { tool } from "@opencode-ai/plugin"

interface UsageEntry {
  timestamp: string
  category: string
  selected_model: string | null
  tier: string
  latency_ms: number
}

const TASK_ESTIMATES: Record<string, { calls: number }> = {
  quick_edit: { calls: 3 },
  feature: { calls: 12 },
  refactor: { calls: 15 },
  brownfield: { calls: 25 },
  greenfield: { calls: 80 },
  full_stack: { calls: 100 },
}

const ZEN_COST_PER_REQUEST: Record<string, number> = {
  "claude-haiku-4.5": 0.000001,
  "claude-sonnet-5": 0.000015,
  "claude-opus-4-8": 0.000075,
}

const COST_TIERS: Record<string, {
  label: string
  description: string
  cost_mult: number
  quality_range: [number, number]
  models_by_category: Record<string, string[]>
}> = {
  economy: {
    label: "Econômico",
    description: "Apenas Free Zen (zero custo). Ideal para exploração, tarefas simples e aprendizado.",
    cost_mult: 0,
    quality_range: [5, 7],
    models_by_category: {
      brainstorming: ["claude-haiku-4.5"],
      planning: ["claude-haiku-4.5"],
      implementation: ["claude-haiku-4.5"],
      review: ["claude-haiku-4.5"],
      testing: ["claude-haiku-4.5"],
      documentation: ["claude-haiku-4.5"],
      devops: ["claude-haiku-4.5"],
    },
  },
  balanced: {
    label: "Balanceado",
    description: "Mix Free Zen + Zen Pago Sonnet. Ideal para desenvolvimento diário.",
    cost_mult: 1,
    quality_range: [7, 9],
    models_by_category: {
      brainstorming: ["claude-haiku-4.5", "claude-sonnet-5"],
      planning: ["claude-haiku-4.5", "claude-sonnet-5"],
      implementation: ["claude-haiku-4.5", "claude-sonnet-5"],
      review: ["claude-haiku-4.5", "claude-sonnet-5"],
      testing: ["claude-haiku-4.5", "claude-sonnet-5"],
      documentation: ["claude-haiku-4.5", "claude-sonnet-5"],
      devops: ["claude-haiku-4.5", "claude-sonnet-5"],
    },
  },
  premium: {
    label: "Premium",
    description: "Máxima qualidade com Claude Opus. Ideal para decisões críticas e arquitetura.",
    cost_mult: 5,
    quality_range: [9, 10],
    models_by_category: {
      brainstorming: ["claude-opus-4-8", "claude-sonnet-5"],
      planning: ["claude-opus-4-8", "claude-sonnet-5"],
      implementation: ["claude-opus-4-8", "claude-sonnet-5"],
      review: ["claude-opus-4-8", "claude-sonnet-5"],
      testing: ["claude-opus-4-8", "claude-sonnet-5"],
      documentation: ["claude-haiku-4.5", "claude-sonnet-5"],
      devops: ["claude-haiku-4.5", "claude-sonnet-5"],
    },
  },
}

function estimateCost(calls: number, tierName: string): { total: number; per_call: number; models_used: string[] } {
  const tier = COST_TIERS[tierName]
  if (!tier) return { total: 0, per_call: 0, models_used: [] }

  if (tierName === "economy") {
    return { total: 0, per_call: 0, models_used: ["claude-haiku-4.5"] }
  }

  const models = new Set<string>()
  Object.values(tier.models_by_category).forEach((m) => m.forEach((model) => models.add(model)))
  const modelList = Array.from(models)

  const avgCost = modelList
    .filter((m) => ZEN_COST_PER_REQUEST[m])
    .reduce((sum, m) => sum + (ZEN_COST_PER_REQUEST[m] || 0), 0) / Math.max(1, modelList.filter((m) => ZEN_COST_PER_REQUEST[m]).length)

  const total = avgCost * calls * (tierName === "premium" ? 1.5 : 1)

  return {
    total,
    per_call: avgCost,
    models_used: modelList,
  }
}

function qualityLabel(score: number): string {
  if (score >= 9) return "Excelente"
  if (score >= 7) return "Bom"
  if (score >= 5) return "Razoável"
  return "Baixo"
}

function qualityBar(score: number, width: number = 10): string {
  const filled = Math.round((score / 10) * width)
  const empty = width - filled
  const colors = score >= 7 ? "🟢" : score >= 5 ? "🟡" : "🔴"
  return `${colors} [${"█".repeat(filled)}${"░".repeat(empty)}]`
}

function readLog(_worktree: string): UsageEntry[] {
  return []
}

export default tool({
  description:
    "Estima custo e qualidade de uma tarefa em 3 tiers (economy/balanced/premium). Mostra comparativo entre tiers, modelos sugeridos e alerta de qualidade. Use ANTES de iniciar qualquer plano ou workflow.",
  args: {
    task_type: tool.schema
      .enum(["quick_edit", "feature", "refactor", "brownfield", "greenfield", "full_stack"])
      .describe("Tipo da tarefa"),
    cost_tier: tool.schema
      .enum(["economy", "balanced", "premium"])
      .optional()
      .describe("Tier de custo desejado (padrão: exibe todos para comparação)"),
  },
  async execute(args, context) {
    const worktree = context.worktree || context.directory || "."
    const taskType = args.task_type
    const estimate = TASK_ESTIMATES[taskType]
    const specificTier = args.cost_tier

    if (!estimate) {
      return JSON.stringify({ error: `Tipo desconhecido: ${taskType}`, valid_options: Object.keys(TASK_ESTIMATES) })
    }

    const allEntries = readLog(worktree)
    const tiersToShow = specificTier ? [specificTier] : Object.keys(COST_TIERS)
    const comparisons: any[] = []

    for (const tierName of tiersToShow) {
      const tier = COST_TIERS[tierName]
      const cost = estimateCost(estimate.calls, tierName)
      comparisons.push({
        tier: tierName,
        label: tier.label,
        description: tier.description,
        quality_range: tier.quality_range,
        quality_label: `${qualityLabel(tier.quality_range[0])} ~ ${qualityLabel(tier.quality_range[1])}`,
        estimated_cost_usd: cost.total,
        per_call_usd: cost.per_call,
        models_used: cost.models_used,
        calls_estimate: estimate.calls,
      })
    }

    const report: string[] = []
    report.push("╔══════════════════════════════════════════════════╗")
    report.push("║         ESTIMADOR DE CUSTO E QUALIDADE          ║")
    report.push("╚══════════════════════════════════════════════════╝")
    report.push("")
    report.push(`Tarefa: ${taskType.toUpperCase().replace("_", " ")}`)
    report.push(`Chamadas estimadas: ~${estimate.calls}`)
    report.push("")

    report.push("┌─────────────────────────────────────────────────┐")
    report.push("│  COMPARATIVO DE TIERS                           │")
    report.push("├─────────────────────────────────────────────────┤")

    for (const comp of comparisons) {
      const costStr = comp.estimated_cost_usd === 0
        ? "Grátis"
        : formatCost(comp.estimated_cost_usd)
      const costPad = comp.estimated_cost_usd === 0 ? "Grátis" : `~${costStr}`
      report.push("│")
      report.push(`│  [${comp.tier.toUpperCase()}] ${comp.label}`)
      report.push(`│  ${comp.description}`)
      report.push(`│  Custo: ${costPad.padEnd(12)} Qualidade: ${comp.quality_label}`)
      report.push(`│  ${qualityBar(comp.quality_range[0])} ~ ${qualityBar(comp.quality_range[1])}`)
      report.push(`│  Modelos: ${comp.models_used.slice(0, 4).join(", ")}`)
      if (comp.models_used.length > 4) {
        report.push(`│           +${comp.models_used.length - 4} outros`)
      }
    }

    report.push("│")
    report.push("│  Qualidade: 🟢 Bom | 🟡 Razoável | 🔴 Baixo")
    report.push("└─────────────────────────────────────────────────┘")
    report.push("")

    report.push("┌─────────────────────────────────────────────────┐")
    report.push("│  MODELOS DISPONÍVEIS                            │")
    report.push("├─────────────────────────────────────────────────┤")
    report.push("│  Free Zen (grátis):  claude-haiku-4.5")
    report.push("│  Zen Pago:           claude-sonnet-5")
    report.push("│  Zen Pago premium:   claude-opus-4-8")
    report.push("│")
    report.push("│  Sem plano Go. Cobrança apenas por uso Zen Pago.")
    report.push("└─────────────────────────────────────────────────┘")
    report.push("")

    const best = comparisons[0]
    const worst = comparisons[comparisons.length - 1]
    if (best && worst && best.tier !== worst.tier) {
      const savings = worst.estimated_cost_usd - best.estimated_cost_usd
      const qualityDiff = worst.quality_range[1] - best.quality_range[1]
      report.push("┌─────────────────────────────────────────────────┐")
      report.push("│  ANÁLISE CUSTO-BENEFÍCIO                        │")
      report.push("├─────────────────────────────────────────────────┤")
      report.push(`│  Economia vs Premium: ${formatCost(savings)}/tarefa`)
      report.push(`│  Perda de qualidade: ${qualityDiff}/10 pontos`)
      report.push(`│  Recomendação:`)

      if (savings < 0.05 || taskType === "quick_edit") {
        report.push(`│    ✅ Use o tier mais barato para esta tarefa.`)
        report.push(`│    Custo extra do premium nao compensa.`)
      } else if (qualityDiff <= 2) {
        report.push(`│    ⚡ Tier balanced oferece melhor custo-beneficio.`)
        report.push(`│    Pequena perda de qualidade por grande economia.`)
      } else {
        report.push(`│    ⚠️ Premium oferece qualidade muito superior.`)
        report.push(`│    Avalie se a diferenca de qualidade justifica o custo.`)
      }
      report.push("└─────────────────────────────────────────────────┘")
    }

    report.push("")
    report.push("╔══════════════════════════════════════════════════╗")
    report.push("║  Deseja continuar com um destes tiers?           ║")
    report.push(`║  Responda: economy, balanced ou premium          ║`)
    report.push("╚══════════════════════════════════════════════════╝")

    const output = report.join("\n")

    return JSON.stringify({
      task_type: taskType,
      calls_estimate: estimate.calls,
      comparisons,
      recommendation: best && worst && best.tier !== worst.tier
        ? {
            savings_vs_premium: worst.estimated_cost_usd - best.estimated_cost_usd,
            quality_diff: worst.quality_range[1] - best.quality_range[1],
          }
        : null,
      report: output,
    })
  },
})
