"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type Language = "kk" | "ru"

type Translations = {
  [key: string]: {
    kk: string
    ru: string
  }
}

export const translations: Translations = {
  // Header
  appName: {
    kk: "AFM Sentinel",
    ru: "AFM Sentinel",
  },
  appSubtitle: {
    kk: "Triple Detection",
    ru: "Triple Detection",
  },
  appDescription: {
    kk: "Сыбайлас жемқорлыққа қарсы үш сатылы анықтау жүйесі",
    ru: "Трёхступенчатая система антикоррупционного обнаружения",
  },
  theme: {
    kk: "Тема",
    ru: "Тема",
  },
  light: {
    kk: "Жарық",
    ru: "Светлая",
  },
  dark: {
    kk: "Қараңғы",
    ru: "Тёмная",
  },
  language: {
    kk: "Тіл",
    ru: "Язык",
  },

  // Tab names
  affiliationScanner: {
    kk: "Байланыстар сканері",
    ru: "Сканер связей",
  },
  shellDetector: {
    kk: "Фирма-однодневка детекторы",
    ru: "Детектор фирм-однодневок",
  },
  priceGuardian: {
    kk: "Баға бақылаушы",
    ru: "Ценовой страж",
  },

  // Affiliation Scanner
  affiliationTitle: {
    kk: "Байланыстар сканері",
    ru: "Сканер аффилированности",
  },
  affiliationDesc: {
    kk: "Тапсырыс беруші мен орындаушы арасындағы жасырын байланысты анықтау",
    ru: "Обнаружение скрытых связей между заказчиком и исполнителем",
  },
  customer: {
    kk: "Тапсырыс беруші",
    ru: "Заказчик",
  },
  executor: {
    kk: "Орындаушы",
    ru: "Исполнитель",
  },
  customerPlaceholder: {
    kk: "Компания атауы немесе БСН...",
    ru: "Название компании или БИН...",
  },
  executorPlaceholder: {
    kk: "Компания атауы немесе БСН...",
    ru: "Название компании или БИН...",
  },
  scan: {
    kk: "Сканерлеу",
    ru: "Сканировать",
  },
  scanning: {
    kk: "Сканерленуде...",
    ru: "Сканирование...",
  },
  connectionMap: {
    kk: "Байланыс картасы",
    ru: "Карта связей",
  },
  affiliationAlert: {
    kk: "Аффилиация анықталды!",
    ru: "Аффилиация обнаружена!",
  },
  noAffiliation: {
    kk: "Байланыс табылмады",
    ru: "Связь не обнаружена",
  },
  commonEducation: {
    kk: "Ортақ оқу орны",
    ru: "Общее учебное заведение",
  },
  commonWorkplace: {
    kk: "Ортақ жұмыс орны",
    ru: "Общее место работы",
  },
  directors: {
    kk: "Директорлар",
    ru: "Директора",
  },
  riskLevel: {
    kk: "Тәуекел деңгейі",
    ru: "Уровень риска",
  },
  high: {
    kk: "Жоғары",
    ru: "Высокий",
  },
  medium: {
    kk: "Орташа",
    ru: "Средний",
  },
  low: {
    kk: "Төмен",
    ru: "Низкий",
  },

  // Shell Company Detector
  shellTitle: {
    kk: "Фирма-однодневка детекторы",
    ru: "Детектор фирм-однодневок",
  },
  shellDesc: {
    kk: "Компанияның нақты жұмыс істейтінін тексеру",
    ru: "Проверка реальной деятельности компании",
  },
  companyName: {
    kk: "Компания атауы",
    ru: "Название компании",
  },
  companyPlaceholder: {
    kk: "Компания атауы немесе БСН енгізіңіз...",
    ru: "Введите название компании или БИН...",
  },
  check: {
    kk: "Тексеру",
    ru: "Проверить",
  },
  checking: {
    kk: "Тексерілуде...",
    ru: "Проверка...",
  },
  reliabilityScore: {
    kk: "Сенімділік шкаласы",
    ru: "Шкала надёжности",
  },
  addressCheck: {
    kk: "Мекенжай тексеру",
    ru: "Проверка адреса",
  },
  addressRisk: {
    kk: "Бір мекенжайда тіркелген компаниялар",
    ru: "Компаний на одном адресе",
  },
  domainAge: {
    kk: "Домен жасы",
    ru: "Возраст домена",
  },
  taxHistory: {
    kk: "Салық тарихы",
    ru: "Налоговая история",
  },
  months: {
    kk: "ай",
    ru: "мес.",
  },
  reliable: {
    kk: "Сенімді",
    ru: "Надёжная",
  },
  suspicious: {
    kk: "Күдікті",
    ru: "Подозрительная",
  },
  dangerous: {
    kk: "Қауіпті",
    ru: "Опасная",
  },

  // Price Guardian
  priceTitle: {
    kk: "Баға бақылаушы",
    ru: "Ценовой страж",
  },
  priceDesc: {
    kk: "Тендер бағасын нарықтық бағамен салыстыру",
    ru: "Сравнение тендерной цены с рыночной",
  },
  productName: {
    kk: "Тауар атауы",
    ru: "Наименование товара",
  },
  productPlaceholder: {
    kk: "Тауар атауын енгізіңіз...",
    ru: "Введите наименование товара...",
  },
  tenderPrice: {
    kk: "Тендер бағасы (тг)",
    ru: "Тендерная цена (тг)",
  },
  pricePlaceholder: {
    kk: "Бағаны енгізіңіз...",
    ru: "Введите цену...",
  },
  compare: {
    kk: "Салыстыру",
    ru: "Сравнить",
  },
  comparing: {
    kk: "Салыстырылуда...",
    ru: "Сравнение...",
  },
  marketPrice: {
    kk: "Нарықтық баға",
    ru: "Рыночная цена",
  },
  savingPotential: {
    kk: "Үнемдеу әлеуеті",
    ru: "Потенциал экономии",
  },
  overpricedBy: {
    kk: "Қымбаттау",
    ru: "Завышение",
  },
  priceNormal: {
    kk: "Баға нарықтық деңгейде",
    ru: "Цена на рыночном уровне",
  },
  source: {
    kk: "Дерек көзі",
    ru: "Источник",
  },
  avgPrice: {
    kk: "Орташа баға",
    ru: "Средняя цена",
  },
  tg: {
    kk: "тг",
    ru: "тг",
  },

  // General
  results: {
    kk: "Нәтижелер",
    ru: "Результаты",
  },
  noResults: {
    kk: "Талдау нәтижелерін көру үшін мәліметтерді енгізіңіз",
    ru: "Введите данные для просмотра результатов анализа",
  },
  analyzing: {
    kk: "Талдау жүргізілуде...",
    ru: "Выполняется анализ...",
  },
  found: {
    kk: "Табылды",
    ru: "Найдено",
  },
  connections: {
    kk: "байланыс",
    ru: "связей",
  },

  // AI Analysis
  aiSummary: {
    kk: "AI талдау қорытындысы",
    ru: "Вердикт AI-анализа",
  },
  errorOccurred: {
    kk: "Қате пайда болды",
    ru: "Произошла ошибка",
  },
  errorMessage: {
    kk: "Талдау кезінде қате орын алды. Қайтадан байқап көріңіз.",
    ru: "При анализе произошла ошибка. Попробуйте снова.",
  },
  retry: {
    kk: "Қайталау",
    ru: "Повторить",
  },
  poweredByAI: {
    kk: "Gemini AI арқылы талдау",
    ru: "Анализ через Gemini AI",
  },

  // Navigation
  dashboard: {
    kk: "Басты бет",
    ru: "Главная",
  },
  navigation: {
    kk: "Навигация",
    ru: "Навигация",
  },
  modules: {
    kk: "Модульдер",
    ru: "Модули",
  },
  totalScans: {
    kk: "Жалпы тексерулер",
    ru: "Всего проверок",
  },
  threatsDetected: {
    kk: "Қауіптер анықталды",
    ru: "Обнаружено угроз",
  },
  savingsFound: {
    kk: "Үнемдеу табылды",
    ru: "Найдено экономии",
  },
  welcomeTitle: {
    kk: "AFM Sentinel жүйесіне қош келдіңіз",
    ru: "Добро пожаловать в AFM Sentinel",
  },
  welcomeDesc: {
    kk: "Сол жақтағы навигация арқылы модульді таңдаңыз",
    ru: "Выберите модуль через навигацию слева",
  },
  recentActivity: {
    kk: "Соңғы белсенділік",
    ru: "Последняя активность",
  },
  noActivity: {
    kk: "Әзірге белсенділік жоқ. Модульді таңдап, талдау жасаңыз.",
    ru: "Пока нет активности. Выберите модуль и проведите анализ.",
  },
  systemStatus: {
    kk: "Жүйе жағдайы",
    ru: "Статус системы",
  },
  online: {
    kk: "Онлайн",
    ru: "Онлайн",
  },
  aiModel: {
    kk: "AI моделі",
    ru: "AI модель",
  },
  version: {
    kk: "Нұсқа",
    ru: "Версия",
  },
}

type LanguageContextType = {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("kk")

  const t = (key: string): string => {
    const translation = translations[key]
    if (!translation) return key
    return translation[language]
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
