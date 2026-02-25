"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { saveToHistory } from "@/lib/storage"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Search, AlertTriangle, CheckCircle, Users, GraduationCap, Building2, Loader2, XCircle, Sparkles, RotateCcw } from "lucide-react"

type ScanResult = {
  found: boolean
  risk: "high" | "medium" | "low"
  connections: {
    type: "education" | "workplace"
    detail: string
    person1: string
    person2: string
  }[]
  directors: {
    company: string
    name: string
  }[]
  summary: string
}

export function AffiliationScanner() {
  const { t, language } = useLanguage()
  const [customer, setCustomer] = useState("")
  const [executor, setExecutor] = useState("")
  const [isScanning, setIsScanning] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleScan = async () => {
    if (!customer.trim() || !executor.trim()) return
    setIsScanning(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch("/api/affiliation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: customer.trim(), executor: executor.trim(), language }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setResult(data)
      saveToHistory("affiliation", { customer: customer.trim(), executor: executor.trim() }, data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setIsScanning(false)
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "high": return "bg-danger text-danger-foreground"
      case "medium": return "bg-warning text-warning-foreground"
      case "low": return "bg-success text-success-foreground"
      default: return "bg-muted text-muted-foreground"
    }
  }

  const getRiskText = (risk: string) => {
    switch (risk) {
      case "high": return t("high")
      case "medium": return t("medium")
      case "low": return t("low")
      default: return ""
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Search className="h-5 w-5 text-primary" />
            {t("affiliationTitle")}
          </CardTitle>
          <CardDescription>{t("affiliationDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer" className="text-foreground">{t("customer")}</Label>
            <Input
              id="customer"
              placeholder={t("customerPlaceholder")}
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleScan()}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="executor" className="text-foreground">{t("executor")}</Label>
            <Input
              id="executor"
              placeholder={t("executorPlaceholder")}
              value={executor}
              onChange={(e) => setExecutor(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleScan()}
            />
          </div>
          <Button
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleScan}
            disabled={isScanning || !customer.trim() || !executor.trim()}
          >
            {isScanning ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("scanning")}
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                {t("scan")}
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">{t("poweredByAI")}</p>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Users className="h-5 w-5 text-primary" />
            {t("results")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isScanning && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="mt-4 text-sm text-muted-foreground">{t("analyzing")}</p>
            </div>
          )}

          {!isScanning && error && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger/10 p-4 w-full">
                <XCircle className="h-5 w-5 shrink-0 text-danger" />
                <div>
                  <p className="font-semibold text-foreground">{t("errorOccurred")}</p>
                  <p className="text-sm text-muted-foreground">{error}</p>
                </div>
              </div>
              <Button variant="outline" onClick={handleScan} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                {t("retry")}
              </Button>
            </div>
          )}

          {!isScanning && !result && !error && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground/40" />
              <p className="mt-4 max-w-[240px] text-sm text-muted-foreground">{t("noResults")}</p>
            </div>
          )}

          {!isScanning && result && !error && (
            <div className="space-y-4">
              {result.found ? (
                <div className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger/10 p-3">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-danger" />
                  <div>
                    <p className="font-semibold text-foreground">{t("affiliationAlert")}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{t("riskLevel")}:</span>
                      <Badge className={getRiskColor(result.risk)}>
                        {getRiskText(result.risk)}
                      </Badge>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success/10 p-3">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <p className="font-semibold text-foreground">{t("noAffiliation")}</p>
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

              {result.directors && result.directors.length > 0 && (
                <div className="space-y-3">
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    {t("directors")}
                  </h4>
                  <div className="space-y-2">
                    {result.directors.map((d, i) => (
                      <div key={i} className="flex items-center justify-between rounded-md bg-secondary px-3 py-2">
                        <span className="text-sm text-secondary-foreground">{d.company}</span>
                        <span className="text-sm font-medium text-foreground">{d.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.connections && result.connections.length > 0 && (
                <div className="space-y-3">
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    {t("connectionMap")}
                  </h4>
                  {result.connections.map((c, i) => (
                    <div key={i} className="rounded-lg border border-border bg-secondary/50 p-3">
                      <div className="mb-2 flex items-center gap-2">
                        {c.type === "education" ? (
                          <GraduationCap className="h-4 w-4 text-primary" />
                        ) : (
                          <Building2 className="h-4 w-4 text-accent" />
                        )}
                        <span className="text-xs font-medium text-muted-foreground">
                          {c.type === "education" ? t("commonEducation") : t("commonWorkplace")}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-foreground">{c.detail}</p>
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{c.person1}</span>
                        <span className="text-primary">{"<->"}</span>
                        <span>{c.person2}</span>
                      </div>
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
