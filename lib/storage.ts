
export type HistoryItem = {
    id: string
    timestamp: number
    type: 'affiliation' | 'shell' | 'price'
    input: any
    result: any
}

const STORAGE_KEY = 'afm_sentinel_history'

export function saveToHistory(type: HistoryItem['type'], input: any, result: any) {
    if (typeof window === 'undefined') return

    const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        type,
        input,
        result,
    }

    try {
        const existing = getHistory()
        const updated = [newItem, ...existing].slice(0, 50) // Keep last 50
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

        // Trigger a storage event for other components to know
        window.dispatchEvent(new Event('storage'))
    } catch (e) {
        console.error('Failed to save to history:', e)
    }
}

export function getHistory(): HistoryItem[] {
    if (typeof window === 'undefined') return []

    try {
        const data = localStorage.getItem(STORAGE_KEY)
        return data ? JSON.parse(data) : []
    } catch (e) {
        console.error('Failed to load history:', e)
        return []
    }
}

export function clearHistory() {
    if (typeof window === 'undefined') return
    localStorage.removeItem(STORAGE_KEY)
    window.dispatchEvent(new Event('storage'))
}

export function getStats() {
    const history = getHistory()

    const totalScans = history.length
    let threatsDetected = 0
    let savingsFound = 0

    history.forEach(item => {
        if (item.type === 'affiliation' && item.result.found) threatsDetected++
        if (item.type === 'shell' && (item.result.status === 'dangerous' || item.result.status === 'suspicious')) threatsDetected++
        if (item.type === 'price' && item.result.savingAmount > 0) {
            threatsDetected++
            savingsFound += item.result.savingAmount
        }
    })

    return { totalScans, threatsDetected, savingsFound }
}
