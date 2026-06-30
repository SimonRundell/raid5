/**
 * Learn stage: explains XOR and how RAID 5 uses it for parity and recovery,
 * before the student moves on to the drills.
 *
 * @param {Object} props
 * @param {() => void} props.onContinue - Called when the student is ready to start drilling.
 * @returns {JSX.Element}
 */
export default function LearnStage({ onContinue }) {
  return (
    <div className="stage-card">
      <h2>What XOR has to do with rebuilding a drive</h2>
      <p className="lede">
        RAID 5 spreads data across several drives and adds one extra drive worth of
        parity information. That parity is not a copy of the data. It is the result
        of XOR-ing the data together, bit by bit. If one drive fails, the missing
        bits can be worked out again by XOR-ing everything that is left, including
        the parity drive.
      </p>

      <h3>The XOR rule</h3>
      <p>
        XOR (exclusive OR) compares two bits and returns <strong>1</strong> when
        they are different, and <strong>0</strong> when they are the same.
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

      <h3>From two drives to three</h3>
      <p>
        A RAID 5 array with three data drives works the same way, just with three
        bits going in instead of two. XOR them in any order and the result is the
        same, because XOR is both commutative and associative. That result becomes
        the parity bit, stored on the parity drive.
      </p>

      <div className="callout">
        <p>
          <strong>D1 = 1, D2 = 0, D3 = 1</strong>
        </p>
        <p>
          1 XOR 0 = 1, then 1 XOR 1 = 0. So the parity bit stored for this column
          is <strong>0</strong>.
        </p>
      </div>

      <h3>Why this lets you rebuild a drive</h3>
      <p>
        XOR has a useful property: if you know any three of the four values in a
        column (three data bits and the parity bit, in any combination), you can
        always recover the fourth by XOR-ing the rest together. Lose D2 in the
        example above? XOR D1, D3 and P together, and D2 falls straight out: 1 XOR
        1 XOR 0 = 0, which is exactly what D2 was.
      </p>
      <p>
        This is the whole trick behind RAID 5 recovery. No backup of the missing
        drive is needed, just the surviving drives and a column of XOR sums. The
        next stages build up that skill: first on single bits, then across a full
        byte, and finally by rebuilding a failed drive from scratch.
      </p>

      <button type="button" className="btn btn-primary" onClick={onContinue}>
        Start the bit drill →
      </button>
    </div>
  );
}
