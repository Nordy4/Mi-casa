import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Plus, Receipt } from 'lucide-react';
import { Screen } from '@/core/components/Screen';
import { Button } from '@/core/components/Button';
import { EmptyState } from '@/core/components/EmptyState';
import { ConfirmSheet } from '@/core/components/Sheet';
import { formatDateShort, formatMoney, todayKey } from '@/core/lib/format';
import { hogarRepo, useBills } from '../data/hooks';
import { SUPPLIES, SUPPLY_LABEL, type Bill } from '../data/types';
import { addMonths, formatMonth } from '../lib/dates';
import { BillSheet } from '../components/BillSheet';
import { HogarTabs } from '../components/HogarTabs';
import { SUPPLY_ICON } from '../components/supplyIcons';

/** Diferencia de la última factura frente a la anterior del mismo suministro. */
function Trend({ last, prev }: { last: Bill; prev?: Bill }) {
  if (!prev || prev.amountCents === 0) return null;
  const pct = Math.round(((last.amountCents - prev.amountCents) / prev.amountCents) * 100);
  if (pct === 0) return <span className="text-xs text-muted">igual</span>;
  const up = pct > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`flex items-center text-xs ${up ? 'text-amber-300' : 'text-accent'}`}>
      <Icon className="size-3.5" />
      {Math.abs(pct)} %<span className="sr-only">{up ? ' más' : ' menos'} que la anterior</span>
    </span>
  );
}

/** Facturas de la casa: gasto de los últimos 12 meses, última de cada suministro e historial por mes. */
export function BillsScreen() {
  const bills = useBills();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);
  const [deleting, setDeleting] = useState<Bill | null>(null);

  const list = bills ?? [];
  const today = todayKey();
  const yearAgo = addMonths(today, -12);
  const lastYear = list.filter((b) => b.date > yearAgo && b.date <= today);
  const yearTotal = lastYear.reduce((s, b) => s + b.amountCents, 0);
  const unpaid = list.filter((b) => !b.paid);

  // Última y penúltima factura de cada suministro (la lista ya viene de más reciente a más antigua).
  const bySupply = SUPPLIES.map((s) => {
    const of = list.filter((b) => b.supply === s.id);
    return { ...s, last: of[0], prev: of[1] };
  }).filter((s) => s.last);

  const months = [...new Set(list.map((b) => b.date.slice(0, 7)))];

  return (
    <Screen
      title="Facturas"
      subtitle="Hogar"
      backTo="/"
      footer={
        <div className="space-y-1.5">
          <Button size="lg" block onClick={() => setAdding(true)}>
            <Plus className="size-5" /> Añadir factura
          </Button>
          <HogarTabs />
        </div>
      }
    >
      {bills && list.length === 0 && (
        <EmptyState icon={Receipt} title="Sin facturas">
          Apunta las facturas de la luz, el agua, internet… para ver cuánto cuesta la casa y cómo cambia cada mes.
        </EmptyState>
      )}

      {list.length > 0 && (
        <div className="space-y-6">
          <section className="card grid grid-cols-2 gap-3 rounded-2xl p-4">
            <div>
              <p className="text-xs text-muted">Últimos 12 meses</p>
              <p className="num text-2xl font-semibold">{formatMoney(yearTotal)}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Media al mes</p>
              <p className="num text-2xl font-semibold">{formatMoney(Math.round(yearTotal / 12))}</p>
            </div>
            {unpaid.length > 0 && (
              <p className="col-span-2 rounded-xl bg-amber-400/10 px-3 py-2 text-sm text-amber-300">
                {unpaid.length} sin pagar · {formatMoney(unpaid.reduce((s, b) => s + b.amountCents, 0))}
              </p>
            )}
          </section>

          <section>
            <h2 className="mb-1 text-xs font-semibold tracking-[0.08em] text-muted uppercase">Última de cada una</h2>
            <ul className="divide-y divide-border/60">
              {bySupply.map((s) => {
                const Icon = SUPPLY_ICON[s.id];
                return (
                  <li key={s.id}>
                    <button type="button" onClick={() => setEditing(s.last!)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
                      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-accent/15 text-accent">
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{s.label}</span>
                        <span className="block truncate text-xs text-muted">
                          {formatDateShort(s.last!.date)}
                          {s.last!.company && ` · ${s.last!.company}`}
                        </span>
                      </span>
                      <span className="flex flex-col items-end">
                        <span className="num font-semibold">{formatMoney(s.last!.amountCents)}</span>
                        <Trend last={s.last!} prev={s.prev} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {months.map((ym) => {
            const of = list.filter((b) => b.date.startsWith(ym));
            return (
              <section key={ym}>
                <h2 className="mb-1 flex justify-between text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                  <span>{formatMonth(ym)}</span>
                  <span className="num">{formatMoney(of.reduce((s, b) => s + b.amountCents, 0))}</span>
                </h2>
                <ul className="divide-y divide-border/60">
                  {of.map((b) => (
                    <li key={b.id}>
                      <button type="button" onClick={() => setEditing(b)} className="flex min-h-12 w-full items-center gap-3 py-2 text-left">
                        <span className="min-w-0 flex-1 truncate">
                          {SUPPLY_LABEL[b.supply]}
                          <span className="text-muted">
                            {' '}
                            · {formatDateShort(b.date)}
                            {b.note && ` · ${b.note}`}
                          </span>
                        </span>
                        {!b.paid && <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs text-amber-300">Sin pagar</span>}
                        <span className="num shrink-0">{formatMoney(b.amountCents)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <BillSheet open={adding} history={list} onSubmit={(input) => hogarRepo.addBill(input)} onClose={() => setAdding(false)} />
      <BillSheet
        open={editing !== null}
        bill={editing}
        history={list}
        onSubmit={(input) => hogarRepo.updateBill(editing!.id, input)}
        onDelete={() => {
          setDeleting(editing);
          setEditing(null);
        }}
        onClose={() => setEditing(null)}
      />
      <ConfirmSheet
        open={deleting !== null}
        title="¿Borrar esta factura?"
        message={deleting && `${SUPPLY_LABEL[deleting.supply]} · ${formatDateShort(deleting.date)} · ${formatMoney(deleting.amountCents)}`}
        confirmLabel="Borrar"
        danger
        onConfirm={() => deleting && void hogarRepo.deleteBill(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </Screen>
  );
}
