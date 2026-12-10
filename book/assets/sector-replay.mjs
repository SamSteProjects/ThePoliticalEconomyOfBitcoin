const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const svgNamespace = "http://www.w3.org/2000/svg";

function element(tag, text = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function svgNode(tag, attributes, text = "") {
  const node = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.textContent = text;
  return node;
}

function select(label, choices, initial) {
  const field = element("label", label);
  const input = element("select");
  for (const [value, caption] of Object.entries(choices)) {
    const option = element("option", caption);
    option.value = value;
    input.append(option);
  }
  input.value = initial;
  field.append(input);
  return [field, input];
}

function display(lab, model) {
  const scenarios = Object.fromEntries(Object.keys(model.series).map(key => [key, key.replaceAll("_", " ")]));
  const [firstField, first] = select("First scenario", scenarios, "control");
  const [secondField, second] = select("Second scenario", scenarios, "stress");
  const [metricField, metric] = select("Measurement", model.metrics, "facility_mwh");
  const dayField = element("label", "Simulation day");
  const day = Object.assign(element("input"), { type: "range", min: 1, max: 180, value: 180 });
  dayField.append(day);
  const inputs = element("fieldset");
  inputs.append(element("legend", "Compare two 180-day scenarios"), firstField, secondField, metricField, dayField);

  const chart = svgNode("svg", { viewBox: "0 0 720 270", role: "img" });
  const result = element("output");
  result.setAttribute("aria-live", "polite");
  const details = element("details");
  const assumptions = element("pre");
  details.append(element("summary", "Scenario parameters"), assumptions);
  const render = () => {
    const title = model.metrics[metric.value];
    const selected = [first.value, second.value];
    const lines = selected.map(key => model.series[key][metric.value]);
    const high = Math.max(...lines.flat(), 1);
    const x = index => 120 + index * 3.2;
    const y = value => 222 - value * 190 / high;
    chart.setAttribute("aria-label", title + " for " + selected.map(key => scenarios[key]).join(" and "));
    chart.replaceChildren();
    for (const share of [0, 0.25, 0.5, 0.75, 1]) {
      const level = high * share;
      chart.append(svgNode("line", { x1: x(0), x2: x(179), y1: y(level), y2: y(level), stroke: "currentColor", opacity: 0.24 }),
        svgNode("text", { x: 112, y: y(level) + 5, "text-anchor": "end", fill: "currentColor", "font-size": 13 }, number.format(level)));
    }
    for (const index of [0, 44, 89, 134, 179]) {
      chart.append(svgNode("text", { x: x(index), y: 250, "text-anchor": "middle", fill: "currentColor", "font-size": 13 }, String(index + 1)));
    }
    const position = Number(day.value) - 1;
    chart.append(svgNode("line", { x1: x(position), x2: x(position), y1: 30, y2: 222, stroke: "currentColor", opacity: 0.6 }));
    for (const [index, values] of lines.entries()) {
      const style = index === 0 ? { stroke: "#287caa" } : { stroke: "#cd7230", "stroke-dasharray": "8 4" };
      chart.append(svgNode("polyline", { points: values.map((value, i) => x(i) + "," + y(value)).join(" "), fill: "none", "stroke-width": 3, ...style }));
      chart.append(svgNode("circle", { cx: x(position), cy: y(values[position]), r: 4, fill: style.stroke }));
    }
    result.textContent = ["Day " + day.value + " · " + title,
      "Solid — " + scenarios[first.value] + " · " + number.format(lines[0][position]),
      "Dashed — " + scenarios[second.value] + " · " + number.format(lines[1][position])].join("\n");
    assumptions.textContent = JSON.stringify(Object.fromEntries(selected.map(key => [key, model.assumptions[key]])), null, 2);
  };
  lab.replaceChildren(inputs, chart, result, details);
  inputs.addEventListener("input", render);
  render();
}

const lab = document.querySelector("[data-sector-replay]");
if (lab) {
  try {
    const response = await fetch(new URL("sector-trajectories.json", import.meta.url));
    if (!response.ok) throw new Error("Scenario data unavailable");
    display(lab, await response.json());
  } catch {
    lab.textContent = "The interactive trajectories require an HTTP preview. The scenario results are available in the table above.";
  }
}
