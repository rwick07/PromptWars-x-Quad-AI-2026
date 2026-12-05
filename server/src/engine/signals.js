/**
 * Weighted HOOK-stage manipulation signals and contextual dampeners.
 * Focuses on authority impersonation, AI voice/face claims, urgency,
 * threats, secrecy, financial pressure, credentials, suspicious links/apps,
 * and family/familiar-person impersonation.
 */

export const SCAM_SIGNALS = [
  {
    id: 'authority_impersonation',
    label: 'Authority Impersonation',
    category: 'authority',
    severity: 'HIGH',
    weight: 24,
    explanation:
      'Scammers pretend to be police, CBI, court officers, customs, TRAI, or bank officials to frighten you into obeying without checking.',
    patterns: [
      /\b(?:digital\s+arrest|virtual\s+arrest|cyber\s+crime\s+(?:cell|branch|police|department))\b/i,
      /\b(?:cbi|enforcement\s+directorate|ed\s+officer|ncb|narcotics|crime\s+branch)\b/i,
      /\b(?:inspector|sub-?inspector|dsp|ips|magistrate|supreme\s+court|high\s+court|police\s+officer)\b/i,
      /\b(?:customs\s+(?:department|officer|clearance)|trai\s+(?:officer|department|notice)|rbi\s+(?:officer|vigilance|guideline))\b/i,
      /\b(?:calling\s+from|this\s+is)\s+(?:the\s+)?(?:police|cbi|court|cyber\s+cell|income\s+tax|bank\s+(?:fraud|kyc|security|head)\s+(?:team|department))\b/i,
      /\b(?:fir\s+(?:has\s+been\s+)?registered|case\s+number|money\s+laundering|hawala|terror\s+funding|illegal\s+parcel)\b/i,
    ],
    excludeMatchIf: [
      /\b(?:never|do\s+not|don't)\s+share\b[^.]{0,40}\bbank\s+(?:officials?|staff)\b/i,
    ],
  },
  {
    id: 'ai_voice_deepfake_claim',
    label: 'Video / AI Voice & Identity Pressure',
    category: 'deepfake',
    severity: 'MEDIUM',
    weight: 18,
    explanation:
      'Scammers increasingly use video calls in fake uniforms or claim voice/AI issues to imitate officials or loved ones and keep you panicked.',
    patterns: [
      /\b(?:skype|whatsapp|telegram)\s+video\s+(?:call|interrogation|statement|verification)\b/i,
      /\b(?:stay\s+on\s+(?:the\s+)?video|turn\s+on\s+(?:your\s+)?camera|show\s+(?:your\s+)?face\s+(?:on\s+)?camera)\b/i,
      /\b(?:voice\s+(?:sounds?|is)\s+(?:different|weird|broken)|ai\s+(?:voice|clone|deepfake)|fake\s+uniform)\b/i,
      /\b(?:recorded\s+statement|on-?camera\s+verification|police\s+station\s+(?:backdrop|uniform)\s+on\s+video)\b/i,
    ],
  },
  {
    id: 'urgency_deadline',
    label: 'Artificial Urgency & Deadlines',
    category: 'urgency',
    severity: 'HIGH',
    weight: 18,
    explanation:
      'Forcing an immediate decision—like "within 2 hours" or "account frozen today"—is meant to stop you from pausing or asking someone you trust.',
    patterns: [
      /\b(?:within|in\s+the\s+next)\s+\d+\s*(?:minutes?|mins?|hours?|hrs?)\b(?![^.\n]{0,25}\bvalid\s+for\b)/i,
      /\b(?:act\s+immediately|urgent\s+action\s+required|final\s+warning|last\s+chance|before\s+5\s*pm|by\s+tonight|right\s+now)\b/i,
      /\b(?:will\s+be\s+(?:blocked|frozen|suspended|deactivated|disconnected|closed)\s+(?:today|immediately|within|in\s+\d+))\b/i,
      /\b(?:sim\s+(?:card\s+)?(?:will\s+be\s+)?(?:blocked|disconnected)|kyc\s+(?:expired|suspended|blocked\s+today))\b/i,
    ],
    excludeMatchIf: [/\botp\b[^.\n]{0,30}\bvalid\s+for\s+\d+\s*(?:minutes?|mins?)\b/i],
  },
  {
    id: 'threats_intimidation',
    label: 'Threats & Intimidation',
    category: 'threat',
    severity: 'HIGH',
    weight: 22,
    explanation:
      'Threats of arrest, warrants, jail, or legal ruin trigger fear so you comply quickly instead of verifying the claim.',
    patterns: [
      /\b(?:arrest\s+warrant|non-?bailable\s+warrant|warrant\s+issued|put\s+you\s+in\s+jail|send\s+police\s+to\s+your\s+(?:home|house|address))\b/i,
      /\b(?:legal\s+action|prosecution|court\s+summons|assets?\s+(?:will\s+be\s+)?frozen|bank\s+accounts?\s+seized)\b/i,
      /\b(?:passport\s+(?:will\s+be\s+)?cancelled|aadhaar\s+(?:linked\s+to\s+crime|blocked)|facing\s+\d+\s+years\s+in\s+prison)\b/i,
      /\b(?:if\s+you\s+(?:disconnect|hang\s+up|refuse)|failure\s+to\s+comply)\b[^.]{0,50}\b(?:arrest|police|action|jail|warrant)\b/i,
    ],
  },
  {
    id: 'secrecy_isolation',
    label: 'Secrecy & Isolation Instruction',
    category: 'secrecy',
    severity: 'HIGH',
    weight: 22,
    explanation:
      'Telling you not to inform family, friends, or your bank—or forbidding you from hanging up—cuts you off from people who would spot the scam.',
    patterns: [
      /\b(?:do\s+not|don't|never)\s+(?:tell|inform|call|contact|speak\s+to|mention\s+(?:this\s+)?to)\s+(?:anyone|anybody|family|parents|friends|bank|relatives)\b/i,
      /\b(?:keep\s+(?:this|it)\s+(?:strictly\s+)?(?:confidential|secret|private)|national\s+security\s+matter|under\s+investigation\s+secrecy)\b/i,
      /\b(?:do\s+not|don't)\s+(?:disconnect|hang\s+up|cut\s+the\s+call|leave\s+the\s+(?:room|call|video))\b/i,
      /\b(?:stay\s+(?:alone|in\s+a\s+locked\s+room|on\s+the\s+line|on\s+this\s+call)\s+(?:until|till))\b/i,
    ],
  },
  {
    id: 'financial_pressure',
    label: 'Financial Pressure or Verification Transfer',
    category: 'financial',
    severity: 'HIGH',
    weight: 24,
    explanation:
      'No genuine police officer, court, courier company, or bank will ask you to transfer money to "verify" funds, clear a parcel, or stay safe.',
    patterns: [
      /\b(?:transfer|send|deposit|pay)\b[^.]{0,50}\b(?:verification|safe\s+custody|escrow|rbi|government|security\s+deposit|refundable\s+deposit|clearance\s+fee|customs\s+duty)\b/i,
      /\b(?:verification\s+(?:transfer|amount|fee|payment)|safe\s+account|rbi\s+(?:verification|holding)\s+account)\b/i,
      /\b(?:send|transfer|pay)\s+(?:rs\.?|inr|₹|\$)?\s*\d[\d,]*(?:\.\d+)?\b[^.]{0,40}\b(?:immediately|urgently|now|upi|neft|rtgs|imps|account|friend)\b/i,
      /\b(?:buy|send)\s+(?:gift\s+cards?|google\s+play\s+cards?|crypto|usdt|bitcoin)\b/i,
      /\b(?:pay\s+(?:the\s+)?(?:fine|penalty|fee|tax|duty))\s+(?:online|immediately|now|to\s+avoid)\b/i,
    ],
  },
  {
    id: 'credential_request',
    label: 'Sensitive Code or Credential Request',
    category: 'credentials',
    severity: 'HIGH',
    weight: 26,
    explanation:
      'Legitimate banks and agencies never ask you to read out, reply with, or type your OTP, PIN, CVV, password, or Aadhaar OTP to someone on a call or link.',
    patterns: [
      /\b(?:share|tell|give|send|provide|enter|confirm|verify|read\s+out|forward|type)\b[^.\n]{0,45}\b(?:otp|pin|mpin|upi\s+pin|atm\s+pin|cvv|password|netbanking|aadhaar\s+(?:number|otp)|pan\s+(?:card|number))\b/i,
      /\b(?:otp|pin|cvv|password|aadhaar)\b[^.\n]{0,35}\b(?:to\s+(?:unblock|verify|activate|complete\s+kyc|claim|receive\s+money))\b/i,
      /\b(?:update|complete|re-?verify)\s+(?:your\s+)?(?:bank\s+)?kyc\b[^.\n]{0,45}\b(?:link|click|call|submit|immediately|today|expired)\b/i,
      /\b(?:scan\s+(?:this\s+)?qr\s+code|enter\s+(?:your\s+)?upi\s+pin)\s+(?:to\s+(?:receive|claim|get)\s+(?:money|refund|cashback|prize))\b/i,
    ],
    excludeMatchIf: [
      /\b(?:never|do\s+not|don't)\s+(?:share|disclose|give)\s+(?:this\s+|your\s+)?(?:otp|pin|cvv|password)\b/i,
      /\b(?:bank|we)\s+(?:never|will\s+never|do\s+not)\s+ask\s+for\s+(?:your\s+)?(?:otp|pin|password|cvv)\b/i,
    ],
  },
  {
    id: 'suspicious_link_or_app',
    label: 'Suspicious Link or Remote-App Request',
    category: 'link_app',
    severity: 'HIGH',
    weight: 20,
    explanation:
      'Clicking shortened links or installing apps like AnyDesk, TeamViewer, or APK files gives scammers direct access to your phone and bank apps.',
    patterns: [
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|ultraviewer|screen\s*share|remote\s+(?:access|support)\s+app)\b/i,
      /\b(?:download|install)\b[^.\n]{0,40}\b(?:\.apk|apk\s+file|support\s+app|verification\s+app)\b/i,
      /\b(?:click|open|visit|tap)\s+(?:this|the|below)?\s*(?:link|url)\b[^.\n]{0,45}\b(?:kyc|verify|unblock|refund|parcel|redelivery|fine|reward|update)\b/i,
      /https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at)\/\S+/i,
      /\bhttps?:\/\/[^\s]*\.(?:xyz|top|tk|ml|ga|cf|vip|buzz)\b/i,
    ],
  },
  {
    id: 'family_impersonation',
    label: 'Family or Familiar-Person Impersonation',
    category: 'family',
    severity: 'HIGH',
    weight: 22,
    explanation:
      'Scammers message from an unknown number claiming to be your child, parent, relative, or boss in a sudden crisis and ask for money before you can verify.',
    patterns: [
      /\b(?:new\s+number|lost\s+my\s+(?:old\s+)?phone|phone\s+(?:is\s+)?(?:broken|damaged|dead)|calling\s+from\s+(?:a\s+)?(?:friend's|another|new)\s+number)\b/i,
      /\b(?:hi\s+(?:mom|mum|dad|papa|mummy|beta)|it's\s+me|this\s+is\s+your\s+(?:son|daughter|brother|sister|friend))\b[^.\n]{0,60}\b(?:urgent|money|accident|hospital|police|help|upi|transfer|pay)\b/i,
      /\b(?:stranded|in\s+(?:the\s+)?hospital|met\s+with\s+an\s+accident|stuck\s+at\s+(?:police\s+station|airport))\b[^.\n]{0,55}\b(?:send|transfer|upi|money|pay|urgently)\b/i,
      /\b(?:don't|do\s+not)\s+call\s+(?:my\s+)?(?:old\s+)?number\b/i,
    ],
  },
];

/**
 * Synergy bonuses apply when multiple distinct manipulation hooks appear together,
 * reflecting contextual combinations rather than isolated keywords.
 */
export const SYNERGY_RULES = [
  {
    requires: ['authority_impersonation', 'threats_intimidation'],
    bonus: 14,
    note: 'Combines official impersonation with threats of arrest or legal harm.',
  },
  {
    requires: ['authority_impersonation', 'secrecy_isolation'],
    bonus: 14,
    note: 'Demands secrecy while impersonating officials—a classic digital-arrest pattern.',
  },
  {
    requires: ['authority_impersonation', 'financial_pressure'],
    bonus: 12,
    note: 'Real officials never demand verification transfers or clearance payments.',
  },
  {
    requires: ['urgency_deadline', 'credential_request'],
    bonus: 12,
    note: 'Uses deadline pressure to rush you into handing over codes or KYC data.',
  },
  {
    requires: ['urgency_deadline', 'suspicious_link_or_app'],
    bonus: 10,
    note: 'Pressures you to click an unverified link or install an app immediately.',
  },
  {
    requires: ['family_impersonation', 'financial_pressure'],
    bonus: 14,
    note: 'Claims to be a relative or friend in trouble while asking for urgent money.',
  },
  {
    requires: ['secrecy_isolation', 'financial_pressure'],
    bonus: 12,
    note: 'Combines secrecy with an urgent transfer demand.',
  },
];

/**
 * Legitimate-context patterns reduce false positives on normal security reminders
 * and routine messages when coercive/extraction hooks are absent.
 */
export const LEGITIMATE_DAMPENERS = [
  {
    id: 'security_reminder',
    reduction: 14,
    pattern:
      /\b(?:never|do\s+not|don't)\s+share\s+(?:this\s+|your\s+)?(?:otp|pin|cvv|password)\b[^.\n]{0,50}\b(?:anyone|bank|staff|official)\b/i,
  },
  {
    id: 'routine_transaction_alert',
    reduction: 12,
    pattern:
      /\b(?:a\/c|account)\s*[x*\d]+\s*(?:is\s+)?(?:debited|credited)\s+(?:for|by|with)\s+(?:rs\.?|inr|₹)\s*[\d,]+/i,
  },
  {
    id: 'benign_schedule',
    reduction: 10,
    pattern:
      /\b(?:meeting|appointment|class|delivery)\s+(?:is\s+)?(?:confirmed|scheduled|rescheduled|moved|delivered)\b/i,
  },
];
