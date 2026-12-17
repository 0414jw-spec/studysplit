function allocateTime(subjects, budget) {
  const ranked = subjects.map((subject, index) => ({
    ...subject, index, weight: subject.preparation / (subject.days + 1)
  })).sort((a, b) => b.weight - a.weight || a.index - b.index);

  const totalWeight = ranked.reduce((sum, subject) => sum + subject.weight, 0);
  for (const subject of ranked) {
    const share = budget * subject.weight / totalWeight;
    subject.minutes = Math.floor(share);
    subject.remainder = share - subject.minutes;
  }

  const leftover = budget - ranked.reduce((sum, subject) => sum + subject.minutes, 0);
  const remainderOrder = [...ranked].sort((a, b) => b.remainder - a.remainder || b.weight - a.weight || a.index - b.index);
  for (const subject of remainderOrder.slice(0, leftover)) {
    subject.minutes += 1;
  }
  return ranked;
}

if (typeof module !== "undefined") module.exports = { allocateTime };

if (typeof document !== "undefined") {
  const form = document.querySelector("#planner-form");
  const subjects = document.querySelector("#subjects");
  const template = document.querySelector("#subject-template");
  const status = document.querySelector("#status");
  const results = document.querySelector("#results");
  const add = document.querySelector("#add");

  function markChanged() {
    if (!results.childElementCount) return;
    results.replaceChildren();
    status.textContent = "Inputs changed. Generate a new plan to see updated times.";
  }

  function updateRows() {
    const rows = [...subjects.children];
    for (const [index, row] of rows.entries()) {
      row.querySelector("legend").textContent = 'Subject ' + (index + 1);
      row.querySelector(".remove").disabled = rows.length === 1;
    }
    add.disabled = rows.length >= 20;
  }

  function addSubject(focus = false) {
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector(".remove").addEventListener("click", () => {
      row.remove();
      updateRows();
      markChanged();
      add.focus();
    });
    subjects.append(row);
    updateRows();
    markChanged();
    if (focus) row.querySelector("input").focus();
  }

  add.addEventListener("click", () => addSubject(true));
  form.addEventListener("input", (event) => {
    if (event.target.name === "subject") event.target.setCustomValidity("");
    markChanged();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const inputs = [...subjects.querySelectorAll('[name="subject"]')];
    const blank = inputs.find(input => !input.value.trim());
    if (blank) {
      blank.setCustomValidity("Enter a subject name.");
      blank.reportValidity();
      return;
    }

    const budget = Number(document.querySelector("#minutes").value);
    const entries = [...subjects.children].map(row => ({
      name: row.querySelector('[name="subject"]').value.trim(),
      days: Number(row.querySelector('[name="days"]').value),
      preparation: Number(row.querySelector('[name="preparation"]').value)
    }));
    results.replaceChildren();
    for (const subject of allocateTime(entries, budget)) {
      const item = document.createElement("li");
      const time = document.createElement("strong");
      time.textContent = subject.minutes + ' min';
      item.append(subject.name + ' — ', time);
      results.append(item);
    }
    status.textContent = budget + ' total minutes. Subjects are listed in priority order.';
    document.querySelector("#plan-title").focus();
  });
  addSubject();
}
