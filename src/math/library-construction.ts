const printableTickets = new Set(
  Array.from({ length: 10 }, (_, digit) => [660 + digit, digit * 100 + 66]).flat()
    .filter(ticket => ticket >= 100 && ticket % 3 === 0),
);

export function checkTicketList(value: string) {
  const groups = value.split(/[,;]/u).map(group => group.trim());
  const entries = groups.flatMap(group => group.split(/\s+/u));
  if (entries.some(entry => !/^[1-9][0-9]{2}$/u.test(entry) || !printableTickets.has(Number(entry)))) {
    return "list-invalid";
  }
  const tickets = new Set(entries);
  if (tickets.size !== entries.length) return "list-duplicate";
  return tickets.size === printableTickets.size ? "correct" : "list-incomplete";
}

export function checkBeadCount(value: string) {
  if (!/^[0-9]+$/u.test(value)) return "counter-invalid";
  const count = BigInt(value);
  if (count === 0n) return "counter-invalid";

  const fillsTwelves = count % 12n === 0n;
  const fillsEighteens = count % 18n === 0n;
  if (!fillsTwelves && !fillsEighteens) return "counter-neither";
  if (!fillsTwelves) return "counter-only-18";
  if (!fillsEighteens) return "counter-only-12";
  return count % 24n === 0n ? "counter-all-three" : "correct";
}

const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 } as const;
type Operator = keyof typeof precedence;
type Expression = "4" | { operator: Operator; left: Expression; right: Expression };

function isOperator(token: string): token is Operator {
  return token === "+" || token === "-" || token === "*" || token === "/";
}

function parseExpression(tokens: string[]): Expression | null {
  let index = 0;

  // A tighter minimum on the right makes operators of equal precedence group from the left.
  function read(minimum: number): Expression | null {
    const token = tokens[index++];
    let left: Expression;
    if (token === "4") {
      left = token;
    } else if (token === "(") {
      const group = read(1);
      if (!group || tokens[index++] !== ")") return null;
      left = group;
    } else {
      return null;
    }

    let operator = tokens[index];
    while (isOperator(operator) && precedence[operator] >= minimum) {
      index++;
      const right = read(precedence[operator] + 1);
      if (!right) return null;
      left = { operator, left, right };
      operator = tokens[index];
    }

    return left;
  }

  const expression = read(1);
  return index === tokens.length ? expression : null;
}

type Fraction = { numerator: bigint; denominator: bigint };

function evaluate(expression: Expression): Fraction | null {
  if (expression === "4") return { numerator: 4n, denominator: 1n };
  const left = evaluate(expression.left);
  const right = evaluate(expression.right);
  if (!left || !right) return null;

  const a = left.numerator;
  const b = left.denominator;
  const c = right.numerator;
  const d = right.denominator;
  switch (expression.operator) {
    case "+": return { numerator: a * d + c * b, denominator: b * d };
    case "-": return { numerator: a * d - c * b, denominator: b * d };
    case "*": return { numerator: a * c, denominator: b * d };
    case "/": return c === 0n ? null : { numerator: a * d, denominator: b * c };
  }
}

export function checkFourExpression(value: string) {
  const tokens = value.replace(/−/gu, "-").replace(/[xX×·]/gu, "*").replace(/[÷:]/gu, "/")
    .match(/[0-9]+|[^\s]/gu) ?? [];
  const numbers = tokens.filter(token => /^[0-9]+$/u.test(token));
  if (numbers.some(number => number !== "4")) return "expression-digits";
  const expression = parseExpression(tokens);
  if (!expression) return "expression-syntax";
  if (numbers.length !== 3) return "expression-count";

  const result = evaluate(expression);
  if (!result) return "expression-zero-division";
  return result.numerator === 2n * result.denominator ? "correct" : "expression-wrong-value";
}
