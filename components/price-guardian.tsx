"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { saveToHistory } from "@/lib/storage"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { TrendingDown, TrendingUp, DollarSign, ShoppingCart, Loader2, AlertTriangle, CheckCircle, XCircle, Sparkles, RotateCcw } from "lucide-react"

type PriceResult = {
  marketPrice: number
  tenderPrice: number
  overpricedPercent: number
  savingAmount: number
  sources: {
    name: string
    price: number
  }[]
  summary: string
}

function formatPrice(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")
}

export function PriceGuardian() {
  const { t, language } = useLanguage()
  const [product, setProduct] = useState("")
  const [price, setPrice] = useState("")
  const [isComparing, setIsComparing] = useState(false)
  const [result, setResult] = useState<PriceResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCompare = async () => {
    if (!product.trim() || !price.trim()) return
    setIsComparing(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch("/api/price-guardian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product.trim(), tenderPrice: Number(price), language }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setResult(data)
      saveToHistory("price", { product: product.trim(), price: Number(price) }, data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setIsComparing(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <ShoppingCart className="h-5 w-5 text-primary" />
            {t("priceTitle")}
          </CardTitle>
          <CardDescription>{t("priceDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product" className="text-foreground">{t("productName")}</Label>
            <Input
              id="product"
              placeholder={t("productPlaceholder")}
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCompare()}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price" className="text-foreground">{t("tenderPrice")}</Label>
            <Input
              id="price"
              type="number"
              placeholder={t("pricePlaceholder")}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCompare()}
            />
          </div>
          <Button
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleCompare}
            disabled={isComparing || !product.trim() || !price.trim()}
          >
            {isComparing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("comparing")}
              </>
            ) : (
              <>
                <DollarSign className="mr-2 h-4 w-4" />
                {t("compare")}
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">{t("poweredByAI")}</p>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <TrendingDown className="h-5 w-5 text-primary" />
            {t("results")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isComparing && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="mt-4 text-sm text-muted-foreground">{t("analyzing")}</p>
            </div>
          )}

          {!isComparing && error && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger/10 p-4 w-full">
                <XCircle className="h-5 w-5 shrink-0 text-danger" />
                <div>
                  <p className="font-semibold text-foreground">{t("errorOccurred")}</p>
                  <p className="text-sm text-muted-foreground">{error}</p>
                </div>
              </div>
              <Button variant="outline" onClick={handleCompare} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                {t("retry")}
              </Button>
            </div>
          )}

          {!isComparing && !result && !error && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <DollarSign className="h-12 w-12 text-muted-foreground/40" />
              <p className="mt-4 max-w-[240px] text-sm text-muted-foreground">{t("noResults")}</p>
            </div>
          )}

          {!isComparing && result && !error && (
            <div className="space-y-5">
              {/* Saving banner */}
              {result.savingAmount > 0 ? (
                <div className="rounded-lg border border-danger/30 bg-danger/10 p-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-danger" />
                    <span className="text-sm font-medium text-foreground">{t("overpricedBy")}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-center gap-1">
                    <TrendingUp className="h-5 w-5 text-danger" />
                    <span className="text-2xl font-bold text-danger">+{result.overpricedPercent}%</span>
                  </div>
                  <div className="mt-3 rounded-md bg-card p-3">
                    <p className="text-xs text-muted-foreground">{t("savingPotential")}</p>
                    <p className="text-2xl font-bold text-success">
                      {formatPrice(result.savingAmount)} {t("tg")}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success/10 p-4">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <p className="font-semibold text-foreground">{t("priceNormal")}</p>
                </div>
              )}

              {/* AI Summary */}
              {result.summary && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span className="text-xs font-semibold text-primary">{t("aiSummary")}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">{result.summary}</p>
                </div>
              )}

              {/* Price comparison */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-secondary/50 p-3 text-center">
                  <p className="text-xs text-muted-foreground">{t("tenderPrice")}</p>
                  <p className="mt-1 text-lg font-bold text-danger">
                    {formatPrice(result.tenderPrice)} {t("tg")}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/50 p-3 text-center">
                  <p className="text-xs text-muted-foreground">{t("marketPrice")}</p>
                  <p className="mt-1 text-lg font-bold text-success">
                    {formatPrice(result.marketPrice)} {t("tg")}
                  </p>
                </div>
              </div>

              {/* Sources */}
              {result.sources && result.sources.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-foreground">{t("source")}</h4>
                  {result.sources.map((s, i) => (
                    <div key={i} className="flex items-center justify-between rounded-md border border-border bg-secondary/50 px-3 py-2">
                      <span className="text-sm text-foreground">{s.name}</span>
                      <Badge variant="secondary" className="font-mono text-secondary-foreground">
                        {formatPrice(s.price)} {t("tg")}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
