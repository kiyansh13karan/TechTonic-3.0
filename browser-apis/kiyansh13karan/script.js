const form = document.getElementById("tts-form");
const textInput = document.getElementById("speech-text");
const voiceSelect = document.getElementById("voice-select");
const rateRange = document.getElementById("rate-range");
const pitchRange = document.getElementById("pitch-range");
const rateValue = document.getElementById("rate-value");
const pitchValue = document.getElementById("pitch-value");
const charCount = document.getElementById("char-count");
const statusBadge = document.getElementById("status-badge");
const feedback = document.getElementById("feedback");
const speakBtn = document.getElementById("speak-btn");
const pauseBtn = document.getElementById("pause-btn");
const stopBtn = document.getElementById("stop-btn");

const synth = window.speechSynthesis;
let voices = [];
let activeSpeechId = 0;

function updateCharCount() {
  charCount.textContent = `${textInput.value.length} chars`;
}

function setStatus(label, stateClass = "") {
  statusBadge.textContent = label;
  statusBadge.className = "status-badge";
  if (stateClass) {
    statusBadge.classList.add(stateClass);
  }
}

function showError(message) {
  feedback.textContent = message;
  feedback.hidden = false;
}

function clearError() {
  feedback.textContent = "";
  feedback.hidden = true;
}

function setControlsState(speaking, paused = false) {
  pauseBtn.disabled = !speaking;
  stopBtn.disabled = !speaking;
  pauseBtn.textContent = paused ? "Resume" : "Pause";
}

function populateVoices() {
  if (!synth) return;

  voices = synth.getVoices();
  voiceSelect.replaceChildren();

  if (voices.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Default system voice";
    voiceSelect.appendChild(option);
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " — Default" : ""}`;
    if (voice.default) {
      option.selected = true;
    }
    voiceSelect.appendChild(option);
  });
}

function speakText() {
  if (!synth || typeof SpeechSynthesisUtterance === "undefined") {
    showError("Web Speech API is not supported in this browser.");
    return;
  }

  const content = textInput.value.trim();
  if (!content) {
    showError("Please enter some text before pressing Speak.");
    textInput.focus();
    return;
  }

  clearError();
  synth.cancel();

  const speechId = ++activeSpeechId;
  const utterance = new SpeechSynthesisUtterance(content);
  const selectedIndex = Number(voiceSelect.value);

  if (Number.isInteger(selectedIndex) && voices[selectedIndex]) {
    utterance.voice = voices[selectedIndex];
  }

  utterance.rate = Number(rateRange.value);
  utterance.pitch = Number(pitchRange.value);

  utterance.onstart = () => {
    if (speechId !== activeSpeechId) return;
    setStatus("Speaking", "is-speaking");
    setControlsState(true, false);
  };

  utterance.onpause = () => {
    if (speechId !== activeSpeechId) return;
    setStatus("Paused", "is-paused");
    setControlsState(true, true);
  };

  utterance.onresume = () => {
    if (speechId !== activeSpeechId) return;
    setStatus("Speaking", "is-speaking");
    setControlsState(true, false);
  };

  utterance.onend = () => {
    if (speechId !== activeSpeechId) return;
    setStatus("Ready");
    setControlsState(false, false);
  };

  utterance.onerror = (event) => {
    if (speechId !== activeSpeechId) return;
    if (event.error === "interrupted" || event.error === "canceled") return;
    setStatus("Ready");
    setControlsState(false, false);
    showError(`Speech synthesis failed: ${event.error}`);
  };

  synth.speak(utterance);
}

rateRange.addEventListener("input", () => {
  rateValue.textContent = `${Number(rateRange.value).toFixed(1)}x`;
});

pitchRange.addEventListener("input", () => {
  pitchValue.textContent = Number(pitchRange.value).toFixed(1);
});

textInput.addEventListener("input", () => {
  updateCharCount();
  if (textInput.value.trim()) {
    clearError();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  speakText();
});

pauseBtn.addEventListener("click", () => {
  if (!synth || !synth.speaking) return;
  if (synth.paused) {
    synth.resume();
  } else {
    synth.pause();
  }
});

stopBtn.addEventListener("click", () => {
  if (!synth) return;
  activeSpeechId += 1;
  synth.cancel();
  setStatus("Stopped");
  setControlsState(false, false);
});

if (!synth) {
  speakBtn.disabled = true;
  setStatus("Unsupported");
  showError("Your browser does not support window.speechSynthesis.");
} else {
  populateVoices();
  synth.onvoiceschanged = populateVoices;
}

updateCharCount();
