/* 🔥 SINGLE SOURCE OF TRUTH */
let currentLanguage = "english";

document.getElementById("language").addEventListener("change", e => {
  currentLanguage = e.target.value;
  changeKeyboardLayout(currentLanguage);
});
