"use client"

import { useTheme } from "next-themes"
import { useLanguage } from "@/lib/language-context"
import { Shield, Moon, Sun, Languages } from "lucide-react"
import { Button } from "@/components/ui/button"

export function SentinelHeader() {
  const { theme, setTheme } = useTheme()
  const { language, setLanguage, t } = useLanguage()

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold text-foreground sm:text-xl">
              {t("appName")}
              <span className="hidden rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground sm:inline-block">
                {t("appSubtitle")}
              </span>
            </h1>
            <p className="hidden text-xs text-muted-foreground sm:block">
              {t("appDescription")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLanguage(language === "kk" ? "ru" : "kk")}
            className="gap-1.5 text-foreground"
          >
            <Languages className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase">
              {language === "kk" ? "РУС" : "ҚАЗ"}
            </span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="text-foreground"
            aria-label={t("theme")}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
