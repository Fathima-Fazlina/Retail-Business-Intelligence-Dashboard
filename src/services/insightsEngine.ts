import { products, stores, inventory, monthlyTrend } from "../data/sampleData";
import type { InsightCardData } from "../types";

// Deliberately rule-based rather than a real LLM call — this keeps the page
// fully functional offline. To wire in genuine generative insights, replace
// buildInsights() with a call to your own backend, which can pass this same
// aggregated data to the Claude or OpenAI API and return prose back.

function fmt(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toFixed(0);
}

export function buildInsights(): InsightCardData[] {
  const byProfit = [...products].sort((a, b) => b.Profit - a.Profit);
  const topProduct = byProfit[0];
  const bottomProduct = byProfit[byProfit.length - 1];

  const bestStore = [...stores].sort((a, b) => b.Profit - a.Profit)[0];

  const lastMonth = monthlyTrend[monthlyTrend.length - 1];
  const prevMonth = monthlyTrend[monthlyTrend.length - 2];
  const momChange = ((lastMonth.netSales - prevMonth.netSales) / prevMonth.netSales) * 100;

  const peakMonth = [...monthlyTrend].sort((a, b) => b.netSales - a.netSales)[0];

  const lowStockItems = inventory.filter((i) => i.CurrentStock < i.ReorderLevel);

  const avgMargin =
    products.reduce((sum, p) => sum + p.Profit / p.NetSales, 0) / products.length;

  const cards: InsightCardData[] = [
    {
      id: "top-product",
      title: "Top performing product",
      tone: "positive",
      metric: fmt(topProduct.Profit),
      summary: `${topProduct.ProductName} (${topProduct.Brand}) leads on profit contribution with ${fmt(topProduct.NetSales)} in net sales across ${topProduct.UnitsSold.toLocaleString()} units sold.`
    },
    {
      id: "bottom-product",
      title: "Lowest performing product",
      tone: "warning",
      metric: fmt(bottomProduct.Profit),
      summary: `${bottomProduct.ProductName} is trailing the catalogue on profit. Consider a promotion, bundling, or a shelf-placement review.`
    },
    {
      id: "trend",
      title: "Sales trend analysis",
      tone: momChange >= 0 ? "positive" : "warning",
      metric: `${momChange >= 0 ? "+" : ""}${momChange.toFixed(1)}%`,
      summary: `Net sales moved ${momChange >= 0 ? "up" : "down"} month-over-month. ${peakMonth.month} was the strongest month at ${fmt(peakMonth.netSales)}, consistent with a festive-season demand spike.`
    },
    {
      id: "best-store",
      title: "Best performing branch",
      tone: "positive",
      metric: fmt(bestStore.Profit),
      summary: `${bestStore.Branch} (${bestStore.City}) generated the highest profit of all branches this period on ${fmt(bestStore.NetSales)} in net sales.`
    },
    {
      id: "inventory-warning",
      title: "Inventory warnings",
      tone: lowStockItems.length > 0 ? "warning" : "positive",
      metric: `${lowStockItems.length} item${lowStockItems.length === 1 ? "" : "s"}`,
      summary:
        lowStockItems.length > 0
          ? `${lowStockItems.map((i) => i.ProductName).slice(0, 3).join(", ")}${lowStockItems.length > 3 ? ", and others" : ""} ${lowStockItems.length === 1 ? "is" : "are"} below reorder level. Raise a purchase order to avoid stockouts.`
          : "All tracked SKUs are currently above their reorder level."
    },
    {
      id: "margin",
      title: "Profit suggestion",
      tone: "neutral",
      metric: `${(avgMargin * 100).toFixed(1)}%`,
      summary: `Average margin across the sampled catalogue is ${(avgMargin * 100).toFixed(1)}%. Categories with thinner margins are good candidates for supplier renegotiation.`
    },
    {
      id: "recommendation",
      title: "Recommended next step",
      tone: "neutral",
      summary: `Given the ${peakMonth.month} demand spike, plan additional stock and staffing for that period next year, and prioritise restocking the ${lowStockItems.length} low-stock item${lowStockItems.length === 1 ? "" : "s"} flagged above before then.`
    }
  ];

  return cards;
}
