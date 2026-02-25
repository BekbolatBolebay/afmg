"use client"

import { ShellDetector } from "@/components/shell-detector"
import { useLanguage } from "@/lib/language-context"
import { Building } from "lucide-react"

export default function ShellDetectorPage() {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10">
          <Building className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">{t("shellDetector")}</h1>
          <p className="text-sm text-muted-foreground">{t("shellDesc")}</p>
        </div>
      </div>
      <ShellDetector />
    </div>
  )
}
