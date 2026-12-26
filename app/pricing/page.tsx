import { Faq } from "@/components/home/faq";
import { Pricing } from "@/components/home/pricing";
import { IntentLink } from "@/components/intent-link";
import { SearchData } from "@/components/search-data";
import { monthlyCost, subscription } from "@/lib/content";
import { pageMetadata, pricing } from "@/lib/search";

export const metadata = pageMetadata(pricing);

const questions = [
  {
    question: "How much is Snowlawna for three trucks?",
    answer: `Three licences cost C$${3 * subscription.license} per month. With the C$${subscription.workspace} workspace, that comes to C$${monthlyCost(3)} per month before tax. Each additional licence adds C$${subscription.license} per month.`,
  },
  {
    question: "Do I pay extra for both snow removal and lawn care?",
    answer: "Both seasons are included in the same subscription. You can measure properties, send quotes and dispatch crews for either service in your workspace.",
  },
  {
    question: "What happens after the 14-day trial?",
    answer: "The trial starts when you sign up. You choose whether to start a paid subscription. There is no setup fee, and you can cancel to stop the next renewal.",
  },
  {
    question: "Does Snowlawna charge a fee on a customer’s payment?",
    answer: "On a successful C$500 online quote payment, Snowlawna deducts C$0.10 from your proceeds. That leaves C$499.90 before Stripe processing fees. Your customer still pays C$500. Snowlawna charges no fee on offline payments or bank payouts.",
  },
];

export default function PricingPage() {
  return (
    <div className="pricing-page">
      <SearchData page={pricing} questions={questions} />
      <Pricing standalone />
      <section className="guide-example page-gutter" aria-labelledby="examples-title">
        <div>
          <p className="section-tag">Monthly estimates</p>
          <h2 id="examples-title" className="display-title">What changes as your fleet grows?</h2>
          <p>The workspace fee stays the same. Multiply your enrolled truck or driver count by C${subscription.license} and add C${subscription.workspace} for the workspace. These examples exclude tax and customer payment fees.</p>
          <IntentLink intent="demo" className="text-link">Discuss your fleet with us</IntentLink>
        </div>
        <table>
          <caption>Monthly costs in Canadian dollars before tax</caption>
          <thead><tr><th scope="col">Licences</th><th scope="col">Licence fees</th><th scope="col">Total</th></tr></thead>
          <tbody>
            {[1, 3, 5, 10, 20].map(count => (
              <tr key={count}>
                <th scope="row">{count}</th>
                <td>C${count * subscription.license}</td>
                <td>C${monthlyCost(count)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Faq questions={questions} />
    </div>
  );
}
