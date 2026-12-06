import { parse, type MathNode } from "mathjs";

type Affine = [coefficient: number, constant: number];
const finite = (a: number, b: number): Affine => {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error("The equation must use finite numbers.");
  return [a, b];
};

export function solveLinearEquation(input: string, guided = true): { solution: string; steps: string[] } {
  const sides = input.split("=");
  const invalid = () => new Error("Enter a one-variable linear equation using numbers, parentheses, +, -, multiplication, or division by a constant.");
  if (sides.length !== 2 || sides.some((side) => !side.trim())) throw invalid();

  let variable: string | undefined;
  let remainingNodes = 120;
  function reduce(node: MathNode): Affine {
    if (--remainingNodes < 0) throw invalid();
    if (node.type === "ParenthesisNode" && "content" in node) return reduce(node.content as MathNode);
    if (node.type === "ConstantNode" && "value" in node && typeof node.value === "number") return finite(0, node.value);
    if (node.type === "SymbolNode" && "name" in node && typeof node.name === "string" && /^[a-z]$/i.test(node.name)) {
      if (variable !== undefined && variable !== node.name) throw invalid();
      variable = node.name;
      return [1, 0];
    }
    if (node.type !== "OperatorNode" || !("args" in node) || !("fn" in node)) throw invalid();
    const args = node.args as MathNode[];
    const [a, b] = reduce(args[0]);
    if (args.length === 1) {
      if (node.fn === "unaryPlus") return [a, b];
      if (node.fn === "unaryMinus") return [-a, -b];
      throw invalid();
    }
    if (args.length !== 2) throw invalid();
    const [c, d] = reduce(args[1]);
    switch (node.fn) {
      case "add": return finite(a + c, b + d);
      case "subtract": return finite(a - c, b - d);
      case "multiply":
        if (a !== 0 && c !== 0) throw invalid();
        return finite(a * d + b * c, b * d);
      case "divide":
        if (c !== 0) throw invalid();
        if (d === 0) throw new Error("Division by zero is undefined.");
        return finite(a / d, b / d);
      default: throw invalid();
    }
  }

  const left = parse(sides[0]);
  const right = parse(sides[1]);
  const [a, b] = reduce(left);
  const [c, d] = reduce(right);
  if (!variable) throw invalid();
  const [coefficient, constant] = finite(a - c, d - b);
  const fmt = (n: number) => Number(n.toPrecision(14)).toString();
  const term = (m: number) => m === 1 ? variable : m === -1 ? `-${variable}` : `${fmt(m)}${variable}`;
  const affine = (m: number, n: number) => m === 0 ? fmt(n)
    : n === 0 ? term(m) : `${term(m)}${n < 0 ? " - " : " + "}${fmt(Math.abs(n))}`;
  const steps: string[] = [];
  if (guided) steps.push(`Think of the equals sign as a balance. The goal is to get ${variable} on its own. Whatever you do to one side, do the same to the other.`);
  if (guided && input.includes("(")) steps.push("Work through the brackets first. When a number multiplies a bracket, multiply every term inside by that number.");
  steps.push(`Simplify each side: ${affine(a, b)} = ${affine(c, d)}.`);
  if (c !== 0) {
    const move = c > 0 ? "Subtract" : "Add";
    steps.push(`${move} ${term(Math.abs(c))} on both sides to clear the letter from the right: ${affine(coefficient, b)} = ${fmt(d)}.`);
  }
  if (b !== 0) {
    const move = b > 0 ? "Subtract" : "Add";
    const sign = b > 0 ? "−" : "+";
    steps.push(`${move} ${fmt(Math.abs(b))} on both sides to remove the number next to the letter. The right side becomes ${fmt(d)} ${sign} ${fmt(Math.abs(b))} = ${fmt(constant)}, so ${affine(coefficient, 0)} = ${fmt(constant)}.`);
  }
  if (coefficient === 0) {
    const solution = constant === 0 ? "Infinitely many solutions" : "No solution";
    return { solution, steps: [...steps, constant === 0 ? "Both sides simplify to the same value for every value of the variable." : "The remaining equality is false, so no value works."] };
  }
  const [, value] = finite(0, constant / coefficient);
  const exactIntegers = Number.isSafeInteger(coefficient) && Number.isSafeInteger(constant);
  const integerGcd = (u: number, v: number): number => v ? integerGcd(v, u % v) : u;
  const gcd = exactIntegers ? integerGcd(Math.abs(constant), Math.abs(coefficient)) : 1;
  const numerator = constant / gcd * Math.sign(coefficient);
  const denominator = Math.abs(coefficient) / gcd;
  const display = exactIntegers && denominator !== 1 ? `${numerator}/${denominator}` : fmt(value);
  const solution = `${variable} ${exactIntegers || Number(display) === value ? "=" : "≈"} ${display}`;
  steps.push(coefficient === 1 ? `The letter is already on its own: ${solution}.`
    : `Divide both sides by ${fmt(coefficient)} to leave one ${variable}: ${fmt(constant)} ÷ (${fmt(coefficient)}) gives ${solution}.`);
  const lhs = a * value + b, rhs = c * value + d;
  if (Number.isFinite(lhs) && Number.isFinite(rhs)) {
    const check = fmt(lhs) === fmt(rhs) && Number.isSafeInteger(value) && Number.isSafeInteger(lhs) && lhs === rhs
      ? `both sides equal ${fmt(lhs)}`
      : `both sides should match (left: ${fmt(lhs)}, right: ${fmt(rhs)}, rounded if needed)`;
    steps.push(`Check your answer: replace ${variable} with ${display} in the original equation; ${check}.`);
  }
  return { solution, steps };
}
