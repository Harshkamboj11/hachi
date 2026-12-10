// ============================================================
// Skills screen: "The library"   route /skills
// Source: prototype lines 800–844 (markup), 2106–2107 (handlers),
//         2320–2325 (renderVals)
// ============================================================

import { useEffect } from 'react';
import { useStore } from '../../lib/store/store';
import { Icon } from '../../components/icons/Icon';
import { loadSkills, loadKennel } from '../../lib/data/domains/skills';
import { OgExplainer } from '../../components/ui/OgExplainer';
import { KennelCard } from './components/KennelCard';
import { SkillCard } from './components/SkillCard';

export function Skills() {
  const skills = useStore((s) => s.skills);
  const kennel = useStore((s) => s.kennel);
  const operator = useStore((s) => s.operator);
  const openKennelBrowse = useStore((s) => s.openKennelBrowse);

  useEffect(() => {
    void loadSkills();
    void loadKennel();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* ---- top bar ---- */}
      <div
        className="hachi-skills-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '0 32px',
          height: 68,
          flexShrink: 0,
          borderBottom: '0.5px solid var(--hachi-line)',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 500,
            fontSize: 22,
            lineHeight: '26px',
          }}
        >
          The library
        </h1>
        <span style={{ fontSize: 13, color: 'var(--hachi-muted)' }}>what Hachi can do</span>
        <div style={{ flex: 1 }} />
        {/* Browse the kennel: wired to openKennelBrowse */}
        <button
          className="hachi-browse-kennel-btn"
          onClick={openKennelBrowse}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            height: 38,
            padding: '0 14px',
            borderRadius: 10,
            border: '1px solid var(--hachi-trust)',
            color: 'var(--hachi-trust)',
            font: '500 13px var(--font-body)',
            cursor: 'pointer',
            transition: 'background var(--dur-fast) var(--ease)',
          }}
          aria-label="Browse the kennel"
        >
          <Icon name="skills" size={15} />
          Browse the kennel
        </button>
      </div>

      {/* ---- scrollable body ---- */}
      <div
        className="hachi-scroll hachi-skills-body"
        style={{ flex: 1, overflow: 'auto', padding: '24px 32px 64px' }}
      >
        <div
          style={{
            maxWidth: 880,
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 26,
          }}
        >
          {/* E6-T1: .og explainer panel (dismissible, localStorage) */}
          <OgExplainer
            headline="What is a .og skill file?"
            body={
              <>
                Skills are stored as{' '}
                <code
                  style={{
                    fontFamily: 'var(--font-mono)',
                    background: 'var(--hachi-cream)',
                    padding: '1px 5px',
                    borderRadius: 4,
                  }}
                >
                  .og
                </code>{' '}
                (ObjectGraph) files. Hachi reads them in three passes (first a short routing index,
                then summaries, then full content only when needed), so it uses far fewer tokens
                than loading a whole document. You can browse, add, and remove skills from the
                kennel below.
              </>
            }
          />

          {/* ---- Installed section ---- */}
          <section>
            <h2
              style={{
                margin: '0 0 12px',
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize: 15,
                color: 'var(--hachi-muted)',
              }}
            >
              Installed
            </h2>

            {skills.length === 0 ? (
              /* empty state */
              <div
                style={{
                  background: 'var(--hachi-surface)',
                  border: '0.5px solid var(--hachi-line)',
                  borderRadius: 14,
                  padding: '32px 24px',
                  textAlign: 'center',
                  color: 'var(--hachi-muted)',
                  fontSize: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <span>No skills installed yet.</span>
                <button
                  type="button"
                  className="hachi-browse-kennel-btn"
                  onClick={openKennelBrowse}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 36,
                    padding: '0 16px',
                    borderRadius: 8,
                    background: 'var(--hachi-brand)',
                    color: 'var(--hachi-canvas)',
                    border: 'none',
                    cursor: 'pointer',
                    font: 'inherit',
                    fontSize: 14,
                    fontWeight: 500,
                  }}
                >
                  Browse the kennel
                </button>
              </div>
            ) : (
              <div
                className="hachi-skills-installed-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                }}
              >
                {skills.map((sk) => (
                  <SkillCard key={sk.id} sk={sk} operator={operator} />
                ))}
              </div>
            )}
          </section>

          {/* Only render "From the kennel" section when there are items */}
          {kennel.length > 0 && (
            <section>
              <h2
                style={{
                  margin: '0 0 12px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 500,
                  fontSize: 15,
                  color: 'var(--hachi-muted)',
                }}
              >
                From the kennel
              </h2>
              <div
                className="hachi-skills-kennel-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  gap: 12,
                }}
              >
                {kennel.map((k) => (
                  <KennelCard key={k.id} k={k} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
