export type SearchResult = {
    title: string
    link: string
    snippet: string
}

export async function searchGoogle(query: string): Promise<SearchResult[]> {
    const apiKey = process.env.SERPER_API_KEY
    if (!apiKey) {
        console.error("SERPER_API_KEY is not defined")
        return []
    }

    try {
        const response = await fetch("https://google.serper.dev/search", {
            method: "POST",
            headers: {
                "X-API-KEY": apiKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ q: query, gl: "kz" }), // Restrict to Kazakhstan results
        })

        if (!response.ok) {
            throw new Error(`Serper API error: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()
        return (data.organic || []).map((item: any) => ({
            title: item.title,
            link: item.link,
            snippet: item.snippet,
        }))
    } catch (error) {
        console.error("Search error:", error)
        return []
    }
}
