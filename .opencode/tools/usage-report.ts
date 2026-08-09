import { tool } from "@opencode-ai/plugin"
import path from "path"
import fs from "fs"

interface UsageEntry {
  timestamp: string
  category: string
  selected_model: string | null
  tier: string
  tier_label?: string
  fallbacks_tried: Array<{ model: string; error: string }>
  latency_ms: number
  from_cache: boolean
}

interface PlanUsage {
  zen: {
    total_calls: number
    by_model: Record<string, number>
    by_category: Record<string, number>
    top_models: Array<{ model: string; calls: number }>
  }
  free: {
    total_calls: number
    by_model: Record<string, number>
    top_models: Array<{ model: string; calls: number }>
  }
}

const ZEN_COST_PER_REQUEST: Record<string, number> = {
  "claude-haiku-4.5": 0.000001,
  "claude-sonnet-5": 0.000015,
  "claude-opus-4-8": 0.000075,
}

const FREE_MODELS = [
  "claude-haiku-4.5",
]

const LOG_FILE = "model-usage.jsonl"
const LOG_DIR = ".opencode/logs"

function readLog(worktree: string): UsageEntry[] {
  const logPath = path.join(worktree, LOG_DIR, LOG_FILE)
  if (!fs.existsSync(logPath)) return []

  const content = fs.readFileSync(logPath, "utf-8")
  return content
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      try {
        return JSON.parse(line)
      } catch {
        return null
      }
    })
    .filter(Boolean) as UsageEntry[]
}

function buildPlanUsage(entries: UsageEntry[]): PlanUsage {
  const zen: PlanUsage["zen"] = {
    total_calls: 0,
    by_model: {},
    by_category: {},
    top_models: [],
  }

  const free: PlanUsage["free"] = {
    total_calls: 0,
    by_model: {},
    top_models: [],
  }

  for (const entry of entries) {
    if (!entry.selected_model) continue

    const modelName = entry.selected_model.split("/").pop() || entry.selected_model
    const isFree = entry.tier === "free_zen"
    const isZen = entry.tier === "zen_pago"

    if (isFree) {
      free.total_calls++
      free.by_model[modelName] = (free.by_model[modelName] || 0) + 1
    } else if (isZen) {
      zen.total_calls++
      zen.by_model[modelName] = (zen.by_model[modelName] || 0) + 1
      zen.by_category[entry.category] = (zen.by_category[entry.category] || 0) + 1
    }
  }

  zen.top_models = Object.entries(zen.by_model)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([model, calls]) => ({ model, calls }))

  free.top_models = Object.entries(free.by_model)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([model, calls]) => ({ model, calls }))

  return { zen, free }
}

function calculateWindowReset(entries: UsageEntry[]): { resetIn: string; windowStart: Date; windowEnd: Date } {
  return { resetIn: "N/A", windowStart: new Date(), windowEnd: new Date() }
}

function calculateWindowSpend(_entries: UsageEntry[], _windowStart: Date): number {
  return 0
}

function calculateWeekSpend(_entries: UsageEntry[]): number {
  return 0
}

function calculateMonthSpend(_entries: UsageEntry[]): number {
  return 0
}

function bar(current: number, max: number, width: number = 20): string {
  const ratio = Math.min(current / max, 1)
  const filled = Math.round(ratio * width)
  const empty = width - filled
  return `[${"█".repeat(filled)}${"░".repeat(empty)}]`
}

function dollarBar(spent: number, limit: number, width: number = 20): string {
  const remaining = Math.max(0, limit - spent)
  const ratio = Math.min(spent / limit, 1)
  const filled = Math.round(ratio * width)
  const empty = width - filled
  return `[${"█".repeat(filled)}${"░".repeat(empty)}]`
}

function formatCost(usd: number): string {
  if (usd < 0.01) return `$${usd.toFixed(4)}`
  if (usd < 1) return `$${usd.toFixed(3)}`
  return `$${usd.toFixed(2)}`
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return dateStr
  }
}

export { calculateWindowSpend, calculateWeekSpend, calculateMonthSpend, ZEN_COST_PER_REQUEST, FREE_MODELS, formatCost }

export default tool({
  description:
    "Relatório de uso do AIOX (Free Zen e Zen Pago). Mostra contagem por modelo, top categorias. Sem plano Go. Use /aiox-status para ver status.",
  args: {
    period: tool.schema
      .enum(["session", "today", "all"])
      .optional()
      .describe("Período: session (2h), today (hoje), all (tudo). Padrão: all"),
  },
  async execute(args, context) {
    const worktree = context.worktree || context.directory || "."
    const period = args.period || "all"
    const allEntries = readLog(worktree)

    if (allEntries.length === 0) {
      return JSON.stringify({
        message: "Nenhum registro de uso encontrado.",
        hint: "Execute /aiox-brainstorm ou /aiox-story para gerar dados.",
      })
    }

    const now = new Date()
    let entries = allEntries

    if (period === "today") {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      entries = allEntries.filter((e) => new Date(e.timestamp) >= todayStart)
    } else if (period === "session") {
      const sessionStart = new Date(now.getTime() - 2 * 60 * 60 * 1000)
      entries = allEntries.filter((e) => new Date(e.timestamp) >= sessionStart)
    }

    if (entries.length === 0) {
      return JSON.stringify({
        message: `Nenhum registro no período "${period}".`,
        total_all_time: allEntries.length,
      })
    }

    const usage = buildPlanUsage(entries)
    const totalCalls = usage.zen.total_calls + usage.free.total_calls

    const firstEntry = entries[0]
    const lastEntry = entries[entries.length - 1]
    const sessionDuration =
      new Date(lastEntry.timestamp).getTime() -
      new Date(firstEntry.timestamp).getTime()
    const sessionMinutes = Math.round(sessionDuration / 60000)

    const report: string[] = []

    report.push("╔══════════════════════════════════════════════════╗")
    report.push("║          RELATÓRIO DE USO AIOX                  ║")
    report.push("╚══════════════════════════════════════════════════╝")
    report.push("")
    report.push(`Período: ${formatDate(firstEntry.timestamp)} → ${formatDate(lastEntry.timestamp)}`)
    report.push(`Duração: ${sessionMinutes} min | Total: ${totalCalls} chamadas`)
    report.push("")

    report.push("┌─────────────────────────────────────────────────┐")
    report.push("│  MODELOS FREE ZEN (sem custo)                   │")
    report.push("├─────────────────────────────────────────────────┤")

    if (usage.free.total_calls > 0) {
      report.push(`│  Total: ${usage.free.total_calls} chamadas`)
      report.push("│")
      const maxFreeCalls = Math.max(...usage.free.top_models.map((m) => m.calls))
      for (const m of usage.free.top_models) {
        report.push(`│    ${m.model.padEnd(30)} ${bar(m.calls, maxFreeCalls, 12)} ${m.calls} usos`)
      }
    } else {
      report.push("│  Nenhum uso registrado neste período.")
    }

    report.push("└─────────────────────────────────────────────────┘")
    report.push("")

    report.push("┌─────────────────────────────────────────────────┐")
    report.push("│  MODELOS ZEN PAGO (cobrados por uso)            │")
    report.push("├─────────────────────────────────────────────────┤")

    if (usage.zen.total_calls > 0) {
      report.push(`│  Total: ${usage.zen.total_calls} chamadas`)
      report.push("│")
      const maxZenCalls = Math.max(...usage.zen.top_models.map((m) => m.calls))
      for (const m of usage.zen.top_models) {
        report.push(`│    ${m.model.padEnd(30)} ${bar(m.calls, maxZenCalls, 12)} ${m.calls} usos`)
      }

      if (Object.keys(usage.zen.by_category).length > 0) {
        report.push("│")
        report.push("│  Por categoria:")
        const maxCat = Math.max(...Object.values(usage.zen.by_category))
        for (const [cat, count] of Object.entries(usage.zen.by_category).sort(
          (a, b) => b[1] - a[1]
        )) {
          report.push(`│    ${cat.padEnd(18)} ${bar(count, maxCat, 12)} ${count} chamadas`)
        }
      }
    } else {
      report.push("│  Nenhum uso registrado neste período.")
    }

    report.push("└─────────────────────────────────────────────────┘")
    report.push("")

    report.push("┌─────────────────────────────────────────────────┐")
    report.push("│  MÉTRICAS                                       │")
    report.push("├─────────────────────────────────────────────────┤")
    report.push(`│  Chamadas Zen Pago: ${usage.zen.total_calls} | Free Zen: ${usage.free.total_calls}`)
    report.push(`│  Total: ${totalCalls} chamadas`)
    report.push("│")
    report.push("│  Sem plano Go. Apenas Free Zen e Zen Pago.")
    report.push("└─────────────────────────────────────────────────┘")

    const output = report.join("\n")

    return JSON.stringify({
      summary: {
        period,
        total_calls: totalCalls,
        zen_calls: usage.zen.total_calls,
        free_calls: usage.free.total_calls,
      },
      zen: usage.zen,
      free: usage.free,
      report: output,
    })
  },
})
