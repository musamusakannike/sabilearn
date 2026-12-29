export interface FAQItem {
  question: string;
  answer: string;
}

/* Also published as FAQ search data on the home page, so every answer must be true in the product. */
export const faqs: FAQItem[] = [
  {
    question: 'What kind of notes can I add?',
    answer:
      'PDF, Word (.docx), PowerPoint (.pptx) and plain text files, plus photos of printed or handwritten pages. You can check the text SabiLearn read from each page before you use it.',
  },
  {
    question: 'Will the questions come only from my notes?',
    answer:
      'If you want them to. Choose "Only my notes" and nothing from outside your files is used. You can also let it explain the parts your notes rush through, or add background beyond them.',
  },
  {
    question: 'Is SabiLearn free?',
    answer:
      'Yes, to start. A free account can make 2 quizzes or courses a month from up to 20 pages of notes each. The ready-made quizzes are free and do not need an account. All-access raises the limit to 5 a day and 300 pages.',
  },
  {
    question: 'How do I pay?',
    answer:
      'By card, which renews each month, or by bank transfer or USSD, which gives you 30 days and does not renew by itself. Prices are in naira.',
  },
  {
    question: 'Which schools do the ready-made quizzes cover?',
    answer:
      'They follow University of Ilorin course codes for now. If your course is missing, make a quiz from your own notes or send us a course request.',
  },
  {
    question: 'Can I use it on my phone?',
    answer: 'Yes. SabiLearn works in your phone browser, and there are apps for iPhone and Android.',
  },
];
