/**
 * Renders the four drive bays (D1, D2, D3, P) as a small hardware rack.
 * This is the persistent visual anchor that ties the abstract bit maths
 * back to physical RAID 5 hardware.
 *
 * @param {Object} props
 * @param {{label: string, bits: string, role: 'data'|'parity'}[]} props.drives - Drive state.
 * @param {number|null} props.activeIndex - Index of the drive currently mid-calculation, or null.
 * @param {number|null} props.failedIndex - Index of the drive marked as failed, or null.
 * @param {number|null} props.verifiedIndex - Index of the drive just confirmed correct, or null.
 * @returns {JSX.Element}
 */
export default function DriveRack({ drives, activeIndex = null, failedIndex = null, verifiedIndex = null }) {
  return (
    <aside className="drive-rack">
      <h2>Drive rack</h2>
      {drives.map((drive, index) => {
        const classes = [
          'drive-bay',
          drive.role === 'parity' ? 'role-parity' : '',
          index === activeIndex ? 'active' : '',
          index === failedIndex ? 'failed' : '',
          index === verifiedIndex ? 'verified' : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <div className={classes} key={drive.label}>
            <span className="bay-label">{drive.label}</span>
            <span className="bay-bits">
              {drive.bits.split('').map((bit, bitIndex) => (
                // eslint-disable-next-line react/no-array-index-key
                <span className={`bit-chip${bit === '1' ? ' set' : ''}`} key={bitIndex}>
                  {bit}
                </span>
              ))}
            </span>
            <span className="activity-led" />
          </div>
        );
      })}
    </aside>
  );
}
