const modes = {
  cohort: {
    title: "队列研究 · 填写各组的结局人数",
    labels: ["暴露组", "非暴露组", "发生结局", "未发生结局"],
    values: [40, 160, 20, 180],
    metrics([a,b,c,d]) {
      const exposed = divide(a, a+b);
      const unexposed = divide(c, c+d);
      const valid = exposed !== null && unexposed !== null;
      return [
        ["暴露组风险", percent(exposed)], ["非暴露组风险", percent(unexposed)],
        ["相对危险度 RR", valid ? decimal(divide(exposed, unexposed)) : "无法计算"],
        ["归因危险度 AR", valid ? (100*(exposed-unexposed)).toFixed(1) + " 个百分点" : "无法计算"],
      ];
    },
  },
  caseControl: {
    title: "非匹配病例对照 · 填写两组暴露人数",
    labels: ["暴露", "未暴露", "病例组", "对照组"],
    values: [40, 20, 60, 80],
    metrics([a,b,c,d]) {
      return [
        ["病例组暴露比例", percent(divide(a, a+c))],
        ["对照组暴露比例", percent(divide(b, b+d))],
        ["优势比 OR", decimal(divide(a*d, b*c))],
      ];
    },
  },
  diagnostic: {
    title: "诊断试验 · 按金标准与试验结果填表",
    labels: ["试验阳性", "试验阴性", "金标准有病", "金标准无病"],
    values: [90, 30, 10, 170],
    metrics([a,b,c,d]) {
      const sensitivity = divide(a, a+c);
      const specificity = divide(d, b+d);
      return [
        ["灵敏度", percent(sensitivity)], ["特异度", percent(specificity)],
        ["阳性预测值", percent(divide(a, a+b))], ["阴性预测值", percent(divide(d, c+d))],
        ["约登指数", sensitivity === null || specificity === null ? "无法计算" : decimal(sensitivity + specificity - 1)],
      ];
    },
  },
};

function divide(numerator, denominator) {
  return denominator === 0 ? null : numerator / denominator;
}

function percent(value) {
  return value === null ? "分母为 0" : (100 * value).toFixed(1) + "%";
}

function decimal(value) {
  return value === null ? "分母为 0" : value.toFixed(2);
}

const form = document.querySelector("#table-form");
const design = form.elements.design;
const cells = ["a", "b", "c", "d"].map(name => form.elements[name]);
const metrics = document.querySelector("#metrics");

function calculate() {
  if (cells.some(cell => !cell.validity.valid)) {
    metrics.textContent = "请输入 0 至 100,000,000 范围内的整数。";
    return;
  }
  const values = cells.map(cell => cell.valueAsNumber);
  metrics.replaceChildren(...modes[design.value].metrics(values).map(([label, value]) => {
    const box = document.createElement("div");
    const name = document.createElement("span");
    const result = document.createElement("b");
    box.className = "metric";
    name.textContent = label;
    result.textContent = value;
    box.append(name, result);
    return box;
  }));
}

function setMode() {
  const mode = modes[design.value];
  document.querySelector("#table-caption").textContent = mode.title;
  ["row-yes", "row-no", "col-yes", "col-no"].forEach((id, index) => {
    document.getElementById(id).textContent = mode.labels[index];
  });
  cells.forEach((cell, index) => { cell.value = mode.values[index]; });
  calculate();
}

form.addEventListener("submit", event => event.preventDefault());
design.addEventListener("change", setMode);
cells.forEach(cell => cell.addEventListener("input", calculate));
setMode();
