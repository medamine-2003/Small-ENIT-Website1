const API_URL = "http://localhost:3000/api";

function renderNews(news) {
  const container = document.getElementById("news-grid");
  container.innerHTML = news
    .map(
      (n, i) => `
    <article class="card animate-in" style="animation-delay: ${i * 0.1}s; opacity: 0;">
      <div class="card-img-wrapper">
        <img src="${n.img}" class="card-img" alt="${n.titre}">
      </div>
      <div class="p-5">
        <span class="badge">${n.cat}</span>
        <h3 class="font-bold text-[#003399] text-lg mt-3 mb-2">${n.titre}</h3>
        <p class="text-gray-600 text-sm leading-relaxed">${n.resume}</p>
      </div>
    </article>
  `,
    )
    .join("");
}

function renderEvents(events) {
  const container = document.getElementById("events-grid");
  container.innerHTML = events
    .map(
      (e, i) => `
    <article class="event-card animate-in" style="animation-delay: ${i * 0.1}s; opacity: 0;">
      <span class="event-date">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        ${e.date}
      </span>
      <h3 class="font-bold text-[#003399] text-xl mt-4 mb-3">${e.titre}</h3>
      ${e.img ? `<img src="${e.img}" class="w-full h-40 object-cover rounded-xl mt-2" alt="${e.titre}">` : ''}
    </article>
  `,
    )
    .join("");
}

async function main() {
  try {
    const [newsRes, eventsRes] = await Promise.all([
      fetch(`${API_URL}/news`),
      fetch(`${API_URL}/evenements`)
    ]);

    const news = await newsRes.json();
    const events = await eventsRes.json();

    renderNews(news);
    renderEvents(events);
    setupForms();
  } catch (err) {
    console.error("Erreur:", err);
  }
}

function setupForms() {
  const newsForm = document.getElementById("news-form");
  const newsMsg = document.getElementById("news-form-msg");
  const eventForm = document.getElementById("event-form");
  const eventMsg = document.getElementById("event-form-msg");

  newsForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      cat: document.getElementById("news-cat").value,
      titre: document.getElementById("news-titre").value,
      resume: document.getElementById("news-resume").value,
      img: document.getElementById("news-img").value,
    };

    try {
      const res = await fetch(`${API_URL}/news`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();

      const updated = await fetch(`${API_URL}/news`).then(r => r.json());
      renderNews(updated);
      newsForm.reset();
      newsMsg.className = "text-sm success-msg";
      newsMsg.textContent = "Actualité publiée avec succès";
      setTimeout(() => newsMsg.textContent = "", 3000);
    } catch {
      newsMsg.className = "text-sm text-red-500";
      newsMsg.textContent = "Erreur lors de la publication";
    }
  });

  eventForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      titre: document.getElementById("event-titre").value,
      date: document.getElementById("event-date").value,
      img: document.getElementById("event-img").value,
    };

    try {
      const res = await fetch(`${API_URL}/evenements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();

      const updated = await fetch(`${API_URL}/evenements`).then(r => r.json());
      renderEvents(updated);
      eventForm.reset();
      eventMsg.className = "text-sm success-msg";
      eventMsg.textContent = "Événement ajouté avec succès";
      setTimeout(() => eventMsg.textContent = "", 3000);
    } catch {
      eventMsg.className = "text-sm text-red-500";
      eventMsg.textContent = "Erreur lors de l'ajout";
    }
  });
}

document.addEventListener("DOMContentLoaded", main);
