import { analyzePassword } from "./analyzer.mjs";
import { generatePassphrase } from "./generator.mjs";
import { STRINGS } from "./i18n.mjs";

const els = {
  html: document.documentElement,
  langToggle: document.getElementById("lang-toggle"),
  passwordInput: document.getElementById("password-input"),
  toggleVisibility: document.getElementById("toggle-visibility"),
  results: document.getElementById("results"),
  gaugeFill: document.getElementById("gauge-fill"),
  verdictLabel: document.getElementById("verdict-label"),
  findingsList: document.getElementById("findings-list"),
  entropyValue: document.getElementById("entropy-value"),
  syllableCount: document.getElementById("syllable-count"),
  syllableCountValue: document.getElementById("syllable-count-value"),
  generatedPassphrase: document.getElementById("generated-passphrase"),
  generatedEntropyRow: document.getElementById("generated-entropy-row"),
  generatedEntropyValue: document.getElementById("generated-entropy-value"),
  copyBtn: document.getElementById("copy-btn"),
  generateBtn: document.getElementById("generate-btn"),
};

let lang = navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en";
let lastResult = null;
let lastGenerated = "";
let showingPassword = false;

function applyStrings() {
  const t = STRINGS[lang];
  els.html.lang = lang;
  els.html.dir = t.dir;
  els.langToggle.textContent = t.langToggle;
  document.title = `${t.title} — ${t.tagline}`;

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    if (t[key] !== undefined) node.textContent = t[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    const key = node.getAttribute("data-i18n-placeholder");
    if (t[key] !== undefined) node.setAttribute("placeholder", t[key]);
  });

  els.toggleVisibility.textContent = showingPassword ? t.hideBtn : t.showBtn;

  if (lastResult) renderResult(lastResult);
}

function verdictClass(verdict) {
  return { strong: "verdict-clean", fair: "verdict-suspicious", weak: "verdict-likely", very_weak: "verdict-high" }[
    verdict
  ];
}

function renderResult(result) {
  const t = STRINGS[lang];
  els.results.hidden = false;
  els.verdictLabel.textContent = t.verdicts[result.verdict];
  els.verdictLabel.className = `verdict-label ${verdictClass(result.verdict)}`;
  els.gaugeFill.style.width = `${result.weaknessScore}%`;
  els.gaugeFill.className = `gauge-fill ${verdictClass(result.verdict)}`;
  els.entropyValue.textContent = result.rawEntropyBits;

  els.findingsList.replaceChildren();
  if (result.findings.length === 0) {
    const li = document.createElement("li");
    li.className = "no-findings";
    li.textContent = t.noFindings;
    els.findingsList.append(li);
  } else {
    for (const f of result.findings) {
      const li = document.createElement("li");
      li.className = `sev-${f.severityName}`;
      const badge = document.createElement("span");
      badge.className = "sev-badge";
      badge.textContent = f.severityName;
      const text = document.createElement("span");
      text.textContent = f.description;
      li.append(badge, text);
      els.findingsList.append(li);
    }
  }
}

function runAnalysis() {
  const password = els.passwordInput.value;
  if (!password) {
    els.results.hidden = true;
    lastResult = null;
    return;
  }
  lastResult = analyzePassword(password);
  renderResult(lastResult);
}

els.passwordInput.addEventListener("input", runAnalysis);

els.toggleVisibility.addEventListener("click", () => {
  showingPassword = !showingPassword;
  els.passwordInput.type = showingPassword ? "text" : "password";
  els.toggleVisibility.textContent = showingPassword ? STRINGS[lang].hideBtn : STRINGS[lang].showBtn;
});

els.syllableCount.addEventListener("input", () => {
  els.syllableCountValue.textContent = els.syllableCount.value;
});

function runGenerate() {
  const { passphrase, entropyBits } = generatePassphrase({ syllableCount: Number(els.syllableCount.value) });
  lastGenerated = passphrase;
  els.generatedPassphrase.textContent = passphrase;
  els.generatedEntropyRow.hidden = false;
  els.generatedEntropyValue.textContent = entropyBits;
  els.copyBtn.disabled = false;
  els.copyBtn.textContent = STRINGS[lang].copyBtn;
  const t = STRINGS[lang];
  els.generateBtn.textContent = t.regenerateBtn;
}

els.generateBtn.addEventListener("click", runGenerate);

els.copyBtn.addEventListener("click", async () => {
  if (!lastGenerated) return;
  try {
    await navigator.clipboard.writeText(lastGenerated);
    els.copyBtn.textContent = STRINGS[lang].copiedBtn;
    setTimeout(() => {
      els.copyBtn.textContent = STRINGS[lang].copyBtn;
    }, 1500);
  } catch {
    // Clipboard API unavailable/denied -- the text is still visible to select manually.
  }
});

els.langToggle.addEventListener("click", () => {
  lang = lang === "en" ? "ar" : "en";
  applyStrings();
  if (lastGenerated) {
    els.generateBtn.textContent = STRINGS[lang].regenerateBtn;
    els.copyBtn.textContent = STRINGS[lang].copyBtn;
  }
});

applyStrings();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
