import { useEffect, useState } from "react";
import Icon from "./Icon";
import Sheet from "./Sheet";

const MAX_DIGITS = 6;

type KeypadProps = {
  title: string;
  sign: 1 | -1;
  onSubmit: (points: number) => void;
  onClose: () => void;
};

export default function Keypad({
  title,
  sign: initialSign,
  onSubmit,
  onClose,
}: KeypadProps) {
  const [sign, setSign] = useState(initialSign);
  const [digits, setDigits] = useState("");

  const erase = () => setDigits((d) => d.slice(0, -1));
  const type = (digit: string) =>
    setDigits((d) => (d === "0" ? digit : (d + digit).slice(0, MAX_DIGITS)));
  const flip = () => setSign((s) => (s === 1 ? -1 : 1));

  function submit() {
    if (digits) {
      onSubmit(sign * Number(digits) || 0);
    }
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (/^\d$/.test(event.key)) {
        type(event.key);
      } else if (event.key === "Backspace") {
        erase();
      } else if (event.key === "-") {
        flip();
      } else if (event.key === "Enter") {
        event.preventDefault();
        submit();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  return (
    <Sheet title={title} onClose={onClose}>
      <output className="keypad-value">
        {sign === 1 ? "+" : "-"}
        {digits || "0"}
      </output>
      <div className="keypad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <button key={digit} onClick={() => type(digit)}>
            {digit}
          </button>
        ))}
        <button onClick={flip} aria-label="Changer de signe">
          ±
        </button>
        <button onClick={() => type("0")}>0</button>
        <button onClick={erase} aria-label="Effacer">
          <Icon name="backspace" />
        </button>
      </div>
      <button className="primary" onClick={submit} disabled={!digits}>
        Valider
      </button>
    </Sheet>
  );
}
