export const languages = ["English", "Kannada", "Hindi"] as const;
export type Language = (typeof languages)[number];
export const tags: Record<Language, string> = { English: "en", Kannada: "kn", Hindi: "hi" };
export const phrases: Record<Language, string>[] = [
  { English: "Hello", Kannada: "ನಮಸ್ಕಾರ", Hindi: "नमस्ते" },
  { English: "Thank you", Kannada: "ಧನ್ಯವಾದಗಳು", Hindi: "धन्यवाद" },
  { English: "Where is the library?", Kannada: "ಗ್ರಂಥಾಲಯ ಎಲ್ಲಿದೆ?", Hindi: "पुस्तकालय कहाँ है?" },
  { English: "I need help.", Kannada: "ನನಗೆ ಸಹಾಯ ಬೇಕು.", Hindi: "मुझे मदद चाहिए।" },
  { English: "This is my book.", Kannada: "ಇದು ನನ್ನ ಪುಸ್ತಕ.", Hindi: "यह मेरी किताब है।" },
  { English: "Please speak slowly.", Kannada: "ದಯವಿಟ್ಟು ನಿಧಾನವಾಗಿ ಮಾತನಾಡಿ.", Hindi: "कृपया धीरे बोलिए।" },
  { English: "How are you?", Kannada: "ನೀವು ಹೇಗಿದ್ದೀರಿ?", Hindi: "आप कैसे हैं?" },
  { English: "May I come in?", Kannada: "ನಾನು ಒಳಗೆ ಬರಬಹುದೇ?", Hindi: "क्या मैं अंदर आ सकता हूँ?" },
];
export const grammar: Record<Language, { rule: string; examples: string[]; prompt: string; choices: string[]; correct: number }> = {
  English: { rule: "In the simple present, add -s or -es to most verbs with he, she, or it.", examples: ["I read every day.", "She reads every day."], prompt: "Complete: She ___ to school every day.", choices: ["go", "goes", "going"], correct: 1 },
  Kannada: { rule: "In simple Kannada sentences, the verb often comes at the end. Use ನೀವು for a polite or plural ‘you’.", examples: ["ನಾನು ಕನ್ನಡ ಕಲಿಯುತ್ತೇನೆ.", "ನೀವು ಕನ್ನಡ ಕಲಿಯುತ್ತೀರಿ."], prompt: "Which word means a polite or plural ‘you’?", choices: ["ನಾನು", "ನೀವು", "ಅವನು"], correct: 1 },
  Hindi: { rule: "With the subjects मैं, वह, and आप, these examples use हूँ, है, and हैं respectively.", examples: ["मैं तैयार हूँ।", "वह तैयार है।", "आप तैयार हैं।"], prompt: "Complete: आप तैयार ___।", choices: ["हूँ", "है", "हैं"], correct: 2 },
};
export function normalizePhrase(s: string): string {
  return s.normalize("NFC").trim().toLowerCase().replace(/[.!?।]+$/u, "").trim().replace(/\s+/gu, " ");
}
export function translatePhrase(query: string, from: Language, to: Language): string | null {
  const key = normalizePhrase(query);
  return key ? (phrases.find(row => normalizePhrase(row[from]) === key)?.[to] ?? null) : null;
}
