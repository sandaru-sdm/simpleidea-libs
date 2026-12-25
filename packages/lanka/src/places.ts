export interface Names { en: string; si: string; ta: string }
export interface Province extends Names { id: string }
export interface District extends Names { id: string; provinceId: string }

export const provinces: readonly Province[] = [
  { id: "western", en: "Western", si: "බස්නාහිර", ta: "மேல்" },
  { id: "central", en: "Central", si: "මධ්‍යම", ta: "மத்திய" },
  { id: "southern", en: "Southern", si: "දකුණ", ta: "தெற்கு" },
  { id: "northern", en: "Northern", si: "උතුර", ta: "வடக்கு" },
  { id: "eastern", en: "Eastern", si: "නැගෙනහිර", ta: "கிழக்கு" },
  { id: "north-western", en: "North Western", si: "වයඹ", ta: "வடமேல்" },
  { id: "north-central", en: "North Central", si: "උතුරු මැද", ta: "வடமத்திய" },
  { id: "uva", en: "Uva", si: "ඌව", ta: "ஊவா" },
  { id: "sabaragamuwa", en: "Sabaragamuwa", si: "සබරගමුව", ta: "சப்ரகமுவ" },
];

const d = (provinceId: string, en: string, si: string, ta: string): District => ({
  id: en.toLowerCase().replace(" ", "-"), provinceId, en, si, ta,
});

export const districts: readonly District[] = [
  d("western", "Colombo", "කොළඹ", "கொழும்பு"),
  d("western", "Gampaha", "ගම්පහ", "கம்பஹா"),
  d("western", "Kalutara", "කළුතර", "களுத்துறை"),
  d("central", "Kandy", "මහනුවර", "கண்டி"),
  d("central", "Matale", "මාතලේ", "மாத்தளை"),
  d("central", "Nuwara Eliya", "නුවරඑළිය", "நுவரெலியா"),
  d("southern", "Galle", "ගාල්ල", "காலி"),
  d("southern", "Matara", "මාතර", "மாத்தறை"),
  d("southern", "Hambantota", "හම්බන්තොට", "அம்பாந்தோட்டை"),
  d("northern", "Jaffna", "යාපනය", "யாழ்ப்பாணம்"),
  d("northern", "Kilinochchi", "කිලිනොච්චිය", "கிளிநொச்சி"),
  d("northern", "Mannar", "මන්නාරම", "மன்னார்"),
  d("northern", "Vavuniya", "වවුනියාව", "வவுனியா"),
  d("northern", "Mullaitivu", "මුලතිව්", "முல்லைத்தீவு"),
  d("eastern", "Batticaloa", "මඩකලපුව", "மட்டக்களப்பு"),
  d("eastern", "Ampara", "අම්පාර", "அம்பாறை"),
  d("eastern", "Trincomalee", "ත්‍රිකුණාමලය", "திருகோணமலை"),
  d("north-western", "Kurunegala", "කුරුණෑගල", "குருநாகல்"),
  d("north-western", "Puttalam", "පුත්තලම", "புத்தளம்"),
  d("north-central", "Anuradhapura", "අනුරාධපුරය", "அனுராதபுரம்"),
  d("north-central", "Polonnaruwa", "පොළොන්නරුව", "பொலன்னறுவை"),
  d("uva", "Badulla", "බදුල්ල", "பதுளை"),
  d("uva", "Monaragala", "මොණරාගල", "மொணராகலை"),
  d("sabaragamuwa", "Ratnapura", "රත්නපුර", "இரத்தினபுரி"),
  d("sabaragamuwa", "Kegalle", "කෑගල්ල", "கேகாலை"),
];

/** Districts of a province, by its id, such as `"north-western"`. */
export const districtsOf = (provinceId: string): District[] => districts.filter((x) => x.provinceId === provinceId);
