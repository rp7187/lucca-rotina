import { COLIC_HELP, LEVEL_NAME, type Colic, type ColicLevel } from "../model";

/** "compressa morna" → "Compressa morna" */
export const helpLabel = (h: string) => h.charAt(0).toUpperCase() + h.slice(1);

/** "Forte · ajudou: colo, massagem" (para listas). */
export function colicDetail(c: Colic): string {
  return [c.level ? LEVEL_NAME[c.level] : null, c.helped?.length ? `ajudou: ${c.helped.join(", ")}` : null, c.note || null]
    .filter(Boolean).join(" · ");
}

/** Intensidade: toque de novo na opção marcada para desmarcar. */
export function LevelPicker({ value, onChange }: { value?: ColicLevel; onChange: (v: ColicLevel | undefined) => void }) {
  return (
    <div class="seg full three-way" role="group" aria-label="Intensidade">
      {([1, 2, 3] as const).map((l) => (
        <button key={l} type="button" class={value === l ? "on" : ""} aria-pressed={value === l} onClick={() => onChange(value === l ? undefined : l)}>
          {LEVEL_NAME[l]}
        </button>
      ))}
    </div>
  );
}

/** O que ajudou a acalmar: várias opções. */
export function HelpPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  // Mantém opções antigas gravadas que não estejam mais na lista.
  const options = [...COLIC_HELP, ...value.filter((h) => !(COLIC_HELP as readonly string[]).includes(h))];
  return (
    <div class="chips" role="group" aria-label="O que ajudou">
      {options.map((h) => {
        const on = value.includes(h);
        return (
          <button key={h} type="button" class={`chip ${on ? "on" : ""}`} aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== h) : [...value, h])}>
            {helpLabel(h)}
          </button>
        );
      })}
    </div>
  );
}
