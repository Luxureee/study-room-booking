const form = document.getElementById("booking-form");
const feedback = document.getElementById("feedback");
const MAX_MINUTES = 180;

// Set the date picker so past dates cannot be chosen.
const today = new Date();
const pad = (n) => String(n).padStart(2, "0");
document.getElementById("date").min =
  `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

function toMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function showError(messages) {
  feedback.innerHTML =
    '<div class="message error"><h3>Please fix the following</h3><ul>' +
    messages.map((m) => `<li>${m}</li>`).join("") +
    "</ul></div>";
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // keep the page from reloading

  // Clear previous error styling and messages.
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
  feedback.innerHTML = "";

  // Read the values.
  const room = form.room.value;
  const name = form.name.value.trim();
  const date = form.date.value;
  const start = form.start.value;
  const end = form.end.value;
  const people = Number(form.people.value);
  const purpose = form.purpose.value;

  const errors = [];

  // Required fields.
  [["room", "a room"], ["name", "your full name"], ["date", "a date"],
   ["start", "a start time"], ["end", "an end time"]].forEach(([id, label]) => {
    if (!form[id].value.trim()) {
      errors.push(`Please enter ${label}.`);
      form[id].classList.add("invalid");
    }
  });

  if (errors.length) {
    showError(errors);
    form.querySelector(".invalid").focus();
    return;
  }

  // Project-specific rule: end after start, and at most 3 hours.
  const length = toMinutes(end) - toMinutes(start);
  if (length <= 0) {
    errors.push("The end time must be after the start time. Try a later end time.");
    form.end.classList.add("invalid");
  } else if (length > MAX_MINUTES) {
    errors.push("Rooms can only be booked for up to 3 hours. Shorten your reservation.");
    form.end.classList.add("invalid");
  }

  // Room capacity.
  const capacity = Number(room.match(/up to (\d+)/)[1]);
  if (people < 1 || people > capacity) {
    errors.push(`${room.split(" (")[0]} fits ${capacity} people at most. Pick a bigger room or lower the number.`);
    form.people.classList.add("invalid");
  }

  if (errors.length) {
    showError(errors); // values stay in the form
    form.querySelector(".invalid").focus();
    return;
  }

  const prettyDate = new Date(date + "T00:00").toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  feedback.innerHTML =
    '<div class="message success"><h3>Reservation confirmed</h3>' +
    `<p>Thank you, <strong>${escapeHtml(name)}</strong>. ` +
    `<strong>${escapeHtml(room.split(" (")[0])}</strong> is reserved on ${prettyDate} ` +
    `from ${start} to ${end} for ${people} ${people === 1 ? "person" : "people"} ` +
    `(${escapeHtml(purpose)}).</p></div>`;
});

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
