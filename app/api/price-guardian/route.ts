import { generateText, Output } from "ai"
import { createGroq } from "@ai-sdk/groq"
import { z } from "zod"

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
})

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

    const langInstruction = language === "kk"
      ? "Жауапты қазақ тілінде бер."
      : "Отвечай на русском языке."

    const result = await generateText({
      model: groq("llama-3.3-70b-versatile"),
      output: Output.object({ schema: priceGuardianSchema }),
      prompt: `${langInstruction}

Ты — аналитик ценового мониторинга госзакупок Казахстана при АФМ. Проведи реальное сравнение тендерной цены товара с рыночной.

Товар: "${product}"
Тендерная цена: ${tenderPrice} тенге

Используя свои знания о ценах на казахстанском рынке, проведи анализ:
1. Определи актуальную рыночную цену данного товара в Казахстане
2. Укажи цены на популярных маркетплейсах: Kaspi.kz, Mechta.kz, Sulpak.kz, Technodom.kz, Wildberries.kz (только те, где этот товар реально продаётся)
3. Рассчитай процент завышения: ((тендерная цена - рыночная цена) / рыночная цена * 100). Если тендерная цена <= рыночной, то 0.
4. Рассчитай сумму экономии: тендерная цена - рыночная цена. Если <= 0, то 0.

Тендерная цена в поле tenderPrice должна быть ровно ${tenderPrice}.
marketPrice — средневзвешенная цена по источникам.
Укажи 3-5 источников с ценами в тенге.

Будь максимально точным с ценами. Используй свои знания о реальных ценах в Казахстане.`,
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
