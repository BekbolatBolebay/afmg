import { generateText, Output } from "ai"
import { google } from "@ai-sdk/google"
import { z } from "zod"
import { searchGoogle } from "@/lib/search"

const shellDetectorSchema = z.object({
  score: z.number().min(0).max(100).describe("Reliability score from 0 (shell company) to 100 (fully legitimate)"),
  status: z.enum(["reliable", "suspicious", "dangerous"]).describe("Overall status assessment"),
  addressCompanyCount: z.number().describe("Number of companies registered at the same address"),
  domainAgeMonths: z.number().describe("Age of the company's web domain in months"),
  taxHistoryYears: z.number().describe("Years of tax reporting history"),
  details: z.object({
    address: z.string().describe("Registered address of the company"),
    domain: z.string().describe("Company website domain"),
  }),
  summary: z.string().describe("Brief analysis verdict explaining why the company is rated this way"),
})

export async function POST(req: Request) {
  try {
    const { company, language } = await req.json()

    if (!company?.trim()) {
      return Response.json({ error: "Company name is required" }, { status: 400 })
    }

    // 1. Search for company details
    const searchQuery = `${company} БСН БИН мекенжай салық төлеуші Қазақстан`
    const searchResults = await searchGoogle(searchQuery)
    const searchContext = searchResults.map(r => `Title: ${r.title}\nSnippet: ${r.snippet}`).join("\n\n")

    const langInstruction = language === "kk"
      ? "Жауапты қазақ тілінде бер. Мекенжайларды, домендерді қазақ тілінде жаз."
      : "Отвечай на русском языке. Адреса и домены пиши на русском."

    // 2. Analyze with Gemini
    const result = await generateText({
      model: google("gemini-2.5-flash-lite"),
      output: Output.object({ schema: shellDetectorSchema }),
      prompt: `${langInstruction}

Ты — аналитик АФМ по выявлению фирм-однодневок в Казахстане. Проведи реальный анализ компании на признаки фиктивности.

Компания: "${company}"

Ниже приведены результаты поиска в Google по этой компании:
${searchContext}

Используя предоставленные данные и свои знания, проведи проверку:
1. Массовая регистрация по адресу — оцени, сколько компаний может быть зарегистрировано по адресу этой компании.
2. Наличие и возраст домена/сайта компании.
3. Налоговая история — как давно компания ведёт деятельность и сдаёт отчётность. Менее 1 года — тревожный знак.
4. Общая оценка надёжности от 0 до 100.

Критерии статуса:
- 0-39: "dangerous" (фирма-однодневка)
- 40-69: "suspicious" (подозрительная)  
- 70-100: "reliable" (надёжная)

Будь объективным и обоснованным. Обязательно учитывай найденные в поиске БИН, новости или отзывы о компании.`,
    })

    if (result.output) {
      return Response.json(result.output)
    }

    return Response.json({ error: "Failed to generate analysis" }, { status: 500 })
  } catch (error) {
    console.error("Shell detector API error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}
