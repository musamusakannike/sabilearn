import React from 'react';
import LegalScreen from '@/components/account/LegalScreen';

export default function TermsScreen() {
  return (
    <LegalScreen
      title="Terms of service"
      paragraphs={[
        'By using SabiLearn you agree to use the platform for personal learning purposes only, and not to redistribute course content without permission.',
        'Course prices are shown in ₦ and are final at the point of enrollment unless stated otherwise.',
        'AI study tools (quizzes and courses from your notes, summaries, questions and the lesson tutor) are study aids. Always verify important information against your course material.',
        'We may suspend accounts that violate these terms, including sharing login credentials or abusive behavior toward other learners.',
        'These terms may be updated from time to time; continued use of SabiLearn after an update means you accept the revised terms.',
      ]}
    />
  );
}
