const target = document.querySelector("[data-opening-replay]");
const digits = new Intl.NumberFormat("en-US", {maximumFractionDigits: 2});
const metrics = {
  work_eh: "Delivered work (EH/s)",
  price_usd: "Bitcoin mark (USD)",
  difficulty: "Difficulty (trillion)",
  epoch_remaining: "Expected blocks remaining in epoch",
};

function tag(name, text = "") {
  const e = document.createElement(name);
  e.textContent = text;
  return e;
}

function svg(name, attrs, label = "") {
  const e = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, val] of Object.entries(attrs)) e.setAttribute(key, val);
  e.textContent = label;
  return e;
}

function chooser(caption, choices) {
  const label = tag("label", caption);
  const select = tag("select");
  for (const [key, text] of Object.entries(choices)) {
    const option = tag("option", text);
    option.value = key;
    select.append(option);
  }
  label.append(select);
  return [label, select];
}

function setup(data) {
  const [openingLabel, opening] = chooser("Opening state", data.openings);
  const [caseLabel, scenario] = chooser("Comparison", data.interventions);
  const [metricLabel, metric] = chooser("Measurement", metrics);
  const dayLabel = tag("label", "Simulation day");
  const day = Object.assign(tag("input"), {type: "range", min: 1, max: 180, value: 180});
  dayLabel.append(day);
  const controls = tag("fieldset");
  controls.append(tag("legend", "Archived paths"), openingLabel, caseLabel, metricLabel, dayLabel);
  const chart = svg("svg", {viewBox: "0 0 720 250", role: "img"});
  const output = tag("output");
  output.setAttribute("aria-live", "polite");
  const render = () => {
    const key = opening.value + ":" + scenario.value;
    const rows = data.trajectories[key];
    const scale = metric.value === "difficulty" ? 1e12 : 1;
    const values = rows.map(row => row[metric.value] / scale);
    const max = Math.max(...values, 1);
    const x = i => 104 + i*3.2;
    const y = val => 213-175*val/max;
    chart.setAttribute("aria-label", metrics[metric.value] + " for " + data.openings[opening.value]);
    chart.replaceChildren();
    for (const ratio of [0,.25,.5,.75,1]) {
      chart.append(svg("line", {x1:x(0),x2:x(179),y1:y(max*ratio),y2:y(max*ratio),
        stroke:"currentColor",opacity:.22}));
      chart.append(svg("text",{x:98,y:y(max*ratio)+4,"text-anchor":"end","font-size":12,fill:"currentColor"},
        digits.format(max*ratio)));
    }
    chart.append(svg("polyline",{points:values.map((v,i) => x(i)+","+y(v)).join(" "),fill:"none",
      stroke:"#287caa","stroke-width":3}));
    const position = Number(day.value)-1;
    chart.append(svg("circle",{cx:x(position),cy:y(values[position]),r:5,fill:"#bd693e"}));
    const first = rows.find(row => row.day >= 15 && row.retargets);
    output.textContent = [
      "Day " + day.value + " · " + metrics[metric.value] + " · " + digits.format(values[position]),
      first ? "First retarget from day 15 · day " + first.day : "First retarget from day 15 · beyond horizon",
    ].join("\n");
  };
  controls.addEventListener("input", render);
  target.replaceChildren(controls, chart, output);
  render();
}

if (target) {
  try {
    const response = await fetch(new URL("opening-replay.json",import.meta.url));
    if (!response.ok) throw new Error("Data unavailable");
    setup(await response.json());
  } catch {
    target.textContent = "Open the HTTP preview to use the interactive plots. Representative results appear above.";
  }
}
