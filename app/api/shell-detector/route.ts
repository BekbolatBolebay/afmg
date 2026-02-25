import { generateText, Output } from "ai"
import { createGroq } from "@ai-sdk/groq"
import { z } from "zod"

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
})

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

    const langInstruction = language === "kk"
      ? "Жауапты қазақ тілінде бер. Мекенжайларды, домендерді қазақ тілінде жаз."
      : "Отвечай на русском языке. Адреса и домены пиши на русском."

    const result = await generateText({
      model: groq("llama-3.3-70b-versatile"),
      output: Output.object({ schema: shellDetectorSchema }),
      prompt: `${langInstruction}

Ты — аналитик АФМ по выявлению фирм-однодневок в Казахстане. Проведи реальный анализ компании на признаки фиктивности.

Компания: "${company}"

Используя свои знания, проведи проверку:
1. Массовая регистрация по адресу — оцени, сколько компаний может быть зарегистрировано по адресу этой компании. Типичные «массовые» адреса в Алматы, Астане имеют 50-200+ компаний.
2. Наличие и возраст домена/сайта компании. Фирмы-однодневки часто не имеют сайта или он создан недавно.
3. Налоговая история — как давно компания ведёт деятельность и сдаёт отчётность. Менее 1 года — тревожный знак.
4. Общая оценка надёжности от 0 до 100.

Если ты знаешь реальную информацию о компании — используй её. Если нет — дай обоснованную оценку на основе названия, типа деятельности и типичных паттернов.

Критерии статуса:
- 0-39: "dangerous" (фирма-однодневка)
- 40-69: "suspicious" (подозрительная)  
- 70-100: "reliable" (надёжная)

Будь объективным и обоснованным.`,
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
