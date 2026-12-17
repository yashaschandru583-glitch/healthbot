const chatMessagesEl = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");
const activeTopicText = document.getElementById("activeTopicText");
const historyListEl = document.getElementById("historyList");
const newChatBtn = document.getElementById("newChatBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");

let currentTheme = localStorage.getItem("healthbot_theme") || "dark";
function applyTheme(mode) {
  currentTheme = mode;
  document.documentElement.classList.toggle("light-theme", mode === "light");
  if (themeToggleBtn) {
    themeToggleBtn.textContent = mode === "dark" ? "Light Mode" : "Dark Mode";
  }
  localStorage.setItem("healthbot_theme", mode);
}
applyTheme(currentTheme);
if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });
}

let activeCategory = "All";
let currentHistory = [];
let isSending = false;
let savedChats = JSON.parse(localStorage.getItem("healthbot_flask_history") || "[]");

const DAILY_TIPS = [
  { title: "Start Your Morning with Water", body: "Drinking a glass of water after waking helps restore overnight hydration and supports focus." },
  { title: "Take a 10-Minute Post-Meal Walk", body: "Light walking after lunch or dinner aids digestion and breaks up prolonged sitting." },
  { title: "Dim Screens 45 Minutes Before Bed", body: "Reducing bright screen exposure at night supports natural melatonin release for deeper sleep." }
];
let tipIndex = 0;

const SYMPTOMS = {
  headache: "Tension Headache: Often linked to dehydration, screen strain, or stress. Try drinking water, resting in dim light, and relaxing your neck. Seek medical care for sudden severe headaches or headaches with fever/stiff neck.",
  fatigue: "General Fatigue: Common everyday causes include irregular sleep, low hydration, or stress. Prioritize consistent sleep and balanced meals. Consult a doctor if fatigue persists beyond two weeks.",
  soreThroat: "Mild Sore Throat: Often caused by dry air or common seasonal irritation. Sip warm liquids and gargle salt water. Seek urgent care if you have trouble breathing or swallowing."
};

function renderTip() {
  document.getElementById("tipTitle").textContent = DAILY_TIPS[tipIndex].title;
  document.getElementById("tipBody").textContent = DAILY_TIPS[tipIndex].body;
}

function renderSymptom(key) {
  document.getElementById("symptomDetail").textContent = SYMPTOMS[key];
}

function renderHistory() {
  historyListEl.innerHTML = "";
  if (savedChats.length === 0) {
    historyListEl.innerHTML = "<li class='muted-text'>No saved conversations yet.</li>";
    return;
  }
  savedChats.forEach((chat) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.textContent = `${chat.category}: ${chat.title}`;
    li.addEventListener("click", () => {
      currentHistory = [...chat.messages];
      activeCategory = chat.category;
      activeTopicText.textContent = `Active Topic: ${activeCategory}`;
      chatMessagesEl.innerHTML = "";
      currentHistory.forEach((m) => appendMessage(m.role, m.text));
    });
    historyListEl.appendChild(li);
  });
}

function appendMessage(role, text) {
  const welcome = chatMessagesEl.querySelector(".welcome-box");
  if (welcome) welcome.remove();

  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;
  chatMessagesEl.appendChild(div);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  return div;
}

async function sendPrompt(messageText) {
  const trimmed = messageText.trim();
  if (!trimmed || isSending) return;

  isSending = true;
  sendBtn.disabled = true;
  chatInput.disabled = true;
  sendBtn.textContent = "Thinking...";

  appendMessage("user", trimmed);
  currentHistory.push({ role: "user", text: trimmed });
  chatInput.value = "";

  const thinkingDiv = appendMessage("assistant", "HealthBot is thinking...");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        message: trimmed,
        category: activeCategory,
        history: currentHistory.slice(-5, -1).map((m) => ({
          role: m.role,
          text: m.text.slice(0, 300)
        }))
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      thinkingDiv.textContent = `Error: ${errData.error || "Unable to get response."}`;
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullReply = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";

      for (const rawEvent of events) {
        const line = rawEvent.split("\n").find((l) => l.startsWith("data: "));
        if (!line) continue;
        const payload = JSON.parse(line.slice(6));
        if (payload.type === "delta" && payload.text) {
          fullReply += payload.text;
          thinkingDiv.textContent = fullReply;
          chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
        } else if (payload.type === "error") {
          thinkingDiv.textContent = `Error: ${payload.error || "Request failed."}`;
          return;
        }
      }
    }

    if (fullReply.trim()) {
      currentHistory.push({ role: "assistant", text: fullReply });
      const title = trimmed.length > 32 ? trimmed.slice(0, 32) + "..." : trimmed;
      savedChats = [{ title, category: activeCategory, messages: [...currentHistory] }, ...savedChats.slice(0, 9)];
      localStorage.setItem("healthbot_flask_history", JSON.stringify(savedChats));
      renderHistory();
    } else {
      thinkingDiv.textContent = "Error: Empty response received.";
    }
  } catch (err) {
    thinkingDiv.textContent =
      err.name === "AbortError"
        ? "Request timed out. Please try again."
        : "Network error: Make sure the Flask server is running.";
  } finally {
    clearTimeout(timeoutId);
    isSending = false;
    sendBtn.disabled = false;
    chatInput.disabled = false;
    sendBtn.textContent = "Send";
    chatInput.focus();
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendPrompt(chatInput.value);
});

document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    activeTopicText.textContent = `Active Topic: ${activeCategory === "All" ? "General Health & Wellness" : activeCategory}`;
  });
});

document.querySelectorAll(".starter-btn").forEach((btn) => {
  btn.addEventListener("click", () => sendPrompt(btn.textContent));
});

document.querySelectorAll(".ask-topic-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    activeTopicText.textContent = `Active Topic: ${activeCategory}`;
    document.getElementById("assistant").scrollIntoView({ behavior: "smooth" });
    sendPrompt(btn.dataset.prompt);
  });
});

document.querySelectorAll(".sym-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".sym-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSymptom(btn.dataset.symptom);
  });
});

document.getElementById("nextTipBtn").addEventListener("click", () => {
  tipIndex = (tipIndex + 1) % DAILY_TIPS.length;
  renderTip();
});

newChatBtn.addEventListener("click", () => {
  if (isSending) return;
  currentHistory = [];
  chatMessagesEl.innerHTML = "<div class='welcome-box'><h2>New HealthBot AI Conversation</h2><p>Type any nutrition, fitness, sleep, or wellness question below.</p></div>";
});

clearHistoryBtn.addEventListener("click", () => {
  savedChats = [];
  localStorage.removeItem("healthbot_flask_history");
  renderHistory();
});

document.getElementById("emergencyModalBtn").addEventListener("click", () => {
  document.getElementById("emergencyModal").classList.remove("hidden");
});
document.getElementById("closeModalBtn").addEventListener("click", () => {
  document.getElementById("emergencyModal").classList.add("hidden");
});

renderTip();
renderSymptom("headache");
renderHistory();
