import { Container } from "@Web/Component/UI/Container/Index";
import { Action_Bar, type Exercise_Properties } from "./Shared";

export function Objective_Exercise({ step, onResult }: Exercise_Properties) {
  return (
    <div className="space-y-4 pb-24">
      <Container Class_Name_String="p-6" Title={step.title}>
        <ul className="space-y-2 text-sm">
          {(step.points ?? []).map((p: string, i: number) => (
            <li key={i} className="flex gap-2">
              <span className="opacity-60">•</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </Container>
      <Action_Bar primary={{ label: "Let's go", onClick: () => onResult(true) }} />
    </div>
  );
}