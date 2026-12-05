import { PhoneOffIcon, ShieldCheckIcon } from './Icons.jsx';

export function Header({ onJumpToQuickAction }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <ShieldCheckIcon className="brand-icon" />
          </div>
          <div>
            <p className="brand-name">PauseCheck</p>
            <p className="brand-tagline">Stop. Verify. Then act.</p>
          </div>
        </div>

        <a href="#quick-action-panel" className="header-help-link" onClick={onJumpToQuickAction}>
          <PhoneOffIcon className="btn-icon" />
          <span>On a suspicious call?</span>
        </a>
      </div>
    </header>
  );
}
