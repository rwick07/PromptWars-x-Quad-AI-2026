/**
 * Actionable, plain-English recommendations mapped to detected manipulation categories.
 * Written for frightened, elderly, student, or non-technical users.
 */

const ACTION_BY_CATEGORY = {
  authority: {
    title: 'Hang up — real police and courts do not conduct "digital arrests"',
    description:
      'Indian police, CBI, ED, RBI, and courts never arrest or interrogate people over WhatsApp or Skype video calls, and never ask for money to prove innocence.',
    priority: 'IMMEDIATE',
  },
  deepfake: {
    title: 'Do not trust video uniforms or caller ID alone',
    description:
      'Caller ID, profile photos, uniforms on video, and even short voice clips can be faked. End the video call and verify independently.',
    priority: 'IMMEDIATE',
  },
  secrecy: {
    title: 'Break the secrecy immediately and talk to someone you trust',
    description:
      'Only scammers tell you to hide a call from family, friends, or your bank. Put the phone down and speak with a trusted family member or friend right now.',
    priority: 'IMMEDIATE',
  },
  financial: {
    title: 'Do not transfer any money or pay a "verification" fee',
    description:
      'Stop any UPI, NEFT, RTGS, gift card, or deposit payment. No genuine authority or courier needs you to move money into a "safe" or "verification" account.',
    priority: 'IMMEDIATE',
  },
  credentials: {
    title: 'Never share OTPs, PINs, passwords, CVV, or Aadhaar OTP',
    description:
      'Banks and government departments already know their systems and never ask you to read out an OTP, enter your UPI PIN to receive money, or verify KYC on a phone call.',
    priority: 'IMMEDIATE',
  },
  link_app: {
    title: 'Do not click the link or install AnyDesk / APK apps',
    description:
      'Remote-access apps and unknown APK downloads can let someone view your screen and drain your bank account. If you already installed one, disconnect the internet and uninstall it.',
    priority: 'IMMEDIATE',
  },
  family: {
    title: 'Verify by calling your loved one on their saved phone number',
    description:
      'Do not send money to a "new number" or a friend\'s UPI ID. Hang up and call the number already saved in your contacts—or ask a question only they would know.',
    priority: 'IMMEDIATE',
  },
  threat: {
    title: "Pause despite the threat — fear is the scammer's main tool",
    description:
      'Scammers threaten immediate arrest, SIM disconnection, or frozen accounts so you panic. Real legal notices arrive through official procedures, not sudden threats to pay now.',
    priority: 'IMMEDIATE',
  },
  urgency: {
    title: 'Refuse the artificial deadline and take 10 minutes to pause',
    description:
      'Urgent "act in 30 minutes or lose your account" countdowns exist to stop you from checking. Real institutions allow you to call back via official channels.',
    priority: 'RECOMMENDED',
  },
};

const BANK_AND_REPORTING_ACTION = {
  title: 'If you already shared details or sent money, act right away',
  description:
    "Call your bank's official helpline printed on the back of your debit/credit card to freeze your account, and report suspected financial cyber fraud via the official portal cybercrime.gov.in or national helpline 1930.",
  priority: 'RECOMMENDED',
};

const INDEPENDENT_VERIFY_ACTION = {
  title: 'Verify only through an official number you look up yourself',
  description:
    'Never call back numbers given inside the suspicious message. Use the official website, bank app, or customer care number printed on your card.',
  priority: 'RECOMMENDED',
};

const LOW_RISK_ACTIONS = [
  {
    title: 'Stay cautious and verify before taking any unexpected action',
    description:
      'Even when no strong scam pressure is detected, never share OTPs, PINs, or passwords with anyone. If the message asks for money or account details later, stop and check independently.',
    priority: 'RECOMMENDED',
  },
  {
    title: 'Use official apps or saved contacts to confirm',
    description:
      'If this message came from a bank, courier, or person you know, check directly inside their official app or call their saved number.',
    priority: 'RECOMMENDED',
  },
];

function collectSignalActions(detectedSignals, maxCount) {
  const actions = [];
  const seenTitles = new Set();

  for (const signal of detectedSignals) {
    const template = ACTION_BY_CATEGORY[signal.category];
    if (template && !seenTitles.has(template.title)) {
      seenTitles.add(template.title);
      actions.push(template);
      if (actions.length >= maxCount) break;
    }
  }

  return actions;
}

/**
 * Build an ordered, deduplicated list of recommendations based on risk level and detected signals.
 * Always reserves room for independent verification and bank/1930 reporting on high-stakes scams.
 */
export function buildRecommendations(riskLevel, detectedSignals) {
  if (riskLevel === 'LOW' && detectedSignals.length === 0) {
    return LOW_RISK_ACTIONS.map((item, idx) => ({ ...item, step: idx + 1 }));
  }

  const hasHighStakesSignal = detectedSignals.some((signal) =>
    ['financial', 'credentials', 'link_app', 'authority', 'family'].includes(signal.category)
  );
  const needsUrgentReporting =
    riskLevel === 'HIGH' || riskLevel === 'CRITICAL' || hasHighStakesSignal;

  const signalActions = collectSignalActions(detectedSignals, needsUrgentReporting ? 4 : 5);
  if (signalActions.length === 0) {
    return LOW_RISK_ACTIONS.map((item, idx) => ({ ...item, step: idx + 1 }));
  }

  const combined = needsUrgentReporting
    ? [...signalActions, INDEPENDENT_VERIFY_ACTION, BANK_AND_REPORTING_ACTION]
    : [...signalActions, INDEPENDENT_VERIFY_ACTION];

  return combined.map((item, idx) => ({
    ...item,
    step: idx + 1,
  }));
}
