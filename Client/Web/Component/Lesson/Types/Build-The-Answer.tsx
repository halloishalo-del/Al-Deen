import { useMemo, useState } from "react";
import { Container } from "@Web/Component/UI/Container/Index";
import { Class_Names } from "@/Library/Utility";
import { Action_Bar, shuffle, type Exercise_Properties } from "./Shared";

/** Sentence/translation builder for word-order exercises. */
export function Build_Exercise({ step, onResult }: Exercise_Properties) {
  const sourceWords: string[] = Array.isArray(step?.words)
    ? step.words
    : Array.isArray(step?.tokens)
      ? step.tokens
      : Array.isArray(step?.options)
        ? step.options
        : [];
  const [available, setAvailable] = useState<string[]>(() => shuffle(sourceWords));
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const expectedValue = step?.answer ?? step?.correctOrder ?? step?.translation ?? "";
  const expected = useMemo(() => {
    if (Array.isArray(expectedValue)) return expectedValue.map(String);
    if (typeof expectedValue === "string" && expectedValue.trim()) {
      if (sourceWords.length && sourceWords.join(" ") === expectedValue.trim()) return sourceWords;
      return expectedValue.trim().split(/\s+/);
    }
    return [];
  }, [expectedValue, sourceWords]);
  const normalize = (items: string[]) => items.join(" ").replace(/\s+([,.!?؛،])/g, "$1").replace(/\s+/g, " ").trim().toLocaleLowerCase();
  const Correct = expected.length > 0 && normalize(selected) === normalize(expected);
  const removeAvailable = (index: number) => {
    if (checked) return;
    const word = available[index];
    setAvailable(current => current.filter((_, i) => i !== index));
    setSelected(current => [...current, word]);
  };
  const removeSelected = (index: number) => {
    if (checked) return;
    const word = selected[index];
    setSelected(current => current.filter((_, i) => i !== index));
    setAvailable(current => [...current, word]);
  };
  const reset = () => { setAvailable(shuffle([...sourceWords])); setSelected([]); setChecked(false); };

  return (
    <div className="space-y-4 pb-24">
      <Container Class_Name_String="p-6 text-center">
        <h2 className="text-xl sm:text-2xl font-bold">{step?.prompt ?? step?.question ?? "Build the correct answer"}</h2>
        {step?.hint && <p className="mt-2 text-sm text-muted-foreground">{step.hint}</p>}
      </Container>
      <section className="space-y-2">
        <p className="text-sm font-semibold">Your answer</p>
        <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 p-3">
          {selected.length === 0 && <span className="text-sm text-muted-foreground">Tap the words below in the correct order.</span>}
          {selected.map((word, index) => <button key={`${word}-${index}`} type="button" disabled={checked} onClick={() => removeSelected(index)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold">{word}</button>)}
        </div>
      </section>
      <section className="space-y-2">
        <p className="text-sm font-semibold">Available words</p>
        <div className="flex flex-wrap gap-2">
          {available.map((word, index) => <button key={`${word}-${index}`} type="button" disabled={checked} onClick={() => removeAvailable(index)} className="rounded-lg border-2 border-border bg-background px-3 py-2 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-50">{word}</button>)}
          {available.length === 0 && <span className="text-sm text-muted-foreground">All words selected.</span>}
        </div>
      </section>
      {checked && <div className={Class_Names("rounded-xl p-4 text-center font-semibold", Correct ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600")}>
        {Correct ? "Correct!" : `Correct answer: ${expected.join(" ")}`}
        {step?.explanation && <p className="mt-2 text-sm font-normal text-foreground">{step.explanation}</p>}
      </div>}
      <Action_Bar
        secondary={!checked ? { label: "Reset", onClick: reset, disabled: selected.length === 0 } : undefined}
        primary={!checked ? { label: "Check", disabled: selected.length === 0, onClick: () => setChecked(true) } : { label: "Continue", onClick: () => onResult(Correct) }}
      />
    </div>
  );
}
