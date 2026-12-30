import { useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { Button } from '@/core/components/Button';
import { PersonPicker } from '@/core/components/Person';
import { Sheet } from '@/core/components/Sheet';
import { PERSON_LABEL, useDevicePerson, type Person } from '@/core/lib/person';
import { disablePush, enablePush, usePushState } from '@/core/push/push';
import { useSyncStatus } from '@/core/sync/hooks';

/** Ajustes → Notificaciones: avisos en este móvil cuando la otra persona añade algo a la wishlist. */
export function NotificationsSection() {
  const push = usePushState();
  const signedIn = useSyncStatus().state !== 'signed-out';
  const person = useDevicePerson();
  const [choosing, setChoosing] = useState(false);
  const [chosen, setChosen] = useState<Person>(person);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const on = signedIn && push === 'on';
  const other = PERSON_LABEL[person === 'me' ? 'partner' : 'me'];
  const Icon = on ? Bell : BellOff;

  return (
    <section className="rounded-2xl border border-border/60 bg-surface p-4">
      <h2 className="flex items-center gap-2 font-semibold">
        <Icon className={`size-5 ${on ? 'text-accent' : 'text-muted'}`} /> Notificaciones
      </h2>
      <p className="mt-1 text-sm text-muted">
        {!signedIn
          ? 'Inicia sesión para recibir avisos cuando se añada algo a la wishlist.'
          : push === 'unsupported'
            ? 'Este navegador no admite notificaciones. Prueba con la app instalada.'
            : push === 'blocked'
              ? 'Las notificaciones están bloqueadas. Permítelas para Mi casa en los ajustes del móvil y vuelve aquí.'
              : on
                ? `Activadas. Este móvil avisa a ${PERSON_LABEL[person]} cuando ${other} añade algo a la wishlist.`
                : 'Recibe un aviso en este móvil cuando la otra persona añada algo a la wishlist, aunque la app esté cerrada.'}
      </p>
      {signedIn && (push === 'on' || push === 'off') && (
        <div className="mt-4">
          {on ? (
            <Button block variant="secondary" disabled={busy} onClick={() => void run(disablePush)}>
              <BellOff className="size-4" /> Desactivar
            </Button>
          ) : (
            <Button
              size="lg"
              block
              disabled={busy}
              onClick={() => {
                setChosen(person);
                setChoosing(true);
              }}
            >
              <Bell className="size-5" /> {busy ? 'Activando…' : 'Activar notificaciones'}
            </Button>
          )}
        </div>
      )}
      {error && <p className="mt-3 rounded-xl bg-danger/15 px-3 py-2 text-sm text-danger">{error}</p>}

      <Sheet open={choosing} title="Activar notificaciones" onClose={() => setChoosing(false)}>
        <div className="space-y-4">
          <PersonPicker label="¿Quién usa este dispositivo?" value={chosen} onChange={setChosen} />
          <p className="text-sm text-muted">Compruébalo bien: así sabemos a quién avisar. Después, acepta el permiso.</p>
          <Button
            size="lg"
            block
            onClick={() => {
              setChoosing(false);
              void run(() => enablePush(chosen));
            }}
          >
            Activar para {PERSON_LABEL[chosen]}
          </Button>
        </div>
      </Sheet>
    </section>
  );
}
