export const LOCALES = ["en", "hi", "es", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const REGIONS = ["in", "us", "eu", "ae"] as const;
export type Region = (typeof REGIONS)[number];

export const RTL: ReadonlySet<Locale> = new Set(["ar"]);

const en = {
  langName: "English",
  tagline: "Streaming AI, in your language",
  placeholder: "Ask anything…",
  send: "Send",
  stop: "Stop",
  newChat: "New chat",
  language: "Language",
  region: "Region",
  empty: "What shall we think through today?",
  you: "You",
  assistant: "Sutra",
  thinking: "Thinking…",
  error: "Something went wrong. Please try again.",
  tooLong: "Message is too long",
  required: "Type a message first",
  regions: { in: "India", us: "United States", eu: "Europe", ae: "UAE" },
  suggestions: ["Draft a polite RFQ email to a supplier", "Explain GST in simple terms", "Plan a 3‑day trip to Jaipur"],
};
type Dict = typeof en;

const hi: Dict = {
  langName: "हिन्दी",
  tagline: "आपकी भाषा में स्ट्रीमिंग AI",
  placeholder: "कुछ भी पूछें…",
  send: "भेजें",
  stop: "रोकें",
  newChat: "नई बातचीत",
  language: "भाषा",
  region: "क्षेत्र",
  empty: "आज हम किस बारे में सोचें?",
  you: "आप",
  assistant: "सूत्र",
  thinking: "सोच रहा है…",
  error: "कुछ गलत हुआ। कृपया फिर से कोशिश करें।",
  tooLong: "संदेश बहुत लंबा है",
  required: "पहले संदेश लिखें",
  regions: { in: "भारत", us: "अमेरिका", eu: "यूरोप", ae: "यूएई" },
  suggestions: ["सप्लायर के लिए एक विनम्र RFQ ईमेल लिखें", "GST को सरल शब्दों में समझाएँ", "जयपुर की 3 दिन की यात्रा की योजना बनाएँ"],
};
const es: Dict = {
  langName: "Español",
  tagline: "IA en streaming, en tu idioma",
  placeholder: "Pregunta lo que quieras…",
  send: "Enviar",
  stop: "Detener",
  newChat: "Nuevo chat",
  language: "Idioma",
  region: "Región",
  empty: "¿Sobre qué pensamos hoy?",
  you: "Tú",
  assistant: "Sutra",
  thinking: "Pensando…",
  error: "Algo salió mal. Inténtalo de nuevo.",
  tooLong: "El mensaje es demasiado largo",
  required: "Escribe un mensaje primero",
  regions: { in: "India", us: "Estados Unidos", eu: "Europa", ae: "EAU" },
  suggestions: ["Redacta un correo RFQ cortés a un proveedor", "Explica el IVA de forma sencilla", "Planifica 3 días en Madrid"],
};
const ar: Dict = {
  langName: "العربية",
  tagline: "ذكاء اصطناعي متدفق بلغتك",
  placeholder: "اسأل أي شيء…",
  send: "إرسال",
  stop: "إيقاف",
  newChat: "محادثة جديدة",
  language: "اللغة",
  region: "المنطقة",
  empty: "بماذا نفكر اليوم؟",
  you: "أنت",
  assistant: "سوترا",
  thinking: "يفكر…",
  error: "حدث خطأ. حاول مرة أخرى.",
  tooLong: "الرسالة طويلة جدًا",
  required: "اكتب رسالة أولاً",
  regions: { in: "الهند", us: "الولايات المتحدة", eu: "أوروبا", ae: "الإمارات" },
  suggestions: ["اكتب بريد طلب عرض سعر مهذبًا لمورد", "اشرح ضريبة القيمة المضافة ببساطة", "خطط لرحلة 3 أيام إلى دبي"],
};

export const DICTS: Record<Locale, Dict> = { en, hi, es, ar };
