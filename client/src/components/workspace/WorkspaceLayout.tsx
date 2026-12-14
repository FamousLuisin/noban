import type { ReactNode } from "react"
import WorkspaceSidebar from "./WorkspaceSidebar"
import type { WorkspaceNavItem } from "./types"

type WorkspaceLayoutProps = {
  userName: string | null
  navItems: WorkspaceNavItem[]
  activeItem?: string
  workspaceLabel?: string
  children: ReactNode
  contentId?: string
}

export default function WorkspaceLayout({
  userName,
  navItems,
  activeItem,
  workspaceLabel,
  children,
  contentId,
}: WorkspaceLayoutProps) {
  return (
    <div className="min-h-screen bg-muted/30 text-foreground md:flex">
      <WorkspaceSidebar
        userName={userName}
        items={navItems}
        activeItem={activeItem}
        workspaceLabel={workspaceLabel}
      />
      <main id={contentId} className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  )
}
