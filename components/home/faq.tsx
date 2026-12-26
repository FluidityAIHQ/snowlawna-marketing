import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { faqs } from "@/lib/content";

export function Faq({ questions = faqs }: { questions?: readonly { question: string; answer: string }[] }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="page-gutter questions">
      <div data-reveal>
        <p className="section-tag">FAQ</p>
        <h2 id="faq-title" className="display-title">Common <br />questions.</h2>
        <Link className="text-link" href="/contact">Ask us a question <ArrowUpRight size={17} aria-hidden /></Link>
      </div>
      <div data-reveal>
        {questions.map(({ question, answer }) => (
          <details key={question} className="faq-item">
            <summary>{question}<Plus aria-hidden size={21} /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
