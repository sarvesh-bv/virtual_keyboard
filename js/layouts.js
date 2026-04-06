const layouts = {
/* ================= ENGLISH KEYBOARD ================= */
  english: {
  default: [
    "q w e r t y u i o p",
    "a s d f g h j k l",
    "{lock} z x c v b n m {bksp}",
    "{mic} {numbers} {space} {enter}"
  ],
  shift: [
    "Q W E R T Y U I O P",
    "A S D F G H J K L",
    "{lock} Z X C V B N M {bksp}",
    "{mic} {numbers} {space} {enter}"
  ],
  numbers: [
    "1 2 3 4 5 6 7 8 9 0",
    "- / : ; ( ) $ & @ \"",
    "{symbols} . , ? ! ' {bksp}",
    "{abc} {space} {enter}"
  ],
  symbols: [
    "[ ] { } < >",
    "_ \\ | ~",
    "# % ^ * + = {bksp}",
    "{abc} {space} {enter}"
  ]
},

/* ================= TAMIL KEYBOARD ================= */
  tamil: {
    default: [
"க ங ச ஞ ட ண த ந ப ம ய ர",
"ல வ ழ ள ற ன ஸ்ரீ ஜ ஷ ஸ ஹ க்ஷ",
"அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ",
"{numbers} ஃ ் {resetUyir} {bksp}",
"{mic} {space} {enter}"
    ],
    numbers: [
    "௧ ௨ ௩ ௪ ௫ ௬ ௭ ௮ ௯ ௦",
    "1 2 3 4 5 6 7 8 9 0",
    "[ ] < > # % ~ * + =",
    "- / : ; ( ) $ @ \"",
    "{symbols} . , ? ! ' {bksp}",
    "{abc} {space} {enter}"
    ],
    symbols: [
      "{ } _ \\ |",
      "^ * + =",
      "~ ` {bksp}" ,
      "{abc} {space} {enter}"
    ]
  },


  /* ================= HINDI KEYBOARD ================= */

   hindi: {
    default: [
      "क ख ग घ ङ च छ ज झ ञ",
      "ट ठ ड ढ ण त थ द ध न",
      "प फ ब भ म य र ल व ज्ञ",
      "श ष स ह त्र ् ़ ँ ं ः",
      "अ आ इ ई उ ऊ ए ऐ ओ औ",
      "{numbers} अं अः ऑ ऋ क्ष {bksp}",
      "{mic} {space} {resetSwar} {enter}"
    ],

    numbers: [
      "१ २ ३ ४ ५ ६ ७ ८ ९ ०",
      "1 2 3 4 5 6 7 8 9 0",
      "[ ] < > # % ~ * + =",
      "- / : ; ( ) $ @ \"",
      "{symbols} . , ? ! ' {bksp}",
      "{abc} {space} {enter}"
    ],

    symbols: [
      "{ } _ \\ |",
      "^ * + =",
      "~ `",
      "{abc} {space} {bksp}"
    ]
  }
};

