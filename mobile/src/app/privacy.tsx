import React from 'react';
import LegalScreen from '@/components/account/LegalScreen';

export default function PrivacyScreen() {
  return (
    <LegalScreen
      title="Privacy policy"
      contact
      paragraphs={[
        'SabiLearn collects only the information needed to run your account: your name, email, and study activity (courses, flashcards, quiz results) so we can track your progress.',
        'We never sell your personal data. Study data may be used in aggregate, anonymized form to improve courses and AI study tools.',
        'You can request a copy of your data, or delete your account at any time from your account page.',
        'Payments (where applicable) are processed by a third-party provider. We do not store your card details.',
      ]}
    />
  );
}
