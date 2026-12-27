const keycap = document.getElementById("keycap");
const keycapLabel = document.getElementById("keycap-label");
const keycapState = document.getElementById("keycap-state");
const metaKey = document.getElementById("meta-key");
const metaCode = document.getElementById("meta-code");
const metaLocation = document.getElementById("meta-location");
const metaRepeat = document.getElementById("meta-repeat");
const historyStrip = document.getElementById("history-strip");
const clearBtn = document.getElementById("clear-btn");
const modifierPills = document.querySelectorAll(".modifier-pill");

const LOCATION_NAMES = {
  0: "Standard",
  1: "Left",
  2: "Right",
  3: "Numpad",
};

const SCROLL_KEYS = new Set([
  " ",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
]);

const MAX_HISTORY = 5;
const keyHistory = [];

function formatKeyLabel(key) {
  if (key === " ") return "Space";
  return key;
}

function updateModifiers(event) {
  const states = {
    Shift: event.shiftKey || event.getModifierState("Shift"),
    Control: event.ctrlKey || event.getModifierState("Control"),
    Alt: event.altKey || event.getModifierState("Alt"),
    Meta: event.metaKey || event.getModifierState("Meta"),
  };

  modifierPills.forEach((pill) => {
    const mod = pill.dataset.mod;
    pill.classList.toggle("is-active", Boolean(states[mod]));
  });
}

function clearModifiers() {
  modifierPills.forEach((pill) => {
    pill.classList.remove("is-active");
  });
}

function renderHistory() {
  historyStrip.replaceChildren();

  if (keyHistory.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "history-empty";
    emptyItem.textContent = "No keys pressed yet";
    historyStrip.appendChild(emptyItem);
    return;
  }

  keyHistory.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "history-item";

    const keySpan = document.createElement("span");
    keySpan.className = "history-key";
    keySpan.textContent = entry.key;

    const codeSpan = document.createElement("span");
    codeSpan.className = "history-code";
    codeSpan.textContent = entry.code;

    item.append(keySpan, codeSpan);
    historyStrip.appendChild(item);
  });
}

function handleKeyDown(event) {
  if (SCROLL_KEYS.has(event.key)) {
    event.preventDefault();
  }

  const displayKey = formatKeyLabel(event.key);
  const displayCode = event.code || "Unknown";

  keycap.classList.add("is-pressed");
  keycapLabel.textContent = displayKey;
  keycapState.textContent = event.repeat ? "Holding" : "Pressed";

  metaKey.textContent = event.key === " " ? '" " (Space)' : displayKey;
  metaCode.textContent = displayCode;
  metaLocation.textContent = LOCATION_NAMES[event.location] ?? String(event.location);
  metaRepeat.textContent = String(event.repeat);

  updateModifiers(event);

  if (!event.repeat) {
    keyHistory.unshift({ key: displayKey, code: displayCode });
    if (keyHistory.length > MAX_HISTORY) {
      keyHistory.pop();
    }
    renderHistory();
  }
}

function handleKeyUp(event) {
  keycap.classList.remove("is-pressed");
  keycapState.textContent = "Released";
  updateModifiers(event);
}

function handleBlur() {
  keycap.classList.remove("is-pressed");
  keycapState.textContent = "Idle";
  clearModifiers();
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", handleBlur);

clearBtn.addEventListener("click", () => {
  keyHistory.length = 0;
  renderHistory();
  clearBtn.blur();
});
