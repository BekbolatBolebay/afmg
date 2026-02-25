"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { useTheme } from "next-themes"
import { Shield, Search, Building, ShoppingCart, LayoutDashboard, Moon, Sun, Languages, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { cn } from "@/lib/utils"

export function AppSidebar() {
  const { t, language, setLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const navItems = [
    {
      href: "/",
      label: t("dashboard"),
      icon: LayoutDashboard,
    },
    {
      href: "/affiliation",
      label: t("affiliationScanner"),
      icon: Search,
    },
    {
      href: "/shell-detector",
      label: t("shellDetector"),
      icon: Building,
    },
    {
      href: "/price-guardian",
      label: t("priceGuardian"),
      icon: ShoppingCart,
    },
  ]

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen flex-col border-r border-border bg-card transition-all duration-300",
        collapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-border px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary">
          <Shield className="h-5 w-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="truncate text-sm font-bold text-foreground">AFM Sentinel</h1>
            <p className="truncate text-xs text-muted-foreground">Triple Detection</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("modules")}
          </p>
        )}
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                collapsed && "justify-center px-2"
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom controls */}
      <div className="space-y-2 border-t border-border px-3 py-3">
        <div className={cn("flex gap-2", collapsed ? "flex-col items-center" : "items-center")}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLanguage(language === "kk" ? "ru" : "kk")}
            className={cn("gap-1.5 text-foreground", collapsed ? "h-9 w-9 p-0" : "")}
            title={collapsed ? (language === "kk" ? "РУС" : "ҚАЗ") : undefined}
          >
            <Languages className="h-4 w-4 shrink-0" />
            {!collapsed && (
              <span className="text-xs font-semibold uppercase">
                {language === "kk" ? "РУС" : "ҚАЗ"}
              </span>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-9 w-9 shrink-0 text-foreground"
            aria-label={t("theme")}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "w-full text-muted-foreground hover:text-foreground",
            collapsed && "px-2"
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="mr-2 h-4 w-4" />
              <span className="text-xs">{language === "kk" ? "Жию" : "Свернуть"}</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  )
}
