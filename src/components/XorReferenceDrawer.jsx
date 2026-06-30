import { useEffect, useState } from 'react';

/**
 * A slide-in drawer, anchored to the right edge of the screen, that shows
 * the XOR truth table as a quick reference. Manages its own open/closed
 * state and renders its own trigger button, so it can be dropped in
 * anywhere in the component tree with no extra wiring.
 *
 * Closes on Escape or by clicking the backdrop, for keyboard and mouse use.
 *
 * @returns {JSX.Element}
 */
export default function XorReferenceDrawer() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    /**
     * Close the drawer when Escape is pressed.
     * @param {KeyboardEvent} event - The keydown event.
     */
    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        className="xor-drawer-trigger"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        XOR table
      </button>

      {isOpen && (
        <button
          type="button"
          className="xor-drawer-backdrop"
          aria-label="Close XOR reference"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`xor-drawer${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-label="XOR quick reference"
        aria-hidden={!isOpen}
      >
        <div className="xor-drawer-header">
          <h2>XOR quick reference</h2>
          <button
            type="button"
            className="xor-drawer-close"
            onClick={() => setIsOpen(false)}
            aria-label="Close XOR reference"
          >
            ×
          </button>
        </div>

        <p>
          XOR returns <strong>1</strong> when the two bits are different, and{' '}
          <strong>0</strong> when they are the same.
        </p>

        <table className="truth-table">
          <thead>
            <tr>
              <th>A</th>
              <th>B</th>
              <th>A XOR B</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>0</td>
              <td>0</td>
              <td className="result-0">0</td>
            </tr>
            <tr>
              <td>0</td>
              <td>1</td>
              <td className="result-1">1</td>
            </tr>
            <tr>
              <td>1</td>
              <td>0</td>
              <td className="result-1">1</td>
            </tr>
            <tr>
              <td>1</td>
              <td>1</td>
              <td className="result-0">0</td>
            </tr>
          </tbody>
        </table>

        <div className="callout">
          <p>
            <strong>Three or more bits:</strong> XOR them in pairs, in any
            order. The result is the same either way.
          </p>
          <p>1 XOR 0 XOR 1 → (1 XOR 0) XOR 1 → 1 XOR 1 → 0</p>
        </div>

        <div className="callout">
          <p>
            <strong>Recovering a missing value:</strong> if you know any three
            of the four values in a RAID 5 column, XOR them together to find
            the fourth.
          </p>
          <p>D1 XOR D2 XOR D3 XOR P always equals 0</p>
        </div>
      </aside>
    </>
  );
}
