const yearNodes = document.querySelectorAll("[data-year]");
for (const node of yearNodes) {
  node.textContent = String(new Date().getFullYear());
}

const revealNodes = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealNodes.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.15 }
  );

  for (const node of revealNodes) {
    observer.observe(node);
  }
} else {
  for (const node of revealNodes) {
    node.classList.add("in");
  }
}

const leadForm = document.getElementById("lead-form");
const statusNode = document.getElementById("form-status");

function setStatus(message, type = "info") {
  if (!statusNode) return;
  statusNode.textContent = message;
  statusNode.style.color = type === "error" ? "#ff9aa4" : "#7dd3a8";
}

if (leadForm) {
  leadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("Skickar...");

    const formData = new FormData(leadForm);
    const payload = Object.fromEntries(formData.entries());
    const requiredFields = ["namn", "foretag", "epost", "tjanst", "meddelande"];

    for (const field of requiredFields) {
      if (!payload[field] || String(payload[field]).trim() === "") {
        setStatus("Fyll i alla obligatoriska fält.", "error");
        return;
      }
    }

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.fel || "Något gick fel. Försök igen.");
      }

      setStatus("Tack. Vi återkommer inom 24 timmar.");
      leadForm.reset();
    } catch (error) {
      setStatus(error.message || "Något gick fel. Försök igen.", "error");
    }
  });
}
