"use client"

import { PriceGuardian } from "@/components/price-guardian"
import { useLanguage } from "@/lib/language-context"
import { ShoppingCart } from "lucide-react"

export default function PriceGuardianPage() {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/10">
          <ShoppingCart className="h-5 w-5 text-success" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">{t("priceGuardian")}</h1>
          <p className="text-sm text-muted-foreground">{t("priceDesc")}</p>
        </div>
      </div>
      <PriceGuardian />
    </div>
  )
}
