const Keyboard = window.SimpleKeyboard.default;

/* ================= GLOBAL STATE ================= */

let activeTamilConsonant = null;
let activeHindiConsonant = null;
let currentLanguage = "english";
let isLockedLayout = false;
let isCapsOn = false;

/* =====================================================
   HELPERS
===================================================== */

function resetHindiSwarRow() {
  keyboard.setOptions({ layoutName: currentLayoutName });
}

const PLACEHOLDERS = {
  english: "Type here...",
  tamil: "இங்கே தட்டச்சு செய்யவும்...",
  hindi: "यहाँ टाइप करें..."
};

function updatePlaceholder(lang) {
  const textarea = document.getElementById("output");
  textarea.placeholder = PLACEHOLDERS[lang] || "Type here...";
}

const MIC_PLACEHOLDERS = {
  english: "Speak now...",
  tamil: "பேசவும்...",
  hindi: "बोलिए..."
};


/*NEW KEYBOARD HIGHLIGHTING STYLES*/
/* ================= ROW HIGHLIGHT HELPERS ================= */
function keepCursorVisible() {
  const textarea = document.getElementById("output");
  textarea.focus();

  // Move caret to end
  const len = textarea.value.length;
  textarea.setSelectionRange(len, len);
}


function highlightRow(rowIndex) {
  requestAnimationFrame(() => {
    const rows = document.querySelectorAll(".simple-keyboard .hg-row");
    rows.forEach((row, i) => {
      row.classList.toggle("ime-active", i === rowIndex);
    });
  });
}

function clearRowHighlight() {
  requestAnimationFrame(() => {
    document
      .querySelectorAll(".simple-keyboard .hg-row")
      .forEach(row => row.classList.remove("ime-active"));
  });
}

function highlightHindiExtraKeys() {
  const rows = document.querySelectorAll(".simple-keyboard .hg-row");
  const row6 = rows[5];
  if (!row6) return;

  const buttons = row6.querySelectorAll(".hg-button");

  buttons.forEach((btn, index) => {
    // highlight ONLY middle 5
    if (index > 0 && index < buttons.length - 1) {
      btn.classList.add("ime-partial");
    }
  });
}


function clearHindiExtraKeys() {
  document
    .querySelectorAll(".hg-button.ime-partial")
    .forEach(btn => btn.classList.remove("ime-partial"));
}



/* ================= KEYBOARD INIT ================= */

const keyboard = new Keyboard({
  layout: layouts.english,
  layoutName: "default",
  display: {
    "{bksp}": "⌫",
    "{space}": "SPACE",
    "{enter}": "ENTER",
    "{numbers}": "123",
    "{symbols}": "#+=",
    "{lock}": "CAPS",
    "{abc}": "ABC",
    "{mic}": "🎤",
  },
  onKeyPress: handleKeyPress,
  syncInstanceInputs: false
});

document.querySelector(".simple-keyboard").addEventListener("mousedown", e => {
  e.preventDefault(); // stops focus loss
});


/* ================= TAMIL ROW LOGIC ================= */

function updateUyirRowForTamil(consonant) {
  const uyirmei = [];

  for (const v of TAMIL_UYIR) {
    // ❌ Skip pure vowel "அ"
    if (v === "அ") continue;

    const matra = TAMIL_MATRAS[v];

    // ❌ Skip vowels WITHOUT matra (prevents "undefined")
    if (!matra) continue;

    uyirmei.push(consonant + matra);
  }

  const newLayout = [...layouts.tamil.default];

  // ✅ Base consonant appears ONLY ONCE at start
  newLayout[2] = `${consonant} ${uyirmei.join(" ")}`;

  keyboard.setOptions({
    layout: { ...layouts.tamil, default: newLayout }
  });
}


function resetTamilUyirRow() {
  if (isLockedLayout) return;

  keyboard.setOptions({
    layout: layouts.tamil,
    layoutName: "default"
  });

  activeTamilConsonant = null;
}

/* ================= HINDI ROW LOGIC ================= */


function updateSwarRowForHindi(consonant) {

  // Build full swar + matra list
  const fullSwarList = HINDI_SWAR.map(vowel => {
    const matra = HINDI_MATRAS[vowel];
    return matra ? consonant + matra : consonant;
  });

  // ✅ Row 5 → first 10 swars
  const row5 = fullSwarList.slice(0, 10).join(" ");

  // ✅ Middle 5 swars for Row 6
  const middleFive = fullSwarList.slice(-5);

  // Clone layout safely
  const newLayout = layouts.hindi.default.map(row => row);

  /* ---------- ROW 6 (index 5): replace ONLY middle 5 ---------- */
  const row6Keys = newLayout[5].split(" ");

  // row6Keys.length === 7
  // keep index 0 and last index
  newLayout[5] = [
    row6Keys[0],        // first key stays
    ...middleFive,     // middle 5 replaced
    row6Keys[row6Keys.length - 1] // last key stays
  ].join(" ");

  /* ---------- ROW 5 (index 4): replace fully ---------- */
  newLayout[4] = row5;

  keyboard.setOptions({
    layout: {
      ...layouts.hindi,
      default: newLayout
    }
  });
}



function resetHindiSwarRow() {
  if (isLockedLayout) return;
  keyboard.setOptions({
    layout: layouts.hindi,
    layoutName: "default"
  });

  activeHindiConsonant = null;
}


// ===================== SPEECH TO TEXT (STT) =====================

let recognition = null;

function initSpeechRecognition() {
  if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
    alert("Speech recognition not supported in this browser");
    return null;
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const rec = new SpeechRecognition();
  rec.continuous = false;
  rec.interimResults = false;

  return rec;
}

function updateMicPlaceholder(lang) {
  const textarea = document.getElementById("output");

  if (lang === "tamil") textarea.placeholder = "பேசவும்...";
  else if (lang === "hindi") textarea.placeholder = "बोलें...";
  else textarea.placeholder = "Speak...";
}

function startSpeechToText() {
  const textarea = document.getElementById("output");

  if (!recognition) recognition = initSpeechRecognition();
  if (!recognition) return;

  // 🔤 Language mapping
  recognition.lang =
    currentLanguage === "tamil"
      ? "ta-IN"
      : currentLanguage === "hindi"
      ? "hi-IN"
      : "en-US";

  // 🎤 Change placeholder when mic starts
  updateMicPlaceholder(currentLanguage);

  recognition.start();

  // ✅ When speech result comes
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    textarea.value += transcript + " ";
    keyboard.setInput(textarea.value);
  };

  // 🔁 Reset placeholder when mic stops
  recognition.onend = () => {
    updatePlaceholder(currentLanguage);
  };

  recognition.onerror = () => {
    updatePlaceholder(currentLanguage);
  };
}


/* ================= KEY PRESS HANDLER ================= */

function handleKeyPress(key) {
  const textarea = document.getElementById("output");
  let value = textarea.value;

  /* ---------- CAPS (ENGLISH ONLY) ---------- */
if (key === "{lock}" && currentLanguage === "english") {
  isCapsOn = !isCapsOn;

  // Only change the label, NOT the layout
  keyboard.setOptions({
    layoutName: isCapsOn ? "shift" : "default",
    display: {
      "{lock}": isCapsOn ? "CAPS ON" : "CAPS",
      "{bksp}": "⌫",
      "{space}": "SPACE",
      "{numbers}": "123",
      "{enter}": "ENTER",
      "{symbols}": "#+=",
      "{abc}": "ABC",
      
    }
  });
  return;  
}


  /* ---------- MIC ---------- */
if (key === "{mic}") {
  updateMicPlaceholder(currentLanguage);
  startSpeechToText();
  return;
}
  /* ---------- COMMON CONTROL KEYS ---------- */

  if (key === "{bksp}") {
    textarea.value = value.slice(0, -1);
    keyboard.setInput(textarea.value);
    return;
  }

  if (key === "{space}") {
    textarea.value += " ";
    keyboard.setInput(textarea.value);
    if (currentLanguage === "tamil") resetTamilUyirRow();
    if (currentLanguage === "hindi") {
    resetHindiSwarRow();
    activeHindiConsonant = null;

    // ✅ CLEAR
    clearRowHighlight();
    clearHindiExtraKeys();
  }

  
    return;
  }

  if (key === "{enter}") {
    textarea.value += "\n";
    keyboard.setInput(textarea.value);
    if (currentLanguage === "tamil") resetTamilUyirRow();
    if (currentLanguage === "hindi") {
    resetHindiSwarRow();
    activeHindiConsonant = null;

    // ✅ CLEAR
    clearRowHighlight();
    clearHindiExtraKeys();
  }


    return;
  }

  if (key === "{numbers}") {
    isLockedLayout = true;
    keyboard.setOptions({ layoutName: "numbers" });
    return;
  }

  if (key === "{symbols}") {
    isLockedLayout = true;
    keyboard.setOptions({ layoutName: "symbols" });
    return;
  }

  if (key === "{abc}") {
    isLockedLayout = false;
    keyboard.setOptions({ layoutName: "default" });
    if (currentLanguage === "tamil") resetTamilUyirRow();
    return;
  }

  if (key === "{shift}") return;

  

  /* ================= TAMIL INPUT ================= */
if (currentLanguage === "tamil") {

  // 🚫 RESET UYIR — DO NOT PRINT
  if (key === "{resetUyir}") {
    resetTamilUyirRow();
    activeTamilConsonant = null;
    clearRowHighlight();
    return;
  }



  // ✅ Consonant → print immediately
  if (TAMIL_CONSONANTS.includes(key)) {
    textarea.value += key;
    keyboard.setInput(textarea.value);

    activeTamilConsonant = key;
    updateUyirRowForTamil(key);

    // Highlight Uyir row (row index depends on layout)
    setTimeout(() => highlightRow(2), 0);

    return;
  }

  // ✅ Uyirmei → replace last consonant
  if (activeTamilConsonant && key.length > 1) {
    textarea.value = textarea.value.slice(0, -1) + key;
    keyboard.setInput(textarea.value);

    resetTamilUyirRow();
    activeTamilConsonant = null;
    clearRowHighlight();

    return;
  }


  // ✅ Uyir alone → print
  if (TAMIL_UYIR.includes(key)) {
    textarea.value += key;
    keyboard.setInput(textarea.value);

    resetTamilUyirRow();
    clearRowHighlight();

    return;
  }

  // ✅ Allow numbers & symbols to print normally
textarea.value += key;
keyboard.setInput(textarea.value);
return;

// ❌ DO NOTHING ELSE
  return;
}


  /* ================= HINDI IME ================= */

/* ================= HINDI INPUT (FINAL FIX) ================= */

if (currentLanguage === "hindi") {

  // 🔁 Row reset button (DO NOT PRINT)
  if (key === "{resetSwar}") {
    resetHindiSwarRow();
    activeHindiConsonant = null;
    clearRowHighlight();
    clearHindiExtraKeys();
    return;
  }

 // Ignore only layout keys, NOT mic
if (
  key.startsWith("{") &&
  key !== "{mic}" &&
  key !== "{space}" &&
  key !== "{enter}" &&
  key !== "{bksp}" &&
  key !== "{resetUyir}" &&
  key !== "{resetSwar}"
) {
  return;
}

  // Consonant → print
  if (HINDI_CONSONANTS.includes(key)) {
    textarea.value += key;
    keyboard.setInput(textarea.value);

    activeHindiConsonant = key;
     updateSwarRowForHindi(key);

// ✅ Highlight row 5 + row 4 (last 5 keys)
  setTimeout(() => {
    highlightRow(4);
    highlightHindiExtraKeys();
  }, 0);

    
    return;
  }

  // Matra / composed form → replace
  if (activeHindiConsonant && key.length > 1) {
    textarea.value = textarea.value.slice(0, -1) + key;
    keyboard.setInput(textarea.value);

    resetHindiSwarRow();
    activeHindiConsonant = null;
    clearRowHighlight();
    clearHindiExtraKeys();
    return;
  }

  // Swar alone
  if (HINDI_SWAR.includes(key)) {
    textarea.value += key;
    keyboard.setInput(textarea.value);
    return;
  }
    // Default Hindi char
  textarea.value += key;
  keyboard.setInput(textarea.value);
  resetHindiSwarRow();
  return;

  return;
}



  /* ================= ENGLISH / HINDI ================= */

  // ENGLISH / HINDI NORMAL KEYS


/* ================= ENGLISH INPUT ================= */

if (currentLanguage === "english") {
  if (key.startsWith("{")) return;

  const outputKey = isCapsOn
    ? key.toUpperCase()
    : key.toLowerCase();

  textarea.value += outputKey;
  keyboard.setInput(textarea.value);
  return;
}


}

/* ================= LANGUAGE SWITCH ================= */

function changeKeyboardLayout(lang) {
  currentLanguage = lang;

document.body.className = `lang-${lang}`;



  // ✅ ADD THESE TWO LINES HERE (VERY IMPORTANT)
  clearRowHighlight();
  clearHindiExtraKeys();


  // ✅ Helper call
  updatePlaceholder(lang);

  activeTamilConsonant = null;
  activeHindiConsonant = null;
  isLockedLayout = false;
  isCapsOn = false;

  if (lang === "tamil") {
    keyboard.setOptions({
      layout: layouts.tamil,
      layoutName: "default",
      display: {
        "{bksp}": "⌫",
        "{space}": "இடைவேளி",
        "{enter}": "உள்ளிடு",
        "{numbers}": "123",
        "{symbols}": "#+=",
        "{abc}": "க",
        "{resetUyir}": "அ",
        "{mic}": "🎙️",
      }
    });
    return;
  }

  if (lang === "hindi") {
    keyboard.setOptions({
      layout: layouts.hindi,
      layoutName: "default",
      display: {
        "{bksp}": "⌫",
        "{space}": "स्पेस",
        "{enter}": "↵",
        "{numbers}": "१२३",
        "{symbols}": "#+=",
        "{abc}": "अ",
        "{resetSwar}": "अ",
        "{mic}": "🎙️"
      }
    });
    return;
  }

  // English
  keyboard.setOptions({
    layout: layouts.english,
    layoutName: "default",
    display: {
      "{lock}": "CAPS",
      "{bksp}": "⌫",
      "{space}": "SPACE",
      "{enter}": "ENTER",
      "{numbers}": "123",
      "{symbols}": "#+=",
      "{abc}": "ABC",
      "{mic}": "🎙️"
    }
  });
}


/* ===================== DRAGGABLE KEYBOARD LOGIC ===================== */

(function makeKeyboardDraggable() {
  const wrapper = document.getElementById("keyboard-wrapper");
  const handle = document.querySelector(".keyboard-drag-handle");

  if (!wrapper || !handle) return;

  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  handle.addEventListener("mousedown", (e) => {
    isDragging = true;
    offsetX = e.clientX - wrapper.offsetLeft;
    offsetY = e.clientY - wrapper.offsetTop;
    document.body.style.userSelect = "none";
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    wrapper.style.left = `${e.clientX - offsetX}px`;
    wrapper.style.top = `${e.clientY - offsetY}px`;
    wrapper.style.bottom = "auto";
    wrapper.style.transform = "none";
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
    document.body.style.userSelect = "";
  });

  /* Touch support (mobile) */
  handle.addEventListener("touchstart", (e) => {
    const touch = e.touches[0];
    isDragging = true;
    offsetX = touch.clientX - wrapper.offsetLeft;
    offsetY = touch.clientY - wrapper.offsetTop;
  });

  document.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    wrapper.style.left = `${touch.clientX - offsetX}px`;
    wrapper.style.top = `${touch.clientY - offsetY}px`;
    wrapper.style.bottom = "auto";
    wrapper.style.transform = "none";
  });

  document.addEventListener("touchend", () => {
    isDragging = false;
  });
})();


// ===================== END OF YOUR EXISTING CODE =====================


// ✅ FIX 4: Auto-focus textarea on page load
window.addEventListener("load", () => {
  const textarea = document.getElementById("output");
  if (textarea) textarea.focus();
});
