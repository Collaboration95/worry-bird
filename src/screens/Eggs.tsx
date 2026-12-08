import { useState } from 'react';
import { Egg } from '../components/Egg';
import type { Props } from './shared';
import { id } from './shared';
export function Eggs({ state, patch, gate }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [scrap, setScrap] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  function move(target: string | null) {
    if (!scrap) return;
    let eggs = state.eggs.map((e) => ({ ...e, scrapIds: e.scrapIds.filter((s) => s !== scrap) }));
    if (target) eggs = eggs.map((e) => (e.id === target ? { ...e, scrapIds: [...e.scrapIds, scrap] } : e));
    else eggs.push({ id: id(), label: 'new egg', scrapIds: [scrap] });
    patch({ eggs: eggs.filter((e) => e.scrapIds.length) });
    setScrap(null);
  }
  return (
    <section className="screen scroll-screen">
      <h1>make them yours</h1>
      <p className="caption">AI suggests. You decide.</p>
      <div className="egg-list">
        {state.eggs.map((egg, i) => (
          <div key={egg.id} className="egg-group">
            {editing === egg.id ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  gate(label, () => {
                    patch({
                      eggs: state.eggs.map((x) =>
                        x.id === egg.id ? { ...x, label: label.trim() || x.label } : x,
                      ),
                    });
                    setEditing(null);
                  });
                }}
              >
                <input
                  autoFocus
                  aria-label="egg label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setEditing(null);
                  }}
                />
                <button>save</button>
              </form>
            ) : (
              <div className="egg-line">
                <Egg
                  label={egg.label}
                  count={egg.scrapIds.length}
                  onClick={() => setOpen(open === egg.id ? null : egg.id)}
                  testId={`egg-${i}`}
                />
                <button
                  className="pencil"
                  aria-label={`rename ${egg.label}`}
                  data-testid={`egg-rename-${i}`}
                  onClick={() => {
                    setEditing(egg.id);
                    setLabel(egg.label);
                  }}
                >
                  ✎
                </button>
              </div>
            )}
            {egg.streak && egg.streak >= 3 ? (
              <button
                className="text-button"
                data-testid="bridge-open"
                onClick={() => patch({ screen: 'bridge' })}
              >
                day {egg.streak} · talk to someone
              </button>
            ) : null}
            {open === egg.id && (
              <div className="chips">
                {egg.scrapIds.map((sid) => {
                  const item = state.scraps.find((s) => s.id === sid);
                  return (
                    item && (
                      <button key={sid} data-testid={`scrap-${sid}`} onClick={() => setScrap(sid)}>
                        {item.text}
                      </button>
                    )
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
      {scrap && (
        <div className="move-scrap">
          <p>move this scrap to…</p>
          {state.eggs
            .filter((e) => !e.scrapIds.includes(scrap))
            .map((e) => (
              <button key={e.id} onClick={() => move(e.id)}>
                {e.label}
              </button>
            ))}
          <button onClick={() => move(null)}>new egg</button>
          <button onClick={() => setScrap(null)}>cancel</button>
        </div>
      )}
      <button
        className="primary bottom-action"
        data-testid="eggs-next"
        onClick={() => patch({ screen: 'move' })}
      >
        next
      </button>
      <button className="text-button" onClick={() => patch({ screen: 'bridge' })}>
        too heavy?
      </button>
    </section>
  );
}
