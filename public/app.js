const form = document.getElementById("entry-form");
const nameInput = document.getElementById("name");
const textInput = document.getElementById("text");
const submitBtn = document.getElementById("submit-btn");
const formError = document.getElementById("form-error");
const list = document.getElementById("entries-list");
const emptyState = document.getElementById("empty-state");
const count = document.getElementById("count");
const healthBadge = document.getElementById("health-badge");

function timeAgo(iso) {
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

function render(messages) {
  count.textContent = String(messages.length);
  emptyState.style.display = messages.length ? "none" : "block";
  list.innerHTML = "";
  for (const m of messages) {
    const li = document.createElement("li");
    li.className = "entry";
    const head = document.createElement("div");
    head.className = "entry-head";
    const name = document.createElement("span");
    name.className = "entry-name";
    name.textContent = m.name;
    const time = document.createElement("span");
    time.className = "entry-time";
    time.textContent = timeAgo(m.createdAt);
    head.append(name, time);
    const text = document.createElement("p");
    text.className = "entry-text";
    text.textContent = m.text;
    li.append(head, text);
    list.append(li);
  }
}

async function loadMessages() {
  const res = await fetch("/api/messages");
  const data = await res.json();
  render(data.messages ?? []);
}

async function checkHealth() {
  try {
    const res = await fetch("/api/health");
    if (!res.ok) throw new Error("bad status");
    healthBadge.textContent = "api online";
    healthBadge.classList.add("ok");
  } catch {
    healthBadge.textContent = "api offline";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";
  submitBtn.disabled = true;
  try {
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nameInput.value, text: textInput.value }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Something went wrong.");
    }
    textInput.value = "";
    await loadMessages();
  } catch (err) {
    formError.textContent = err.message;
  } finally {
    submitBtn.disabled = false;
  }
});

checkHealth();
loadMessages();
