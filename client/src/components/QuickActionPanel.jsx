import { PhoneOffIcon } from './Icons.jsx';

const CALL_SAFETY_STEPS = [
  {
    id: 'no-money',
    title: 'Do not transfer any money',
    detail:
      'Never send a "verification deposit", clearance fee, or transfer to a "safe custody" account.',
  },
  {
    id: 'no-codes',
    title: 'Never share OTPs, PINs, or passwords',
    detail:
      'Banks, police, and couriers never ask for your OTP, UPI PIN, ATM PIN, CVV, or Aadhaar OTP.',
  },
  {
    id: 'hang-up',
    title: 'Hang up if rushed or told to keep it secret',
    detail:
      'Real officers do not conduct "digital arrests" on video calls or forbid you from talking to family.',
  },
  {
    id: 'verify-independently',
    title: 'Verify using an official number you look up',
    detail:
      'Call the number printed on the back of your bank card or on the official website—never the caller’s number.',
  },
  {
    id: 'ask-trusted',
    title: 'Ask a trusted family member or friend',
    detail:
      'Step away, take a breath, and show the message or explain the call to someone you trust first.',
  },
];

export function QuickActionPanel({ panelRef }) {
  return (
    <aside
      id="quick-action-panel"
      ref={panelRef}
      tabIndex={-1}
      className="card quick-action-card"
      aria-labelledby="quick-action-heading"
    >
      <div className="quick-action-header">
        <span className="quick-badge">
          <PhoneOffIcon className="badge-icon" />
          <span>Live Call Safety</span>
        </span>
        <h2 id="quick-action-heading" className="panel-title">
          If you are on a suspicious call right now
        </h2>
        <p className="panel-subtitle">
          It is always okay to put the phone down. Real officials will never punish you for hanging
          up to check.
        </p>
      </div>

      <ol className="safety-checklist">
        {CALL_SAFETY_STEPS.map((item, index) => (
          <li key={item.id} className="safety-item">
            <span className="step-number" aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <p className="safety-item-title">{item.title}</p>
              <p className="safety-item-detail">{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="helpline-box">
        <p className="helpline-title">Already shared details or sent money?</p>
        <p className="helpline-text">
          Contact your bank immediately to block your card/account. You can report suspected
          financial cyber fraud via the official portal <strong>cybercrime.gov.in</strong> or by
          calling India’s national helpline <strong>1930</strong>. PauseCheck does not file reports
          on your behalf.
        </p>
      </div>
    </aside>
  );
}
