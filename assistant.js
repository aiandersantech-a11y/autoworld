(() => {
  const config = window.AUTO_ANSWER_ASSISTANT || {};
  const root = document.createElement("div");
  root.className = "assistant-widget";
  root.innerHTML = `
    <button class="assistant-launcher" type="button" aria-expanded="false" aria-controls="assistant-panel">
      <span class="assistant-launcher-icon" aria-hidden="true">✦</span>
      <span>Ask AI</span>
    </button>
    <section class="assistant-panel" id="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title" hidden>
      <header class="assistant-header">
        <div>
          <p class="assistant-kicker">EMMANUEL AUTO ELECTRICAL</p>
          <h2 id="assistant-title">Answer assistant</h2>
        </div>
        <button class="assistant-close" type="button" aria-label="Close assistant">×</button>
      </header>
      <p class="assistant-intro">Ask about listed services, common symptoms, or what details to include in an enquiry. AI answers can be mistaken and are not a vehicle diagnosis.</p>
      <div class="assistant-messages" aria-live="polite">
        <p class="assistant-message assistant-message-answer">Hi! What would you like to know about the services on this website?</p>
      </div>
      <form class="assistant-form">
        <label class="assistant-label" for="assistant-question">Your question</label>
        <textarea id="assistant-question" name="question" maxlength="1500" rows="3" required placeholder="For example: What should I include in a service enquiry?"></textarea>
        <div class="assistant-form-row">
          <span class="assistant-status" role="status" aria-live="polite"></span>
          <button class="button button-primary assistant-submit" type="submit">Ask <span aria-hidden="true">↗</span></button>
        </div>
      </form>
      <footer class="assistant-footnote">
        <span>Questions go to Google Gemini. Don't enter personal details, key codes, or passwords.</span>
        <a href="faq.html">Browse FAQs</a>
      </footer>
    </section>
  `;
  document.body.appendChild(root);

  const launcher = root.querySelector(".assistant-launcher");
  const panel = root.querySelector(".assistant-panel");
  const closeButton = root.querySelector(".assistant-close");
  const form = root.querySelector(".assistant-form");
  const input = root.querySelector("#assistant-question");
  const submitButton = root.querySelector(".assistant-submit");
  const status = root.querySelector(".assistant-status");
  const messages = root.querySelector(".assistant-messages");

  const setOpen = (open) => {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else launcher.focus();
  };

  const addMessage = (text, kind) => {
    const message = document.createElement("p");
    message.className = `assistant-message assistant-message-${kind}`;
    message.textContent = text;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
  };

  launcher.addEventListener("click", () => setOpen(panel.hidden));
  closeButton.addEventListener("click", () => setOpen(false));
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) {
      status.textContent = "Type a question first.";
      input.focus();
      return;
    }

    if (!config.endpoint) {
      status.textContent = "The AI service isn't connected yet. Please use the email link on the Contact page.";
      return;
    }

    addMessage(question, "user");
    input.value = "";
    submitButton.disabled = true;
    status.textContent = "Getting an answer…";

    try {
      const response = await fetch(config.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question })
      });

      if (response.status === 429) {
        status.textContent = "The assistant is busy. Please wait a minute and try again.";
        return;
      }
      if (!response.ok) {
        status.textContent = "The assistant couldn't answer just now. Please try again or email Emmanuel.";
        return;
      }

      const result = await response.json();
      if (typeof result.answer !== "string" || !result.answer.trim()) {
        status.textContent = "No answer came back. Please try again or email Emmanuel.";
        return;
      }
      addMessage(result.answer, "answer");
      status.textContent = "";
    } catch {
      status.textContent = "Couldn't reach the assistant. Please try again or email Emmanuel.";
    } finally {
      submitButton.disabled = false;
    }
  });
})();
