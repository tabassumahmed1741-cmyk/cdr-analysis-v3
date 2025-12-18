"use client"

interface SummaryData {
  uniqueBParties: number
  totalCalls: number
  totalDuration: string
  dataStart: string
  dataEnd: string
  lastBTS: string
}

interface ExecutiveSummaryProps {
  data: SummaryData
}

export default function ExecutiveSummary({ data }: ExecutiveSummaryProps) {
  const widgets = [
    {
      label: "Unique B-Party Numbers",
      value: data.uniqueBParties.toLocaleString(),
      icon: "👥",
      color: "from-blue-50 to-blue-100 border-blue-200 dark:from-blue-900/20 dark:to-blue-800/20 dark:border-blue-700",
    },
    {
      label: "Total Calls",
      value: data.totalCalls.toLocaleString(),
      icon: "📞",
      color:
        "from-green-50 to-green-100 border-green-200 dark:from-green-900/20 dark:to-green-800/20 dark:border-green-700",
    },
    {
      label: "Total Duration",
      value: data.totalDuration,
      icon: "⏱️",
      color:
        "from-purple-50 to-purple-100 border-purple-200 dark:from-purple-900/20 dark:to-purple-800/20 dark:border-purple-700",
    },
    {
      label: "Data Coverage",
      value: `${data.dataStart} → ${data.dataEnd}`,
      icon: "📅",
      color:
        "from-orange-50 to-orange-100 border-orange-200 dark:from-orange-900/20 dark:to-orange-800/20 dark:border-orange-700",
    },
    {
      label: "Last Known BTS",
      value: data.lastBTS || "N/A",
      icon: "📡",
      color: "from-red-50 to-red-100 border-red-200 dark:from-red-900/20 dark:to-red-800/20 dark:border-red-700",
    },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-foreground mb-6">Executive Summary</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {widgets.map((widget, idx) => (
          <div
            key={idx}
            className={`border rounded-lg p-6 bg-gradient-to-br ${widget.color} transition hover:shadow-md`}
          >
            <div className="text-3xl mb-2">{widget.icon}</div>
            <p className="text-muted-foreground text-sm font-medium mb-2">{widget.label}</p>
            <p className="text-lg font-bold text-foreground break-words line-clamp-2">{widget.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
