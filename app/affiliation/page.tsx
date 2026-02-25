"use client"

import { AffiliationScanner } from "@/components/affiliation-scanner"
import { useLanguage } from "@/lib/language-context"
import { Search } from "lucide-react"

export default function AffiliationPage() {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Search className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">{t("affiliationScanner")}</h1>
          <p className="text-sm text-muted-foreground">{t("affiliationDesc")}</p>
        </div>
      </div>
      <AffiliationScanner />
    </div>
  )
}
