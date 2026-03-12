const board = document.getElementById("board");
const ticketCount = document.getElementById("ticketCount");
const fixedNumbersInput = document.getElementById("fixedNumbers");
const status = document.getElementById("status");
const generateBtn = document.getElementById("generateBtn");
const shuffleBtn = document.getElementById("shuffleBtn");

function createPool() {
  return Array.from({ length: 45 }, (_, index) => index + 1);
}

function shuffle(array) {
  for (let index = array.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [array[index], array[randomIndex]] = [array[randomIndex], array[index]];
  }
  return array;
}

function setStatus(message, type = "") {
  const className = ["status", type].filter(Boolean).join(" ");
  status.textContent = message;
  status.className = className;
}

function clearBoard() {
  board.innerHTML = "";
  board.classList.add("empty");
}

function parseFixedNumbers(value) {
  const raw = value.trim();
  if (!raw) {
    return { numbers: [], error: "" };
  }

  const parts = raw.split(/[\s,]+/).filter(Boolean);
  const numbers = parts.map((part) => Number(part));

  if (numbers.some((number) => !Number.isInteger(number))) {
    return { numbers: [], error: "숫자만 입력해 주세요. 예: 23 또는 3, 11, 23" };
  }

  if (numbers.some((number) => number < 1 || number > 45)) {
    return { numbers: [], error: "지정 숫자는 1부터 45 사이여야 합니다." };
  }

  const uniqueNumbers = [...new Set(numbers)];
  if (uniqueNumbers.length !== numbers.length) {
    return { numbers: [], error: "같은 숫자를 중복해서 지정할 수 없습니다." };
  }

  if (uniqueNumbers.length > 6) {
    return { numbers: [], error: "지정 숫자는 최대 6개까지 입력할 수 있습니다." };
  }

  return { numbers: uniqueNumbers.sort((left, right) => left - right), error: "" };
}

function pickNumbers(fixedNumbers) {
  const pool = shuffle(createPool().filter((number) => !fixedNumbers.includes(number)));
  const neededCount = 6 - fixedNumbers.length;
  const randomMain = pool.slice(0, neededCount);
  const main = [...fixedNumbers, ...randomMain].sort((left, right) => left - right);
  const bonus = pool[neededCount];
  return { main, bonus };
}

function getBallClass(number) {
  if (number <= 10) return "range-1";
  if (number <= 20) return "range-2";
  if (number <= 30) return "range-3";
  if (number <= 40) return "range-4";
  return "range-5";
}

function createBall(number) {
  const ball = document.createElement("span");
  ball.className = `ball ${getBallClass(number)}`;
  ball.textContent = String(number);
  return ball;
}

function createTicket(main, bonus, title, createdAt) {
  const article = document.createElement("article");
  article.className = "ticket";

  const head = document.createElement("div");
  head.className = "ticket-head";

  const heading = document.createElement("h2");
  heading.className = "ticket-title";
  heading.textContent = title;

  const meta = document.createElement("span");
  meta.className = "ticket-meta";
  meta.textContent = createdAt;

  head.append(heading, meta);

  const numbers = document.createElement("div");
  numbers.className = "numbers";

  main.forEach((number) => {
    numbers.append(createBall(number));
  });

  const plus = document.createElement("span");
  plus.className = "plus";
  plus.textContent = "+";
  plus.setAttribute("aria-hidden", "true");
  numbers.append(plus, createBall(bonus));

  article.append(head, numbers);
  return article;
}

function renderTickets() {
  const count = Number(ticketCount.value);
  const { numbers: fixedNumbers, error } = parseFixedNumbers(fixedNumbersInput.value);

  if (error) {
    clearBoard();
    setStatus(error, "error");
    return;
  }

  const createdAt = new Date().toLocaleString("ko-KR");
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < count; index += 1) {
    const { main, bonus } = pickNumbers(fixedNumbers);
    fragment.append(createTicket(main, bonus, `추천 번호 ${index + 1}`, createdAt));
  }

  board.replaceChildren(fragment);
  board.classList.remove("empty");

  if (fixedNumbers.length > 0) {
    setStatus(`지정 숫자 ${fixedNumbers.join(", ")}를 포함해서 번호를 생성했습니다.`, "success");
    return;
  }

  setStatus("지정 숫자 없이 랜덤 번호를 생성했습니다.", "success");
}

generateBtn.addEventListener("click", renderTickets);
shuffleBtn.addEventListener("click", renderTickets);
fixedNumbersInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    renderTickets();
  }
});

clearBoard();
renderTickets();
