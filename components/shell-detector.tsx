"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { saveToHistory } from "@/lib/storage"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Building, ShieldCheck, ShieldAlert, MapPin, Globe, Receipt, Loader2, XCircle, Sparkles, RotateCcw } from "lucide-react"

type DetectorResult = {
  score: number
  status: "reliable" | "suspicious" | "dangerous"
  addressCompanyCount: number
  domainAgeMonths: number
  taxHistoryYears: number
  details: {
    address: string
    domain: string
  }
  summary: string
}

export function ShellDetector() {
  const { t, language } = useLanguage()
  const [company, setCompany] = useState("")
  const [isChecking, setIsChecking] = useState(false)
  const [result, setResult] = useState<DetectorResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCheck = async () => {
    if (!company.trim()) return
    setIsChecking(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch("/api/shell-detector", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: company.trim(), language }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setResult(data)
      saveToHistory("shell", { company: company.trim() }, data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setIsChecking(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-success"
    if (score >= 40) return "text-warning"
    return "text-danger"
  }

  const getProgressColor = (score: number) => {
    if (score >= 70) return "[&>[data-slot=progress-indicator]]:bg-success"
    if (score >= 40) return "[&>[data-slot=progress-indicator]]:bg-warning"
    return "[&>[data-slot=progress-indicator]]:bg-danger"
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "reliable": return t("reliable")
      case "suspicious": return t("suspicious")
      case "dangerous": return t("dangerous")
      default: return ""
    }
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "reliable": return "bg-success text-success-foreground"
      case "suspicious": return "bg-warning text-warning-foreground"
      case "dangerous": return "bg-danger text-danger-foreground"
      default: return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Building className="h-5 w-5 text-primary" />
            {t("shellTitle")}
          </CardTitle>
          <CardDescription>{t("shellDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company" className="text-foreground">{t("companyName")}</Label>
            <Input
              id="company"
              placeholder={t("companyPlaceholder")}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCheck()}
            />
          </div>
          <Button
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleCheck}
            disabled={isChecking || !company.trim()}
          >
            {isChecking ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("checking")}
              </>
            ) : (
              <>
                <ShieldCheck className="mr-2 h-4 w-4" />
                {t("check")}
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">{t("poweredByAI")}</p>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <ShieldAlert className="h-5 w-5 text-primary" />
            {t("results")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isChecking && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="mt-4 text-sm text-muted-foreground">{t("analyzing")}</p>
            </div>
          )}

          {!isChecking && error && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger/10 p-4 w-full">
                <XCircle className="h-5 w-5 shrink-0 text-danger" />
                <div>
                  <p className="font-semibold text-foreground">{t("errorOccurred")}</p>
                  <p className="text-sm text-muted-foreground">{error}</p>
                </div>
              </div>
              <Button variant="outline" onClick={handleCheck} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                {t("retry")}
              </Button>
            </div>
          )}

          {!isChecking && !result && !error && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Building className="h-12 w-12 text-muted-foreground/40" />
              <p className="mt-4 max-w-[240px] text-sm text-muted-foreground">{t("noResults")}</p>
            </div>
          )}

          {!isChecking && result && !error && (
            <div className="space-y-6">
              {/* Score */}
              <div className="text-center">
                <p className="mb-2 text-sm font-medium text-muted-foreground">{t("reliabilityScore")}</p>
                <div className={`text-5xl font-bold ${getScoreColor(result.score)}`}>
                  {result.score}%
                </div>
                <div className="mt-3">
                  <Progress
                    value={result.score}
                    className={`h-3 ${getProgressColor(result.score)}`}
                  />
                </div>
                <div className="mt-2">
                  <Badge className={getStatusStyle(result.status)}>
                    {getStatusText(result.status)}
                  </Badge>
                </div>
              </div>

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

              {/* Details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 p-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-danger" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{t("addressCheck")}</p>
                      <p className="text-xs text-muted-foreground">{result.details.address}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-danger">{result.addressCompanyCount}</p>
                    <p className="text-xs text-muted-foreground">{t("addressRisk")}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 p-3">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-warning" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{t("domainAge")}</p>
                      <p className="text-xs text-muted-foreground">{result.details.domain}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-warning">
                      {result.domainAgeMonths} {t("months")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 p-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-danger" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{t("taxHistory")}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-danger">
                      {result.taxHistoryYears === 0 ? "N/A" : `${result.taxHistoryYears} ${t("months") === "ай" ? "жыл" : "лет"}`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
