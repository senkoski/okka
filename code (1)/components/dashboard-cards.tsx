"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Package, TrendingUp, FileText } from "lucide-react"
import { useState, useEffect } from "react"
import { productsApi, invoicesApi } from "@/lib/api"

export function DashboardCards() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalInvoices: 0,
    criticalStock: 0,
    growth: 0,
  })

  useEffect(() => {
    const load = async () => {
      const [prodRes, invRes, alertRes] = await Promise.all([
        productsApi.getProducts(),
        invoicesApi.getInvoices(),
        productsApi.getAlerts(),
      ])

      const totalProducts = prodRes.success && Array.isArray(prodRes.data) ? prodRes.data.length : 0
      const totalInvoices = invRes.success && Array.isArray(invRes.data) ? invRes.data.length : 0
      const criticalStock = alertRes.success && Array.isArray(alertRes.data) ? alertRes.data.length : 0

      setStats({
        totalProducts,
        totalInvoices,
        criticalStock,
        growth: 15.2,
      })
    }
    load()
  }, [])

  const cards = [
    {
      title: "Produtos em Estoque",
      value: stats.totalProducts.toString(),
      change: "+12%",
      changeType: "positive" as const,
      icon: Package,
    },
    {
      title: "Notas Fiscais",
      value: stats.totalInvoices.toString(),
      change: "+8%",
      changeType: "positive" as const,
      icon: FileText,
    },
    {
      title: "Estoque Crítico",
      value: stats.criticalStock.toString(),
      change: "-5%",
      changeType: "negative" as const,
      icon: AlertTriangle,
    },
    {
      title: "Crescimento",
      value: `${stats.growth}%`,
      change: "+2.1%",
      changeType: "positive" as const,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{card.value}</div>
            <p className={`text-xs ${card.changeType === "positive" ? "text-green-600" : "text-red-600"}`}>
              {card.change} em relação ao mês anterior
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
