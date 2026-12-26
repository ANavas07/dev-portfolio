// The hero console: a tiny shell over the profile files, and a chat with the AI (/ask).
// Markup and text come from components/Console.astro.
import type en from "../i18n/en";

const root = document.querySelector<HTMLElement>("#console")!;
const screen = root.querySelector<HTMLElement>("[data-screen]")!;
const output = root.querySelector<HTMLElement>("[data-output]")!;
const prompt = root.querySelector<HTMLElement>("[data-prompt]")!;
const form = root.querySelector("form")!;
const input = root.querySelector("input")!;
const shellPrompt = prompt.innerHTML;

const files: Record<string, string> = JSON.parse(root.dataset.files!);
const t: (typeof en)["console"] = JSON.parse(root.dataset.text!);

const history: string[] = [];
let historyIndex = 0;

// Conversation with the AI. While `asking` is on, every line is a question.
let asking = false;
let waiting = false;
let conversation: { role: "user" | "assistant"; content: string }[] = [];

function print(text: string, className = "") {
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text; // never HTML: visitors and the AI write here
  output.append(line);
  scrollDown();
  return line;
}

function scrollDown() {
  screen.scrollTop = screen.scrollHeight;
}

// Terminal colours for our own output: links, file names, "key:" and "# title"
const colours = [
  { pattern: /https?:\/\/\S+/, className: "text-accent underline" },
  { pattern: /[\w-]+\.(?:md|txt|log|json)\b/, className: "text-amber" },
  { pattern: /^\w+:/, className: "text-accent" },
  { pattern: /^# .+/, className: "font-bold text-hot" },
];
const anyColour = new RegExp(`(${colours.map(({ pattern }) => pattern.source).join("|")})`, "gm");

function printColoured(text: string) {
  const line = print("");
  // split() with a capture group leaves the matches in the odd positions
  text.split(anyColour).forEach((part, i) => {
    if (i % 2 === 0) return line.append(part);
    const isLink = part.startsWith("http");
    const span = document.createElement(isLink ? "a" : "span");
    span.className = colours.find(({ pattern }) => pattern.test(part))!.className;
    span.textContent = part;
    if (isLink) Object.assign(span, { href: part, target: "_blank", rel: "noopener" });
    line.append(span);
  });
  scrollDown();
}

function setAsking(on: boolean) {
  asking = on;
  if (on) prompt.textContent = "ask>";
  else prompt.innerHTML = shellPrompt;
  input.placeholder = on ? t.askPlaceholder : t.placeholder;
}

const logo = "▄▀█ █▀█ █ █▀▀ █  \n█▀█ █▀▄ █ ██▄ █▄▄";

// Each command receives what was typed after its name and returns the text to print
const commands: Record<string, (args: string) => string | void> = {
  help: () => Object.entries(t.help).map(([name, about]) => `${name.padEnd(14)}${about}`).join("\n"),
  ls: () => Object.keys(files).join("  "),
  cat: (name) => files[name] ?? `cat: ${name || "?"}: ${t.noFile}`,
  grep: (word) => {
    if (!word) return t.grepUsage;
    const matches = Object.entries(files).flatMap(([name, text]) =>
      text
        .split("\n")
        .filter((line) => line.toLowerCase().includes(word.toLowerCase()))
        .map((line) => `${name}: ${line.trim()}`),
    );
    return matches.join("\n") || t.noMatches;
  },
  whoami: () => files["profile.txt"],
  neofetch: () => {
    // The site's font has no block characters, so the logo uses the system's monospace
    print(logo, "my-1.5 font-[ui-monospace,Menlo,Consolas,monospace] text-base leading-none text-accent whitespace-pre");
    return files["profile.txt"];
  },
  pwd: () => "/home/guest",
  date: () => new Date().toString(),
  echo: (text) => text,
  history: () => history.map((line, i) => `${i + 1}  ${line}`).join("\n"),
  github: () => void window.open(root.dataset.github, "_blank", "noopener"),
  sudo: () => t.sudo,
  clear: () => output.replaceChildren(),
  "/ask": (question) => {
    setAsking(true);
    if (question) void ask(question);
    else return t.askIntro;
  },
};

async function ask(question: string) {
  waiting = true;
  output.ariaBusy = "true";
  const line = print(t.thinking, "text-muted");
  const messages = [...conversation, { role: "user" as const, content: question }].slice(-9);

  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(messages),
    });
    if (response.status === 429) throw new Error(t.tooMany);
    if (!response.ok) throw new Error(t.askError);

    // Show the answer as it is being written
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
    let answer = "";
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      answer += chunk.value;
      line.className = "text-accent";
      line.textContent = answer;
      scrollDown();
    }
    if (!answer) throw new Error(t.askError);
    conversation = [...messages, { role: "assistant", content: answer }];
  } catch (error) {
    // Anything that is not one of our messages is a network failure
    const known = error instanceof Error && [t.tooMany, t.askError].includes(error.message);
    line.className = "text-hot";
    line.textContent = known ? error.message : t.askError;
  } finally {
    waiting = false;
    output.ariaBusy = "false";
    scrollDown();
  }
}

function run(typed: string) {
  const line = typed.trim();
  if (!line || waiting) return;
  print(` ${line}`).prepend(prompt.cloneNode(true));
  history.push(line);
  historyIndex = history.length;
  input.value = "";

  const [name] = line.split(/\s+/);
  if (asking && line === "exit") return setAsking(false);
  if (asking && line !== "clear" && name !== "/ask") return void ask(line);

  const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
  const result = command ? command(line.slice(name.length).trim()) : `${name}: ${t.notFound}`;
  if (result) printColoured(result);
  scrollDown();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  run(input.value);
});

// The suggestion buttons always run as commands, even in the middle of a chat
root.addEventListener("click", (event) => {
  const target = event.target as Element;
  // A click anywhere on the screen goes to the prompt, unless it was to select text or open a link
  if (screen.contains(target) && !target.closest("a") && !getSelection()?.toString()) input.focus();

  const button = target.closest<HTMLElement>("[data-run]");
  if (!button || waiting) return;
  setAsking(false);
  run(button.dataset.run!);
  if (asking) input.focus();
});

input.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    historyIndex = Math.max(0, Math.min(history.length, historyIndex + (event.key === "ArrowUp" ? -1 : 1)));
    input.value = history[historyIndex] ?? "";
  }

  // Tab completes commands and file names; with nothing to complete it moves the focus as usual
  if (event.key === "Tab" && !event.shiftKey && !asking) {
    const start = input.value.lastIndexOf(" ") + 1;
    const word = input.value.slice(start);
    const match = word && Object.keys(start ? files : commands).find((option) => option.startsWith(word) && option !== word);
    if (match) {
      event.preventDefault();
      input.value = input.value.slice(0, start) + match;
    }
  }
});

const clock = root.querySelector("[data-clock]")!;
function tick() {
  clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}
tick();
setInterval(tick, 10_000);

// The first time it is seen, the terminal types a command by itself.
// It never gets in the way: it stops as soon as the visitor does something.
new IntersectionObserver(
  async ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const inUse = () => history.length > 0 || document.activeElement === input;

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const letter of "neofetch") {
        await new Promise((done) => setTimeout(done, 110));
        if (inUse()) break;
        input.value += letter;
      }
    }
    if (history.length > 0) return;
    run("neofetch");
    printColoured(t.welcome);
  },
  { threshold: 0.5 },
).observe(root);
