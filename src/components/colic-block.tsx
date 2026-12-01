import type { ComponentChildren } from "preact";
import { LEVEL_NAME } from "../model";
import type { DayStats, Summary } from "../stats";
import { clock, dayLabel } from "../time";
import { BarChart, HourBands, bandText } from "./charts";
import { helpLabel } from "./colic";
import { Explain, Tile } from "./tiles";

type Tip = (id: string) => { id: string; open: boolean; toggle: () => void };
const dec = (v: number) => v.toFixed(1).replace(".", ",");
const plural = (k: number) => (k === 1 ? "cólica" : "cólicas");
/** Diferença em dias inteiros: "▲ +2", "▼ −1", "igual". */
const daysDelta = (d: number) => (d === 0 ? <>igual</> : <>{d > 0 ? "▲" : "▼"} <b>{d > 0 ? "+" : "−"}{Math.abs(d)}</b></>);

/**
 * Cólicas no período escolhido: quantas vezes e quando (registro pontual, sem duração).
 * Mesma base das outras médias: dias completos, comparação com o período anterior.
 */
export function ColicBlock({ today, n, days, c, p, last, now, info, tip, labels, dayTick, deltaCount }: {
  today: boolean; n: number; days: DayStats[]; c: Summary; p: Summary | null; last: number | null; now: number;
  info: string | null; tip: Tip; labels: string[]; dayTick: (i: number) => string | null;
  deltaCount: (a: number | null | undefined, b: number | null | undefined) => ComponentChildren;
}) {
  const top = c.colicBands.indexOf(Math.max(...c.colicBands));
  const helped = Object.entries(c.colicHelped).sort((a, b) => b[1] - a[1]);
  const levels = ([3, 2, 1] as const).filter((l) => c.colicLevels[l] > 0);

  const headline = !c.colics
    ? (today ? "Nenhuma cólica hoje até agora." : "Nenhuma cólica registrada no período.")
    : today
      ? <>Hoje teve <b>{c.colics} {plural(c.colics)}</b>, a última às <b>{clock(last!)}</b>.</>
      : <>Teve cólica em <b>{c.colicDays} de {c.days} dias</b>, em média <b>{dec(c.colicsPerDay!)} por dia</b>, mais comum <b>{bandText(top)}</b>.</>;

  return (
    <section class="block" aria-labelledby="h-colic">
      <div class="block-head"><span class="dot colic" /><h2 id="h-colic">Cólicas</h2></div>
      <p class="headline">{headline}</p>
      <div class="tiles">
        <Tile {...tip("colic.count")} label={today ? "Cólicas hoje" : "Cólicas por dia"} value={c.colicsPerDay == null ? "—" : today ? String(c.colics) : dec(c.colicsPerDay)}
          delta={deltaCount(c.colicsPerDay, p?.colicsPerDay)} />
        {today
          ? <Tile {...tip("colic.last")} label="Última cólica" value={last ? clock(last) : "—"} sub={last ? dayLabel(last, now).toLowerCase() : undefined} />
          : <Tile {...tip("colic.days")} label="Dias com cólica" value={`${c.colicDays} de ${c.days}`} delta={p ? daysDelta(c.colicDays - p.colicDays) : null} />}
        {!today && <>
          <Tile {...tip("colic.when")} label="Horário mais comum" value={c.colics ? `${top * 3}h–${top * 3 + 3}h` : "—"}
            sub={c.colics ? `${c.colicBands[top]} de ${c.colics} ${plural(c.colics)}` : undefined} />
          <Tile {...tip("colic.last")} label="Última cólica" value={last ? clock(last) : "—"} sub={last ? dayLabel(last, now).toLowerCase() : undefined} />
        </>}
      </div>
      <Explain info={info} texts={{
        "colic.count": [today ? "Cólicas hoje" : "Cólicas por dia", today ? "Quantas cólicas foram registradas hoje, de 00:00 até agora." : "Total de cólicas do período dividido pelo número de dias."],
        "colic.days": ["Dias com cólica", "Em quantos dias do período houve pelo menos uma cólica."],
        "colic.when": ["Horário mais comum", "A faixa de 3 horas em que mais cólicas foram registradas no período."],
        "colic.last": ["Última cólica", "Horário da cólica registrada mais recentemente."],
      }} />

      {!today && c.colics + days[days.length - 1].colics.length > 0 && (
        <section class="card">
          <h3>Cólicas por dia</h3>
          <BarChart key={n} values={days.map((d) => d.colics.length)} labels={labels} ticks={dayTick} unit="n" color="colic" partialLast showValues={n <= 7}
            short={(v) => String(v)} format={(v) => `${v} ${plural(v)}`} average={c.colicsPerDay} formatAverage={(v) => `${dec(v)} por dia`} />
        </section>
      )}

      {c.colics > 0 && <>
        <section class="card">
          <h3>Horário das cólicas</h3>
          <p class="sub">Quantas cólicas foram registradas em cada faixa de 3 horas {today ? "hoje" : "no período"}.</p>
          <HourBands values={c.colicBands} format={(v) => String(v)} color="colic" />
        </section>

        <section class="card">
          <h3>O que ajudou</h3>
          {helped.length ? <>
            <p class="sub">Quantas vezes cada opção foi marcada, em {c.colics} {plural(c.colics)}.</p>
            <div class="hbars">
              {helped.map(([h, k], i) => (
                <div key={h} class={`hrow wide-lab ${i === 0 ? "top" : ""}`}>
                  <span class="lab">{helpLabel(h)}</span>
                  <span class="track"><span class="fill colic" style={{ width: `${(k / c.colics) * 100}%` }} /></span>
                  <span class="num">{k} de {c.colics}</span>
                </div>
              ))}
            </div>
          </> : <p class="sub">Marque o que ajudou ao registrar uma cólica para ver aqui o que funciona melhor.</p>}
          {levels.length > 0 && (
            <p class="sub levels">Intensidade: {levels.map((l) => `${LEVEL_NAME[l]} ${c.colicLevels[l]}`).join(" · ")}</p>
          )}
        </section>
      </>}
    </section>
  );
}
