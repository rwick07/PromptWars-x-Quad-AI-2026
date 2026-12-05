import { describe, expect, it } from 'vitest';
import {
  analyzeDeterministic,
  scoreToRiskLevel,
} from '../../server/src/engine/deterministicAnalyzer.js';

describe('deterministicAnalyzer', () => {
  describe('scoreToRiskLevel bands', () => {
    it('maps score bands accurately', () => {
      expect(scoreToRiskLevel(0)).toBe('LOW');
      expect(scoreToRiskLevel(24)).toBe('LOW');
      expect(scoreToRiskLevel(25)).toBe('MEDIUM');
      expect(scoreToRiskLevel(49)).toBe('MEDIUM');
      expect(scoreToRiskLevel(50)).toBe('HIGH');
      expect(scoreToRiskLevel(74)).toBe('HIGH');
      expect(scoreToRiskLevel(75)).toBe('CRITICAL');
      expect(scoreToRiskLevel(100)).toBe('CRITICAL');
    });
  });

  describe('individual HOOK-stage signals', () => {
    it('detects authority impersonation', () => {
      const result = analyzeDeterministic(
        'This is a CBI officer calling from Cyber Crime Branch regarding an FIR registered against you.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'authority_impersonation')).toBe(true);
    });

    it('detects AI/video call impersonation pressure', () => {
      const result = analyzeDeterministic(
        'Join the WhatsApp video interrogation immediately and show your face on camera.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'ai_voice_deepfake_claim')).toBe(true);
    });

    it('detects artificial urgency and deadlines', () => {
      const result = analyzeDeterministic(
        'Urgent action required: your account will be blocked within 2 hours.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'urgency_deadline')).toBe(true);
    });

    it('detects threats and intimidation', () => {
      const result = analyzeDeterministic(
        'A non-bailable warrant has been issued and we will send police to your home.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'threats_intimidation')).toBe(true);
    });

    it('detects secrecy and isolation instructions', () => {
      const result = analyzeDeterministic(
        'Keep this strictly confidential and do not tell anyone in your family. Do not disconnect.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'secrecy_isolation')).toBe(true);
    });

    it('detects financial pressure and verification transfers', () => {
      const result = analyzeDeterministic(
        'Transfer Rs 45,000 to the RBI verification account as a refundable deposit immediately.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'financial_pressure')).toBe(true);
    });

    it('detects OTP/PIN/KYC credential requests', () => {
      const result = analyzeDeterministic(
        'Please share your OTP and ATM PIN to complete your bank KYC right now.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'credential_request')).toBe(true);
    });

    it('detects suspicious links and remote access apps', () => {
      const result = analyzeDeterministic(
        'Install AnyDesk support app or click this link to unblock your parcel: https://bit.ly/fix-parcel'
      );
      expect(result.detectedSignals.some((s) => s.id === 'suspicious_link_or_app')).toBe(true);
    });

    it('detects family or familiar-person impersonation', () => {
      const result = analyzeDeterministic(
        'Hi Mom, I lost my phone and am using a new number. Please do not call my old number, I met with an accident and need money urgently.'
      );
      expect(result.detectedSignals.some((s) => s.id === 'family_impersonation')).toBe(true);
    });
  });

  describe('contextual combinations and realistic scam scenarios', () => {
    it('flags digital arrest / CBI scam as CRITICAL with helpline guidance', () => {
      const result = analyzeDeterministic(
        'Caller on WhatsApp video call in police uniform claims he is a CBI officer. Says my Aadhaar is linked to money laundering and arrest warrant is issued. Told me to stay on the video call, do not tell anyone in family, and transfer Rs 50,000 to an RBI verification account within 1 hour.'
      );
      expect(result.riskLevel).toBe('CRITICAL');
      expect(result.riskScore).toBeGreaterThanOrEqual(75);
      expect(result.analysisSource).toBe('Smart Rules');
      expect(result.detectedSignals.length).toBeGreaterThanOrEqual(4);
      expect(result.recommendedActions.some((a) => a.description.includes('1930'))).toBe(true);
    });

    it('flags bank KYC freeze SMS as HIGH or CRITICAL', () => {
      const result = analyzeDeterministic(
        'URGENT: Your bank KYC expired today. Your account will be blocked within 2 hours. Click https://bit.ly/kyc-verify and enter your MPIN and OTP immediately.'
      );
      expect(['HIGH', 'CRITICAL']).toContain(result.riskLevel);
      expect(result.riskScore).toBeGreaterThanOrEqual(50);
    });

    it('flags courier customs scam as HIGH or CRITICAL', () => {
      const result = analyzeDeterministic(
        'Mumbai Customs Department: An illegal parcel in your name has been seized. Speak to Cyber Crime Branch officer and pay clearance fee of Rs 18,500 immediately to avoid legal action.'
      );
      expect(['HIGH', 'CRITICAL']).toContain(result.riskLevel);
      expect(result.riskScore).toBeGreaterThanOrEqual(50);
    });

    it('flags family emergency new-number scam as HIGH or CRITICAL', () => {
      const result = analyzeDeterministic(
        'Hi Mom, my phone broke so I am messaging from a new number. Do not call my old number. I am stuck at the hospital after an accident, please send Rs 25,000 urgently via UPI and do not tell dad.'
      );
      expect(['HIGH', 'CRITICAL']).toContain(result.riskLevel);
      expect(result.riskScore).toBeGreaterThanOrEqual(50);
    });
  });

  describe('legitimate examples and false-positive control', () => {
    it('rates legitimate bank OTP security warning as LOW risk', () => {
      const result = analyzeDeterministic(
        'HDFC Bank: Your OTP for netbanking login is 482910. Valid for 5 mins. NEVER share this OTP with anyone, including bank officials.'
      );
      expect(result.riskLevel).toBe('LOW');
      expect(result.riskScore).toBeLessThan(25);
    });

    it('rates routine bank transaction alert as LOW risk', () => {
      const result = analyzeDeterministic(
        'Your A/c XX4321 is debited for Rs 1,250.00 at Metro Grocery on 05-Dec. If not done by you, call customer care printed on your card.'
      );
      expect(result.riskLevel).toBe('LOW');
      expect(result.riskScore).toBeLessThan(25);
    });

    it('rates everyday benign reminder as LOW risk', () => {
      const result = analyzeDeterministic(
        'Hi, our team meeting is rescheduled to tomorrow at 3 PM in conference room B. Please bring your project notes.'
      );
      expect(result.riskLevel).toBe('LOW');
      expect(result.detectedSignals).toHaveLength(0);
    });

    it('always includes automated analysis disclaimer', () => {
      const result = analyzeDeterministic('Hello, testing disclaimer presence.');
      expect(result.disclaimer.toLowerCase()).toContain('cannot prove');
    });
  });
});
