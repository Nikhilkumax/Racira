export interface CalculatorGuide {
  description: string;
  sections: readonly { heading: string; paragraphs: readonly string[] }[];
  questions: readonly { question: string; answer: string }[];
  disclaimer?: string;
  sources?: readonly { name: string; url: string }[];
}
