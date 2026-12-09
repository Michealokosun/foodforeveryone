import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Answers about Food For Everyone Moi Moi subscription plans and delivery.",
};

const questions = [
  {
    question: "Who can subscribe?",
    answer:
      "The service is initially for all  students and staff, with delivery around  UNIVERSITES and nearby Benin City locations.",
  },
  {
    question: "What plans are available?",
    answer:
      "Choose one, two, or three Moi Moi per week. Each weekly quantity is available as a monthly or full academic-session plan.",
  },
  {
    question: "How do I choose delivery days?",
    answer:
      "You will choose the available weekdays for your plan during subscription. The number of selected days matches the number of Moi Moi you receive each week.",
  },
  {
    question: "Can I skip a delivery?",
    answer:
      "You may skip up to two individual deliveries per subscription. We send a reminder two days before a scheduled delivery. The response deadline and how a skipped portion is handled will be clearly explained before checkout opens.",
  },
  {
    question: "How can I pay?",
    answer:
      "The planned options are online payment and bank transfer. Payment instructions and confirmation will be provided during checkout when subscriptions open.",
  },
  {
    question: "Is online subscription open now?",
    answer:
      "The public site is being prepared. Online registration and checkout will be added in a later release. Contact us if you have a question in the meantime.",
  },
];

export default function FaqsPage() {
  return (
    <main id="main-content">
      <section className="page-intro page-intro--center">
        <p className="eyebrow">A few helpful answers</p>
        <h1>Good questions.</h1>
        <p>Here are some things you might want to know before choosing a plan.</p>
      </section>
      <section aria-label="Frequently asked questions" className="faq-section">
        {questions.map(({ question, answer }) => (
          <details className="faq-item" key={question}>
            <summary>
              <span>{question}</span>
              <span aria-hidden="true" className="faq-item__toggle">+</span>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
        <div className="faq-contact">
          <p>Still wondering about something?</p>
          <Link className="text-link" href="/contact">
            Get in touch <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
