/* ================= TAMIL VOWEL → MATRA ================= */
/* Tamil independent vowels */
const TAMIL_CONSONANTS = [
  "க","ங","ச","ஞ","ட","ண","த","ந","ப","ம",
  "ய","ர","ல","வ","ழ","ள","ற","ன",
  "ஜ","ஷ","ஸ","ஹ","க்ஷ"
];

const TAMIL_UYIR = ["அ","ஆ","இ","ஈ","உ","ஊ","எ","ஏ","ஐ","ஒ","ஓ","ஔ","ஃ","ஸ்ரீ"];

const TAMIL_MATRAS = {
  "அ": "",
  "ஆ": "ா",
  "இ": "ி",
  "ஈ": "ீ",
  "உ": "ு",
  "ஊ": "ூ",
  "எ": "ெ",
  "ஏ": "ே",
  "ஐ": "ை",
  "ஒ": "ொ",
  "ஓ": "ோ",
  "ஔ": "ௌ"
};


/* Check if Tamil consonant (Mei / Uyirmei base) */
function isTamilConsonant(ch) {
  return ch >= "க" && ch <= "ஹ";
}

/* ================= IME COMPOSER ================= */
function composeText(text, key, language) {
  if (!text) return key;

  const lastChar = text.slice(-1);

  /* ---------- TAMIL RULE ---------- */
  if (
    language === "tamil" &&
    tamilVowelToMatra[key] &&            // next key is vowel
    isTamilConsonant(lastChar)           // previous char is consonant
  ) {
    return text.slice(0, -1) + lastChar ;
  }

  /* ---------- DEFAULT ---------- */
  return text + key;
}


/* ================= HINDI VOWEL → MATRA ================= */
const HINDI_CONSONANTS = [
  "क","ख","ग","घ","ङ",
  "च","छ","ज","झ","ञ",
  "ट","ठ","ड","ढ","ण",
  "त","थ","द","ध","न",
  "प","फ","ब","भ","म",
  "य","र","ल","व","ज्ञ", 
  "श","ष","स","ह","त्र",
];

const HINDI_SWAR = [
  "अ","आ","इ","ई","उ","ऊ",
  "ए","ऐ","ओ","औ","अं","अः",
  "ऑ","ऋ","क्ष"  
];

const HINDI_MATRAS = {
  "अ": "",
  "आ": "ा",
  "इ": "ि",
  "ई": "ी",
  "उ": "ु",
  "ऊ": "ू",
  "ए": "े",
  "ऐ": "ै",
  "ओ": "ो",
  "औ": "ौ",
  "अं": "ं",
  "अः": "ः",
  "ऑ": "ॉ",
  "ऋ": "ृ",
  "क्ष": "क्ष"
};

/* Check if Hindi consonant (Vyanjan) */
function isHindiConsonant(ch) {
  return ch >= "क" && ch <= "ह";
}

/* ================= IME COMPOSER ================= */
function composeText(text, key, language) {
  if (!text) return key;

  const lastChar = text.slice(-1);

  /* ---------- HINDI RULE ---------- */
  if (
    language === "hindi" &&
    hindiVowelToMatra[key] &&
    isHindiConsonant(lastChar)
  ) {
    return text.slice(0, -1) + lastChar + hindiVowelToMatra[key];
  }

  /* ---------- DEFAULT ---------- */
  return text + key;
}


/* ================= IME COMPOSER ================= */
function composeText(text, key, language) {
  if (!text) return key;

  const lastChar = text.slice(-1);

  /* ===== TAMIL LOGIC ===== */
  if (language === "tamil" && tamilVowelToMatra[key]) {
    return text.slice(0, -1) + lastChar + tamilVowelToMatra[key];
  }

  /* ===== HINDI LOGIC ===== */
  if (language === "hindi" && hindiVowelToMatra[key]) {
    return text.slice(0, -1) + lastChar + hindiVowelToMatra[key];
  }
 /* ---------- DEFAULT ---------- */
  return text + key;
}
