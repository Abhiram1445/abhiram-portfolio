let knowledgeBase = [];

fetch("knowledge.json")
  .then((res) => res.json())
  .then((data) => {
    knowledgeBase = data;
  })
  .catch(() => {
    knowledgeBase = [];
  });

const chatToggle = document.getElementById("chat-toggle");
const chatWidget = document.getElementById("chat-widget");
const chatClose = document.getElementById("chat-close");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

chatToggle.addEventListener("click", () => {
  chatWidget.classList.toggle("hidden");
  if (!chatWidget.classList.contains("hidden")) {
    chatInput.focus();
  }
});

chatClose.addEventListener("click", () => {
  chatWidget.classList.add("hidden");
});

function appendMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `msg ${sender}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function retrieveBestAnswer(query) {
  if (!knowledgeBase.length) {
    return "My knowledge base is still loading. Try again in a moment.";
  }

  const cleanQuery = query.toLowerCase().replace(/[^a-z0-9\s]/g, "");
  const tokens = cleanQuery.split(/\s+/).filter((t) => t.length > 1);

  let bestScore = 0;
  let bestEntry = null;

  for (const entry of knowledgeBase) {
    let score = 0;
    const textBlob = `${entry.title} ${entry.content}`.toLowerCase();

    for (const kw of entry.keywords || []) {
      if (cleanQuery.includes(kw.toLowerCase())) {
        score += 4;
      }
    }

    for (const token of tokens) {
      if (textBlob.includes(token)) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 2) {
    return `${bestEntry.title}: ${bestEntry.content}`;
  }

  return "I can answer questions about Abhiram's projects (KSDMA, TravelBooker, SenseWalk, Cataract/Heart apps), technical skills, internships, or certifications. Try asking about one of those!";
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const query = chatInput.value.trim();
  if (!query) return;

  appendMessage(query, "user");
  chatInput.value = "";

  setTimeout(() => {
    const reply = retrieveBestAnswer(query);
    appendMessage(reply, "bot");
  }, 220);
});