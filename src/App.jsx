import { useEffect, useMemo, useState } from 'react';
import DriveRack from './components/DriveRack';
import LearnStage from './components/LearnStage';
import BitDrill from './components/BitDrill';
import ByteDrill from './components/ByteDrill';
import RebuildDrill from './components/RebuildDrill';
import XorReferenceDrawer from './components/XorReferenceDrawer';
import CMFloatAd from './CMFloatAd';

const STORAGE_KEY = 'raid5-xor-trainer-progress';

const STAGES = [
  { id: 'learn', label: 'Learn' },
  { id: 'bit', label: 'Bit drill' },
  { id: 'byte', label: 'Byte drill' },
  { id: 'rebuild', label: 'Rebuild' },
];

/**
 * Read saved progress (which stages are complete) from localStorage.
 * @returns {Record<string, boolean>}
 */
function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const EXAMPLE_RACK = [
  { label: 'D1', bits: '1', role: 'data' },
  { label: 'D2', bits: '0', role: 'data' },
  { label: 'D3', bits: '1', role: 'data' },
  { label: 'P', bits: '0', role: 'parity' },
];

/**
 * Root application component for the RAID 5 parity trainer.
 * @returns {JSX.Element}
 */
export default function App() {
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(loadProgress);
  const [rackData, setRackData] = useState(EXAMPLE_RACK);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const currentStageId = STAGES[stageIndex]?.id;

  /**
   * Mark the current stage complete and move to the next one.
   */
  function completeStage() {
    setProgress((p) => ({ ...p, [currentStageId]: true }));
    setStageIndex((i) => Math.min(i + 1, STAGES.length));
  }

  /**
   * Jump to a given stage, only allowed for stages already unlocked.
   * @param {number} index - Target stage index.
   */
  function goToStage(index) {
    const unlocked = index === 0 || progress[STAGES[index - 1]?.id];
    if (unlocked) setStageIndex(index);
  }

  function resetProgress() {
    window.localStorage.removeItem(STORAGE_KEY);
    setProgress({});
    setStageIndex(0);
    setRackData(EXAMPLE_RACK);
  }

  const allComplete = STAGES.every((s) => progress[s.id]);

  const rack = useMemo(
    () => (
      <DriveRack
        drives={rackData.drives ?? rackData}
        activeIndex={rackData.activeIndex ?? null}
        failedIndex={rackData.failedIndex ?? null}
        verifiedIndex={rackData.verifiedIndex ?? null}
      />
    ),
    [rackData]
  );

  return (
    <div className="app">
      <XorReferenceDrawer />
      <header className="app-header">
        <span className="eyebrow">XOR drill</span>
        <h1>RAID 5 Parity Trainer</h1>
        <img src="/favicon.png" alt="RAID 5 Parity Trainer" className="logo" />
        <p className="subtitle">
          Learn how RAID 5 calculates parity with XOR, practise it on real bits
          and bytes, then simulate rebuilding a failed drive from what is left.
        </p>
      </header>

      <nav className="stage-nav">
        {STAGES.map((stage, index) => {
          const unlocked = index === 0 || progress[STAGES[index - 1].id];
          const classes = [
            index === stageIndex ? 'active' : '',
            progress[stage.id] ? 'complete' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              type="button"
              key={stage.id}
              className={classes}
              disabled={!unlocked}
              onClick={() => goToStage(index)}
            >
              <span className="stage-num">{index + 1}</span>
              {stage.label}
            </button>
          );
        })}
      </nav>

      <div className="workspace">
        {rack}

        {currentStageId === 'learn' && (
          <LearnStage onContinue={completeStage} />
        )}

        {currentStageId === 'bit' && (
          <BitDrill
            onDriveUpdate={(bits) =>
              setRackData({
                drives: [
                  { label: 'D1', bits: String(bits[0]), role: 'data' },
                  { label: 'D2', bits: String(bits[1]), role: 'data' },
                  { label: 'D3', bits: String(bits[2]), role: 'data' },
                  { label: 'P', bits: '?', role: 'parity' },
                ],
                activeIndex: 3,
              })
            }
            onComplete={completeStage}
          />
        )}

        {currentStageId === 'byte' && (
          <ByteDrill
            onDriveUpdate={(bytes, parityProgress) =>
              setRackData({
                drives: [
                  { label: 'D1', bits: bytes[0], role: 'data' },
                  { label: 'D2', bits: bytes[1], role: 'data' },
                  { label: 'D3', bits: bytes[2], role: 'data' },
                  { label: 'P', bits: parityProgress, role: 'parity' },
                ],
                activeIndex: 3,
              })
            }
            onComplete={completeStage}
          />
        )}

        {currentStageId === 'rebuild' && (
          <RebuildDrill
            onDriveUpdate={(bytes, failedIndex, rebuiltSoFar, verified) =>
              setRackData({
                drives: [
                  { label: 'D1', bits: failedIndex === 0 ? rebuiltSoFar : bytes[0], role: 'data' },
                  { label: 'D2', bits: failedIndex === 1 ? rebuiltSoFar : bytes[1], role: 'data' },
                  { label: 'D3', bits: failedIndex === 2 ? rebuiltSoFar : bytes[2], role: 'data' },
                  { label: 'P', bits: failedIndex === 3 ? rebuiltSoFar : bytes[3], role: 'parity' },
                ],
                failedIndex: verified ? null : failedIndex,
                verifiedIndex: verified ? failedIndex : null,
              })
            }
            onComplete={completeStage}
          />
        )}

        {allComplete && stageIndex >= STAGES.length && (
          <div className="stage-card">
            <h2>All stages complete</h2>
            <p className="lede">
              You have calculated parity bit by bit, worked through a full byte,
              and rebuilt a failed drive from the survivors. That is the core
              skill behind RAID 5 recovery.
            </p>
            <button type="button" className="btn btn-primary" onClick={resetProgress}>
              Reset and start again
            </button>
          </div>
        )}
      </div>
      <CMFloatAd bgcolor="#f4f6f8"/>
    </div>
  );
}
