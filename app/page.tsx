"use client"
import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/language-context"
import { getStats, getHistory, type HistoryItem } from "@/lib/storage"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Building, ShoppingCart, Shield, Activity, ArrowRight, Zap, History, Clock } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"

export default function DashboardPage() {
  const { t, language } = useLanguage()
  const [stats, setStats] = useState({ totalScans: 0, threatsDetected: 0, savingsFound: 0 })
  const [history, setHistory] = useState<HistoryItem[]>([])

  useEffect(() => {
    const loadData = () => {
      setStats(getStats())
      setHistory(getHistory().slice(0, 5)) // Top 5
    }
    loadData()
    window.addEventListener('storage', loadData)
    return () => window.removeEventListener('storage', loadData)
  }, [])

  const modules = [
    {
      href: "/affiliation",
      icon: Search,
      title: t("affiliationScanner"),
      desc: t("affiliationDesc"),
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      href: "/shell-detector",
      icon: Building,
      title: t("shellDetector"),
      desc: t("shellDesc"),
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      href: "/price-guardian",
      icon: ShoppingCart,
      title: t("priceGuardian"),
      desc: t("priceDesc"),
      color: "text-success",
      bg: "bg-success/10",
    },
  ]

  const formatPrice = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-foreground text-balance">{t("welcomeTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("welcomeDesc")}</p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("totalScans")}</p>
              <p className="text-2xl font-bold text-foreground">{stats.totalScans}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-danger/10">
              <Shield className="h-6 w-6 text-danger" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("threatsDetected")}</p>
              <p className="text-2xl font-bold text-foreground">{stats.threatsDetected}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-success/10">
              <Zap className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("savingsFound")}</p>
              <p className="text-2xl font-bold text-foreground">{formatPrice(stats.savingsFound)} {t("tg")}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Module cards */}
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-foreground">{t("modules")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map((mod) => (
              <Link key={mod.href} href={mod.href} className="group">
                <Card className="h-full border-border bg-card transition-colors hover:border-primary/40">
                  <CardHeader className="pb-3">
                    <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${mod.bg}`}>
                      <mod.icon className={`h-5 w-5 ${mod.color}`} />
                    </div>
                    <CardTitle className="flex items-center justify-between text-base text-foreground">
                      <span>{mod.title}</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm leading-relaxed text-muted-foreground">{mod.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-1">
          <h2 className="mb-4 text-lg font-semibold text-foreground">{t("recentActivity")}</h2>
          <Card className="border-border bg-card">
            <CardContent className="space-y-4 p-4">
              {history.length === 0 ? (
                <div className="py-8 text-center">
                  <Clock className="mx-auto h-8 w-8 text-muted-foreground/30" />
                  <p className="mt-2 text-sm text-muted-foreground">{t("noActivity")}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item) => (
                    <div key={item.id} className="flex gap-3 text-sm">
                      <div className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                        item.type === 'affiliation' ? "bg-primary/10 text-primary" :
                          item.type === 'shell' ? "bg-accent/10 text-accent" :
                            "bg-success/10 text-success"
                      )}>
                        {item.type === 'affiliation' ? <Search className="h-4 w-4" /> :
                          item.type === 'shell' ? <Building className="h-4 w-4" /> :
                            <ShoppingCart className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-medium text-foreground">
                            {item.type === 'affiliation' ? t("affiliationScanner") :
                              item.type === 'shell' ? t("shellDetector") :
                                t("priceGuardian")}
                          </p>
                          <span className="shrink-0 text-[10px] text-muted-foreground">
                            {format(item.timestamp, "HH:mm")}
                          </span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.type === 'affiliation' ? `${item.input.customer} <-> ${item.input.executor}` :
                            item.type === 'shell' ? item.input.company :
                              item.input.product}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* System status */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground">{t("systemStatus")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span className="text-muted-foreground">{t("systemStatus")}:</span>
              <span className="font-medium text-foreground">{t("online")}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">{t("aiModel")}:</span>
              <span className="font-mono text-xs font-medium text-foreground">Gemini 2.5 Flash Lite</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">{t("version")}:</span>
              <span className="font-mono text-xs font-medium text-foreground">1.0.0</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
