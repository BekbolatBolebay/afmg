import { generateText, Output } from "ai"
import { google } from "@ai-sdk/google"
import { z } from "zod"
import { searchGoogle } from "@/lib/search"

const affiliationSchema = z.object({
  found: z.boolean().describe("Whether affiliation/connection was found between the two entities"),
  risk: z.enum(["high", "medium", "low"]).describe("Risk level of the affiliation"),
  connections: z.array(z.object({
    type: z.enum(["education", "workplace"]).describe("Type of connection"),
    detail: z.string().describe("Description of the connection, e.g. university name and years, or company name and years"),
    person1: z.string().describe("First person's name involved in this connection"),
    person2: z.string().describe("Second person's name involved in this connection"),
  })).describe("List of discovered connections between the entities"),
  directors: z.array(z.object({
    company: z.string().describe("Company name"),
    name: z.string().describe("Director's full name"),
  })).describe("Directors/founders associated with these entities"),
  summary: z.string().describe("Brief summary of the analysis verdict"),
})

export async function POST(req: Request) {
  try {
    const { customer, executor, language } = await req.json()

    if (!customer?.trim() || !executor?.trim()) {
      return Response.json({ error: "Customer and executor are required" }, { status: 400 })
    }

    // 1. Search for connections
    const searchQuery = `${customer} ${executor} байланыс аффилирленгендік Қазақстан`
    const searchResults = await searchGoogle(searchQuery)
    const searchContext = searchResults.map(r => `Title: ${r.title}\nSnippet: ${r.snippet}`).join("\n\n")

    const langInstruction = language === "kk"
      ? "Жауапты қазақ тілінде бер. Адам аттарын, компания атауларын қазақ тілінде жаз."
      : "Отвечай на русском языке. Имена людей и названия компаний пиши на русском."

    // 2. Analyze with Gemini
    const result = await generateText({
      model: google("gemini-2.5-flash-lite"),
      output: Output.object({ schema: affiliationSchema }),
      prompt: `${langInstruction}

Ты — антикоррупционный аналитик АФМ (Агентства по финансовому мониторингу) Казахстана. Проведи реальный анализ возможной аффилированности между заказчиком и исполнителем госзакупки.

Заказчик: "${customer}"
Исполнитель: "${executor}"

Ниже приведены результаты поиска в Google по этим компаниям:
${searchContext}

Используя предоставленные данные и свои знания о казахстанских компаниях, проведи анализ:
1. Проверь совпадение или связь между учредителями, директорами, бенефициарами.
2. Проверь возможные связи через общие учебные заведения (КазНУ, КБТУ, Назарбаев Университет и др.)
3. Проверь связи через совместную работу в прошлом.
4. Оцени уровень риска аффилиации (high/medium/low).

Если в результатах поиска есть информация о директорах или общих проектах — обязательно используй её.
Будь объективным. Если связь не обнаружена — укажи found: false и risk: low.`,
    })

    if (result.output) {
      return Response.json(result.output)
    }

    return Response.json({ error: "Failed to generate analysis" }, { status: 500 })
  } catch (error) {
    console.error("Affiliation API error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}
