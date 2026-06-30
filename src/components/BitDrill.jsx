import { useEffect, useState } from 'react';
import { randomBit, xorBits } from '../utils/xor';

const ROUNDS_TO_COMPLETE = 8;

/**
 * Generate a fresh round of three random data bits.
 * @returns {number[]} Three random bits.
 */
function newRound() {
  return [randomBit(), randomBit(), randomBit()];
}

/**
 * Stage 1: single-bit XOR drill. Three data bits are shown, the student
 * picks the resulting parity bit, and gets immediate feedback before
 * moving on to the next round.
 *
 * @param {Object} props
 * @param {(bits: number[]) => void} props.onDriveUpdate - Pushes current bits up to the drive rack.
 * @param {() => void} props.onComplete - Called once the student finishes enough rounds.
 * @returns {JSX.Element}
 */
export default function BitDrill({ onDriveUpdate, onComplete }) {
  const [bits, setBits] = useState(newRound);
  const [answer, setAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [streak, setStreak] = useState(0);
  const [roundsDone, setRoundsDone] = useState(0);

  useEffect(() => {
    onDriveUpdate(bits);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bits]);

  const correctParity = xorBits(bits);
  const finished = roundsDone >= ROUNDS_TO_COMPLETE;

  /**
   * Handle the student picking 0 or 1 as the parity bit.
   * @param {number} choice - The chosen bit, 0 or 1.
   */
  function handleChoice(choice) {
    if (feedback === 'correct') return;
    setAnswer(choice);
    if (choice === correctParity) {
      setFeedback('correct');
      setStreak((s) => s + 1);
      setRoundsDone((r) => r + 1);
    } else {
      setFeedback('incorrect');
      setStreak(0);
    }
  }

  function handleNext() {
    if (roundsDone >= ROUNDS_TO_COMPLETE) {
      onComplete();
      return;
    }
    setBits(newRound());
    setAnswer(null);
    setFeedback(null);
  }

  return (
    <div className="stage-card">
      <h2>Bit drill</h2>
      <p className="lede">
        Three data drives, one bit each. XOR them together to find the parity
        bit. Round {Math.min(roundsDone + 1, ROUNDS_TO_COMPLETE)} of {ROUNDS_TO_COMPLETE}.
      </p>

      <table className="truth-table">
        <thead>
          <tr>
            <th>D1</th>
            <th>D2</th>
            <th>D3</th>
            <th>P</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{bits[0]}</td>
            <td>{bits[1]}</td>
            <td>{bits[2]}</td>
            <td>?</td>
          </tr>
        </tbody>
      </table>

      <div className="entry-row">
        <span>Your answer:</span>
        <div className="bit-toggle-group">
          <button
            type="button"
            className={answer === 0 ? 'selected' : ''}
            onClick={() => handleChoice(0)}
            disabled={feedback === 'correct'}
          >
            0
          </button>
          <button
            type="button"
            className={answer === 1 ? 'selected' : ''}
            onClick={() => handleChoice(1)}
            disabled={feedback === 'correct'}
          >
            1
          </button>
        </div>

        {feedback === 'correct' && (
          <span className="feedback-banner correct">Correct. That is the parity bit.</span>
        )}
        {feedback === 'incorrect' && (
          <span className="feedback-banner incorrect">Not quite, try the other value.</span>
        )}
      </div>

      <button type="button" className="btn btn-primary" onClick={handleNext} disabled={feedback !== 'correct'}>
        {finished ? 'Continue to the byte drill →' : 'Next round'}
      </button>

      <div className="progress-bar">
        <span>Rounds completed: {roundsDone} / {ROUNDS_TO_COMPLETE}</span>
        <span>
          Current streak: <span className="streak">{streak}</span>
        </span>
      </div>
    </div>
  );
}
