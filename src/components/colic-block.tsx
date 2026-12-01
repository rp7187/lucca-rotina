import type { ComponentChildren } from "preact";
import { LEVEL_NAME } from "../model";
import type { DayStats, Summary } from "../stats";
import { MIN, dur } from "../time";
import { BarChart, HourBands, bandText } from "./charts";
import { helpLabel } from "./colic";
import { Explain, Tile } from "./tiles";

type Tip = (id: string) => { id: string; open: boolean; toggle: () => void };
const dec = (v: number) => v.toFixed(1).replace(".", ",");

/** Cólicas no período escolhido (mesma base das outras médias: dias completos, comparação com o período anterior). */
export function ColicBlock({ today, n, days, c, p, info, tip, labels, dayTick, deltaCount, deltaDur }: {
  today: boolean; n: number; days: DayStats[]; c: Summary; p: Summary | null; info: string | null; tip: Tip;
  labels: string[]; dayTick: (i: number) => string | null;
  deltaCount: (a: number | null | undefined, b: number | null | undefined) => ComponentChildren;
  deltaDur: (a: number | null | undefined, b: number | null | undefined) => ComponentChildren;
}) {
  const num = (v: number | null) => (v == null ? "—" : today ? String(Math.round(v)) : dec(v));
  const top = c.colicBands.indexOf(Math.max(...c.colicBands));
  const helped = Object.entries(c.colicHelped).sort((a, b) => b[1] - a[1]);
  const levels = ([3, 2, 1] as const).filter((l) => c.colicLevels[l] > 0);

  const headline = !c.colics
    ? (today ? "Nenhuma cólica hoje até agora." : "Nenhuma cólica registrada no período.")
    : today
      ? <>Hoje teve <b>{c.colics} {c.colics === 1 ? "cólica" : "cólicas"}</b>, somando <b>{dur(c.colicMsPerDay ?? 0)}</b>.</>
      : <>Teve em média <b>{dec(c.colicsPerDay!)} {c.colicsPerDay === 1 ? "cólica" : "cólicas"} por dia</b>{c.colicDur != null && <> de cerca de <b>{dur(c.colicDur)}</b></>}, somando <b>{dur(c.colicMsPerDay!)} por dia</b>.</>;

  return (
    <section class="block" aria-labelledby="h-colic">
      <div class="block-head"><span class="dot colic" /><h2 id="h-colic">Cólicas</h2></div>
      <p class="headline">{headline}</p>
      <div class="tiles">
        <Tile {...tip("colic.count")} label={today ? "Cólicas hoje" : "Cólicas por dia"} value={num(c.colicsPerDay)} delta={deltaCount(c.colicsPerDay, p?.colicsPerDay)} />
        <Tile {...tip("colic.dur")} label="Cada uma dura" value={c.colicDur != null ? dur(c.colicDur) : "—"} delta={deltaDur(c.colicDur, p?.colicDur)} />
        <Tile {...tip("colic.total")} label={today ? "Tempo hoje" : "Tempo por dia"} value={c.colicMsPerDay ? dur(c.colicMsPerDay) : "—"} delta={deltaDur(c.colicMsPerDay, p?.colicMsPerDay)} />
        <Tile {...tip("colic.when")} label="Horário mais comum" value={c.colics ? `${top * 3}h–${top * 3 + 3}h` : "—"}
          sub={c.colics ? `${c.colicBands[top]} de ${c.colics} ${c.colics === 1 ? "cólica" : "cólicas"}` : undefined} />
      </div>
      <Explain info={info} texts={{
        "colic.count": [today ? "Cólicas hoje" : "Cólicas por dia", today ? "Quantas cólicas começaram hoje, de 00:00 até agora." : "Total de cólicas do período dividido pelo número de dias."],
        "colic.dur": ["Cada uma dura", "Tempo médio do início ao fim de uma cólica (as que ainda estão em andamento ficam de fora)."],
        "colic.total": [today ? "Tempo hoje" : "Tempo por dia", "Soma do tempo de cólica no dia, de 00:00 a 24:00. Uma cólica que passa da meia-noite é dividida entre os dois dias."],
        "colic.when": ["Horário mais comum", "A faixa de 3 horas em que mais cólicas começaram no período."],
      }} />

      {!today && c.colics + (days[days.length - 1]?.colics ?? 0) > 0 && (
        <section class="card">
          <h3>Tempo de cólica por dia</h3>
          <p class="sub">Em minutos, somando todas as cólicas do dia.</p>
          <BarChart key={n} values={days.map((d) => Math.round(d.colicMs / MIN))} labels={labels} ticks={dayTick} unit="n" color="colic" partialLast showValues={n <= 7}
            short={(v) => String(v)} format={(v) => `${dur(v * MIN)} de cólica`} average={c.colicMsPerDay != null ? c.colicMsPerDay / MIN : null} formatAverage={(v) => `${dur(v * MIN)} por dia`} />
        </section>
      )}

      {c.colics > 0 && <>
        <section class="card">
          <h3>Horário das cólicas</h3>
          <p class="sub">Quantas cólicas começaram em cada faixa de 3 horas {today ? "hoje" : "no período"}. Mais cólicas <b>{bandText(top)}</b>.</p>
          <HourBands values={c.colicBands} format={(v) => String(v)} color="colic" />
        </section>

        <section class="card">
          <h3>O que ajudou</h3>
          {helped.length ? <>
            <p class="sub">Quantas vezes cada opção foi marcada, em {c.colics} {c.colics === 1 ? "cólica" : "cólicas"}.</p>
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
