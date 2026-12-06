const $ = (s) => document.querySelector(s);
const keys = [
  "AC",
  "±",
  "%",
  "÷",
  "7",
  "8",
  "9",
  "×",
  "4",
  "5",
  "6",
  "−",
  "1",
  "2",
  "3",
  "+",
  "0",
  ",",
  "⌫",
  "=",
];
let current = "0",
  previous = null,
  operator = null,
  fresh = false,
  expression = "";
let records = [];
try {
  records = JSON.parse(localStorage.getItem("njr-cyber-history") || "[]");
  if (!Array.isArray(records)) records = [];
} catch {}
const fmt = (n) =>
  Number.isFinite(n) ? String(Number(n.toPrecision(12))) : "Erro";
const pt = (s) => String(s).replace(".", ",");
function show() {
  $("#result").textContent = pt(current);
  $("#expression").textContent = expression;
}
function calculate() {
  let a = Number(previous),
    b = Number(current);
  if (operator === "%") {
    return fmt((a * b) / 100);
  }
  return fmt(
    operator === "+"
      ? a + b
      : operator === "−"
        ? a - b
        : operator === "×"
          ? a * b
          : b === 0
            ? NaN
            : a / b,
  );
}
function save() {
  try {
    localStorage.setItem("njr-cyber-history", JSON.stringify(records));
  } catch {}
}
function press(k) {
  if (k === "AC") {
    current = "0";
    previous = operator = null;
    fresh = false;
    expression = "";
  } else if (k === "⌫") {
    if (!fresh && current !== "Erro") current = current.slice(0, -1) || "0";
    if (current === "-") current = "0";
  } else if (k === "±") {
    if (current !== "Erro") {
      current = fmt(-Number(current));
      fresh = false;
    }
  } else if (["+", "−", "×", "÷", "%"].includes(k)) {
    if (current === "Erro") return;
    if (operator && !fresh) current = calculate();
    if (current === "Erro") {
      previous = operator = null;
      show();
      return;
    }
    previous = current;
    operator = k;
    fresh = true;
    expression = pt(previous) + " " + k;
  } else if (k === "=") {
    if (operator && !fresh) {
      expression = pt(previous) + " " + operator + " " + pt(current) + " =";
      current = calculate();
      if (current !== "Erro") {
        records.unshift({ expression, result: current });
        records = records.slice(0, 100);
        save();
      }
      previous = operator = null;
      fresh = true;
    }
  } else if (/^\d$/.test(k) || k === ",") {
    if (fresh || current === "Erro") {
      current = "0";
      fresh = false;
      if (!operator) expression = "";
    }
    if (k === ",") {
      if (!current.includes(".")) current += ".";
    } else if (current.length < 15) current = current === "0" ? k : current + k;
  }
  show();
}
for (const k of keys) {
  let b = document.createElement("button");
  b.textContent = k;
  b.className =
    k === "="
      ? "equal"
      : keys.indexOf(k) < 4 || ["×", "−", "+"].includes(k)
        ? "op"
        : "";
  b.addEventListener("click", () => {
    navigator.vibrate?.(12);
    press(k);
  });
  $(".keys").append(b);
}
document.addEventListener("keydown", (e) => {
  if ($("#panel").open) return;
  let k =
    {
      Enter: "=",
      Escape: "AC",
      Backspace: "⌫",
      "*": "×",
      "/": "÷",
      "-": "−",
      ".": ",",
    }[e.key] || e.key;
  if (keys.includes(k)) {
    e.preventDefault();
    press(k);
  }
});
function render() {
  let el = $("#entries");
  el.replaceChildren();
  if (!records.length) el.textContent = "Nenhum cálculo ainda.";
  for (const r of records) {
    let b = document.createElement("button");
    b.className = "entry";
    b.append(r.expression);
    let s = document.createElement("strong");
    s.textContent = pt(r.result);
    b.append(s);
    b.onclick = () => {
      current = r.result;
      previous = operator = null;
      fresh = true;
      expression = r.expression;
      show();
      $("#panel").close();
    };
    el.append(b);
  }
}
$("#open").onclick = () => {
  render();
  $("#panel").showModal();
};
$("#close").onclick = () => $("#panel").close();
$("#clear").onclick = () => {
  records = [];
  save();
  render();
};
let index = 1;
let active = $(".media img");
setInterval(() => {
  let next = (index % 6) + 1;
  let img = new Image();
  img.alt = "";
  img.onload = () => {
    $(".media").append(img);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        img.classList.add("active");
        active.classList.remove("active");
        let old = active;
        active = img;
        setTimeout(() => old.remove(), 900);
      }),
    );
    index = next;
  };
  img.src = `assets/n${next}.gif`;
}, 6500);
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./service-worker.js").catch(console.warn);
