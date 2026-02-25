import { generateText, Output } from "ai"
import { google } from "@ai-sdk/google"
import { z } from "zod"
import { searchGoogle } from "@/lib/search"

const priceGuardianSchema = z.object({
  marketPrice: z.number().describe("Average market price in tenge (KZT)"),
  tenderPrice: z.number().describe("The tender price submitted for comparison"),
  overpricedPercent: z.number().describe("Percentage of overpricing compared to market price. 0 if price is normal or below market."),
  savingAmount: z.number().describe("Potential saving amount in tenge. 0 if price is normal or below market."),
  sources: z.array(z.object({
    name: z.string().describe("Store or marketplace name (e.g. Kaspi.kz, Mechta.kz, Sulpak.kz, Technodom.kz, Wildberries.kz)"),
    price: z.number().describe("Price in tenge at this source"),
  })).describe("List of market price sources with their prices"),
  summary: z.string().describe("Brief verdict on the price analysis"),
})

export async function POST(req: Request) {
  try {
    const { product, tenderPrice, language } = await req.json()

    if (!product?.trim() || !tenderPrice) {
      return Response.json({ error: "Product name and tender price are required" }, { status: 400 })
    }

    // 1. Search for real-time prices
    const searchQuery = `${product} бағасы Каспий Мечта Сулпак Технодом Қазақстан`
    const searchResults = await searchGoogle(searchQuery)
    const searchContext = searchResults.map(r => `Title: ${r.title}\nSnippet: ${r.snippet}`).join("\n\n")

    const langInstruction = language === "kk"
      ? "Жауапты қазақ тілінде бер."
      : "Отвечай на русском языке."

    // 2. Analyze with Gemini
    const result = await generateText({
      model: google("gemini-2.5-flash-lite"),
      output: Output.object({ schema: priceGuardianSchema }),
      prompt: `${langInstruction}

Ты — аналитик ценового мониторинга госзакупок Казахстана при АФМ. Проведи реальное сравнение тендерной цены товара с рыночной.

Товар: "${product}"
Тендерная цена: ${tenderPrice} тенге

Ниже приведены результаты поиска в Google по ценам на этот товар:
${searchContext}

Используя предоставленные данные, проведи анализ:
1. Определи актуальную рыночную цену данного товара в Казахстане на основе результатов поиска.
2. Сформируй список цен на популярных маркетплейсах (Kaspi.kz, Mechta.kz, Sulpak.kz, Technodom.kz, Wildberries.kz) на основе найденных данных.
3. Рассчитай процент завышения: ((тендерная цена - рыночная цена) / рыночная цена * 100). Если тендерная цена <= рыночной, то 0.
4. Рассчитай сумму экономии: тендерная цена - рыночная цена. Если <= 0, то 0.

Тендерная цена в поле tenderPrice должна быть ровно ${tenderPrice}.
marketPrice — средневзвешенная цена по найденным источникам.
Укажи 3-5 источников с реальными ценами из поиска. Если цена в поиске указана явно, используй её.`,
    })

    if (result.output) {
      return Response.json(result.output)
    }

    return Response.json({ error: "Failed to generate analysis" }, { status: 500 })
  } catch (error) {
    console.error("Price guardian API error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}
