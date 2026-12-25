// Source: government calendar https://documents.gov.lk/view/calander/2026/2026_E.pdf
// and Extraordinary Gazette 2438/22 of 27 May 2025. Compared entry by entry on 25 December 2026.
import type { Holiday } from "./types.js";

export const holidays2026: readonly Holiday[] = [
  { date: "2026-01-03", poya: true, kinds: ["public", "bank"], name: { en: "Duruthu Full Moon Poya Day", si: "දුරුතු පුර පසළොස්වක පොහොය දිනය", ta: "துருத்து பௌர்ணமி தினம்" } },
  { date: "2026-01-15", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "Tamil Thai Pongal Day", si: "දෙමළ තෛපොංගල් දිනය", ta: "தைப்பொங்கல் தினம்" } },
  { date: "2026-02-01", poya: true, kinds: ["public", "bank"], name: { en: "Navam Full Moon Poya Day", si: "නවම් පුර පසළොස්වක පොහොය දිනය", ta: "நவம் பௌர்ணமி தினம்" } },
  { date: "2026-02-04", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "Independence Day", si: "ජාතික නිදහස් දිනය", ta: "தேசிய சுதந்திர தினம்" } },
  { date: "2026-02-15", poya: false, kinds: ["public", "bank"], name: { en: "Maha Sivarathri Day", si: "මහා ශිවරාත්‍රී දිනය", ta: "மகா சிவராத்திரி தினம்" } },
  { date: "2026-03-02", poya: true, kinds: ["public", "bank"], name: { en: "Medin Full Moon Poya Day", si: "මැදින් පුර පසළොස්වක පොහොය දිනය", ta: "மெதின் பௌர்ணமி தினம்" } },
  { date: "2026-03-21", poya: false, kinds: ["public", "bank"], name: { en: "Id-Ul-Fitr (Ramazan Festival Day)", si: "ඊදුල් ෆිතර් (රාමසාන් උත්සව දිනය)", ta: "ஈதுல் பித்ர் (ரமழான் பண்டிகை தினம்)" } },
  { date: "2026-04-01", poya: true, kinds: ["public", "bank"], name: { en: "Bak Full Moon Poya Day", si: "බක් පුර පසළොස්වක පොහොය දිනය", ta: "பக் பௌர்ணமி தினம்" } },
  { date: "2026-04-03", poya: false, kinds: ["public", "bank"], name: { en: "Good Friday", si: "මහ සිකුරාදා", ta: "பெரிய வெள்ளி" } },
  { date: "2026-04-13", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "Day Prior to Sinhala and Tamil New Year Day", si: "සිංහල හා දෙමළ අලුත් අවුරුදු දිනට පෙර දිනය", ta: "சிங்கள, தமிழ் புத்தாண்டுக்கு முந்தைய தினம்" } },
  { date: "2026-04-14", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "Sinhala and Tamil New Year Day", si: "සිංහල හා දෙමළ අලුත් අවුරුදු දිනය", ta: "சிங்கள, தமிழ் புத்தாண்டு தினம்" } },
  { date: "2026-05-01", poya: true, kinds: ["public", "bank"], name: { en: "Vesak Full Moon Poya Day", si: "වෙසක් පුර පසළොස්වක පොහොය දිනය", ta: "வெசாக் பௌர்ணமி தினம்" } },
  { date: "2026-05-01", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "May Day (International Workers' Day)", si: "මැයි දිනය (ලෝක කම්කරු දිනය)", ta: "மே தினம் (சர்வதேச தொழிலாளர் தினம்)" } },
  { date: "2026-05-02", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "Day Following Vesak Full Moon Poya Day", si: "වෙසක් පුර පසළොස්වක පොහොය දිනට පසු දිනය", ta: "வெசாக் பௌர்ணமி தினத்திற்கு அடுத்த தினம்" } },
  { date: "2026-05-28", poya: false, kinds: ["public", "bank"], name: { en: "Id-Ul-Alha (Hadji Festival Day)", si: "ඊදුල් අල්හා (හජ්ජි උත්සව දිනය)", ta: "ஈதுல் அழ்ஹா (ஹஜ் பண்டிகை தினம்)" } },
  { date: "2026-05-30", poya: true, kinds: ["public", "bank"], name: { en: "Adhi Poson Full Moon Poya Day", si: "අධි පොසොන් පුර පසළොස්වක පොහොය දිනය", ta: "அதி பொசன் பௌர்ணமி தினம்" } },
  { date: "2026-06-29", poya: true, kinds: ["public", "bank"], name: { en: "Poson Full Moon Poya Day", si: "පොසොන් පුර පසළොස්වක පොහොය දිනය", ta: "பொசன் பௌர்ணமி தினம்" } },
  { date: "2026-07-29", poya: true, kinds: ["public", "bank"], name: { en: "Esala Full Moon Poya Day", si: "ඇසළ පුර පසළොස්වක පොහොය දිනය", ta: "எசல பௌர்ணமி தினம்" } },
  { date: "2026-08-26", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "Milad-Un-Nabi (Holy Prophet's Birthday)", si: "මිලාද් උන් නබි (නබි නායකතුමාගේ උපන් දිනය)", ta: "மீலாதுன் நபி (நபிகள் நாயகம் பிறந்த தினம்)" } },
  { date: "2026-08-27", poya: true, kinds: ["public", "bank"], name: { en: "Nikini Full Moon Poya Day", si: "නිකිණි පුර පසළොස්වක පොහොය දිනය", ta: "நிக்கினி பௌர்ணமி தினம்" } },
  { date: "2026-09-26", poya: true, kinds: ["public", "bank"], name: { en: "Binara Full Moon Poya Day", si: "බිනර පුර පසළොස්වක පොහොය දිනය", ta: "பினர பௌர்ணமி தினம்" } },
  { date: "2026-10-25", poya: true, kinds: ["public", "bank"], name: { en: "Vap Full Moon Poya Day", si: "වප් පුර පසළොස්වක පොහොය දිනය", ta: "வப் பௌர்ணமி தினம்" } },
  { date: "2026-11-08", poya: false, kinds: ["public", "bank"], name: { en: "Deepavali Festival Day", si: "දීපාවලී උත්සව දිනය", ta: "தீபாவளி பண்டிகை தினம்" } },
  { date: "2026-11-24", poya: true, kinds: ["public", "bank"], name: { en: "Il Full Moon Poya Day", si: "ඉල් පුර පසළොස්වක පොහොය දිනය", ta: "இல் பௌர்ணமி தினம்" } },
  { date: "2026-12-23", poya: true, kinds: ["public", "bank"], name: { en: "Unduvap Full Moon Poya Day", si: "උඳුවප් පුර පසළොස්වක පොහොය දිනය", ta: "உந்துவப் பௌர்ணமி தினம்" } },
  { date: "2026-12-25", poya: false, kinds: ["public", "bank", "mercantile"], name: { en: "Christmas Day", si: "නත්තල් දිනය", ta: "கிறிஸ்மஸ் தினம்" } },
];
