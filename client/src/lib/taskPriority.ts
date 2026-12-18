const taskPriorityLabels: Record<string, string> = {
  LOW: "Fácil",
  MEDIUM: "Médio",
  HIGH: "Difícil",
}

export function getTaskPriorityLabel(priority: string | null | undefined) {
  if (!priority) return "Normal"
  return taskPriorityLabels[priority] ?? priority
}
