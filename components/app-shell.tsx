"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { Shield } from "lucide-react"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {children}
          </div>
        </main>
        <footer className="border-t border-border px-4 py-3">
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Shield className="h-3.5 w-3.5" />
            <span>AFM Sentinel: Triple Detection System</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
