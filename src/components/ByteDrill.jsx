import { useEffect, useState } from 'react';
import { binaryToHex, randomByte, xorBit } from '../utils/xor';

const BYTE_LENGTH = 8;
const BYTES_TO_COMPLETE = 2;

/**
 * Generate a fresh round of three random 8-bit data bytes.
 * @returns {string[]} Three binary strings, 8 bits each.
 */
function newRound() {
  return [randomByte(BYTE_LENGTH), randomByte(BYTE_LENGTH), randomByte(BYTE_LENGTH)];
}

/**
 * Stage 2: byte-level XOR drill. Three 8-bit data drives are shown side by
 * side as bit columns. The student works through each column left to right,
 * gets immediate feedback per bit, and builds up the full parity byte.
 *
 * @param {Object} props
 * @param {(bytes: string[], parityProgress: string) => void} props.onDriveUpdate - Pushes current state to the drive rack.
 * @param {() => void} props.onComplete - Called once the student finishes enough bytes.
 * @returns {JSX.Element}
 */
export default function ByteDrill({ onDriveUpdate, onComplete }) {
  const [bytes, setBytes] = useState(newRound);
  const [columnIndex, setColumnIndex] = useState(0);
  const [computedParity, setComputedParity] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [bytesDone, setBytesDone] = useState(0);

  const correctFullParity = bytes
    .reduce((acc, byte) => acc.split('').map((b, i) => String(xorBit(Number(b), Number(byte[i])))).join(''), '0'.repeat(BYTE_LENGTH));

  useEffect(() => {
    onDriveUpdate(bytes, computedParity.padEnd(BYTE_LENGTH, '·'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bytes, computedParity]);

  const columnComplete = columnIndex >= BYTE_LENGTH;
  const correctBitForColumn = correctFullParity[columnIndex];

  /**
   * Handle the student picking 0 or 1 for the current column's parity bit.
   * @param {string} choice - '0' or '1'.
   */
  function handleChoice(choice) {
    if (columnComplete) return;
    if (choice === correctBitForColumn) {
      setFeedback('correct');
      setComputedParity((p) => p + choice);
      setTimeout(() => {
        setColumnIndex((i) => i + 1);
        setFeedback(null);
      }, 350);
    } else {
      setFeedback('incorrect');
    }
  }

  function handleNextByte() {
    if (bytesDone + 1 >= BYTES_TO_COMPLETE) {
      onComplete();
      return;
    }
    setBytesDone((b) => b + 1);
    setBytes(newRound());
    setColumnIndex(0);
    setComputedParity('');
    setFeedback(null);
  }

  return (
    <div className="stage-card">
      <h2>Byte drill</h2>
      <p className="lede">
        Same idea, eight times over. Work through each bit column left to
        right. Byte {Math.min(bytesDone + 1, BYTES_TO_COMPLETE)} of {BYTES_TO_COMPLETE}.
      </p>

      <div className="column-drill">
        <div className="bit-columns">
          {Array.from({ length: BYTE_LENGTH }).map((_, i) => {
            const stateClass = i === columnIndex && !columnComplete ? 'current' : i < columnIndex ? 'done' : '';
            return (
              // eslint-disable-next-line react/no-array-index-key
              <div className={`bit-column ${stateClass}`} key={i}>
                <span className="col-bit">{bytes[0][i]}</span>
                <span className="col-bit">{bytes[1][i]}</span>
                <span className="col-bit">{bytes[2][i]}</span>
                <span className="col-divider" />
                <span className={`col-parity ${i < computedParity.length ? 'correct' : 'unknown'}`}>
                  {i < computedParity.length ? computedParity[i] : '?'}
                </span>
              </div>
            );
          })}
        </div>

        {!columnComplete && (
          <div className="entry-row">
            <span>Column {columnIndex + 1}: parity bit is…</span>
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
              <span>Parity byte (binary)</span>
              <span className="value mono">{computedParity}</span>
            </div>
            <div className="result-row">
              <span>Parity byte (hex)</span>
              <span className="value mono">0x{binaryToHex(computedParity)}</span>
            </div>
          </div>
        )}
      </div>

      <button type="button" className="btn btn-primary" onClick={handleNextByte} disabled={!columnComplete}>
        {bytesDone + 1 >= BYTES_TO_COMPLETE ? 'Continue to the rebuild challenge →' : 'Next byte'}
      </button>

      <div className="progress-bar">
        <span>Bytes completed: {bytesDone} / {BYTES_TO_COMPLETE}</span>
      </div>
    </div>
  );
}
