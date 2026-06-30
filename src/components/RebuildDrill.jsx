import { useEffect, useState } from 'react';
import { randomByte, xorBit } from '../utils/xor';

const BYTE_LENGTH = 8;
const REBUILDS_TO_COMPLETE = 2;
const LABELS = ['D1', 'D2', 'D3', 'P'];

/**
 * Build a fresh round: three random data bytes, the parity byte derived
 * from them, and a randomly chosen drive to mark as failed.
 * @returns {{bytes: string[], failedIndex: number}}
 */
function newRound() {
  const d1 = randomByte(BYTE_LENGTH);
  const d2 = randomByte(BYTE_LENGTH);
  const d3 = randomByte(BYTE_LENGTH);
  const parity = d1
    .split('')
    .map((bit, i) => String(xorBit(xorBit(Number(bit), Number(d2[i])), Number(d3[i]))))
    .join('');
  const failedIndex = Math.floor(Math.random() * 4);
  return { bytes: [d1, d2, d3, parity], failedIndex };
}

/**
 * Stage 3: drive failure and rebuild challenge. One drive in the array
 * (data or parity) is marked as failed. The student reconstructs it,
 * column by column, by XOR-ing the three surviving drives.
 *
 * @param {Object} props
 * @param {(bytes: string[], failedIndex: number, rebuiltSoFar: string, verified: boolean) => void} props.onDriveUpdate
 * @param {() => void} props.onComplete - Called once the student finishes enough rebuilds.
 * @returns {JSX.Element}
 */
export default function RebuildDrill({ onDriveUpdate, onComplete }) {
  const [round, setRound] = useState(newRound);
  const [columnIndex, setColumnIndex] = useState(0);
  const [rebuilt, setRebuilt] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [rebuildsDone, setRebuildsDone] = useState(0);

  const { bytes, failedIndex } = round;
  const survivingIndices = [0, 1, 2, 3].filter((i) => i !== failedIndex);
  const targetByte = bytes[failedIndex];
  const columnComplete = columnIndex >= BYTE_LENGTH;

  useEffect(() => {
    onDriveUpdate(bytes, failedIndex, rebuilt.padEnd(BYTE_LENGTH, '·'), columnComplete);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bytes, failedIndex, rebuilt, columnComplete]);

  /**
   * Handle the student picking 0 or 1 for the current column.
   * @param {string} choice - '0' or '1'.
   */
  function handleChoice(choice) {
    if (columnComplete) return;
    const correctBit = targetByte[columnIndex];
    if (choice === correctBit) {
      setFeedback('correct');
      setRebuilt((r) => r + choice);
      setTimeout(() => {
        setColumnIndex((i) => i + 1);
        setFeedback(null);
      }, 350);
    } else {
      setFeedback('incorrect');
    }
  }

  function handleNextRound() {
    if (rebuildsDone + 1 >= REBUILDS_TO_COMPLETE) {
      onComplete();
      return;
    }
    setRebuildsDone((r) => r + 1);
    setRound(newRound());
    setColumnIndex(0);
    setRebuilt('');
    setFeedback(null);
  }

  return (
    <div className="stage-card">
      <h2>Rebuild challenge</h2>
      <p className="lede">
        Drive <strong>{LABELS[failedIndex]}</strong> has failed and shows as offline in the rack. Rebuild
        it column by column using the {survivingIndices.map((i) => LABELS[i]).join(', ')} drives.
        Rebuild {Math.min(rebuildsDone + 1, REBUILDS_TO_COMPLETE)} of {REBUILDS_TO_COMPLETE}.
      </p>

      <div className="column-drill">
        <div className="bit-columns">
          {Array.from({ length: BYTE_LENGTH }).map((_, i) => {
            const stateClass = i === columnIndex && !columnComplete ? 'current' : i < columnIndex ? 'done' : '';
            return (
              // eslint-disable-next-line react/no-array-index-key
              <div className={`bit-column ${stateClass}`} key={i}>
                {survivingIndices.map((driveIndex) => (
                  <span className="col-bit" key={LABELS[driveIndex]}>
                    {bytes[driveIndex][i]}
                  </span>
                ))}
                <span className="col-divider" />
                <span className={`col-parity ${i < rebuilt.length ? 'correct' : 'unknown'}`}>
                  {i < rebuilt.length ? rebuilt[i] : '?'}
                </span>
              </div>
            );
          })}
        </div>

        {!columnComplete && (
          <div className="entry-row">
            <span>
              Column {columnIndex + 1}: rebuilt bit for {LABELS[failedIndex]} is…
            </span>
            <div className="bit-toggle-group">
              <button type="button" onClick={() => handleChoice('0')} disabled={feedback === 'correct'}>
                0
              </button>
              <button type="button" onClick={() => handleChoice('1')} disabled={feedback === 'correct'}>
                1
              </button>
            </div>
            {feedback === 'correct' && <span className="feedback-banner correct">Correct</span>}
            {feedback === 'incorrect' && <span className="feedback-banner incorrect">Try the other value</span>}
          </div>
        )}

        {columnComplete && (
          <div className="result-panel">
            <div className="result-row">
              <span>Rebuilt drive {LABELS[failedIndex]}</span>
              <span className="value mono">{rebuilt}</span>
            </div>
            <div className="result-row">
              <span>Matches original</span>
              <span className="value mono">{rebuilt === targetByte ? 'Yes, drive restored' : 'Check again'}</span>
            </div>
          </div>
        )}
      </div>

      <button type="button" className="btn btn-primary" onClick={handleNextRound} disabled={!columnComplete}>
        {rebuildsDone + 1 >= REBUILDS_TO_COMPLETE ? 'Finish' : 'Next rebuild'}
      </button>

      <div className="progress-bar">
        <span>Rebuilds completed: {rebuildsDone} / {REBUILDS_TO_COMPLETE}</span>
      </div>
    </div>
  );
}
