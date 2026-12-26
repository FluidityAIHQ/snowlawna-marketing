// Editable marketing copy. Product claims here are grounded in the product's own docs
// (README, QUOTATIONS.md, THEME.md) — keep them in sync as the product changes.

/**
 * Social proof stubs. These are NOT real customer quotes: while `isPlaceholder` is true the section
 * says so on the page. Swap in approved, attributable quotes and set it to false before launch.
 */
export const testimonials = {
  isPlaceholder: true,
  items: [
    {
      quote:
        "Storm nights used to run on a whiteboard and three group chats. Now the whole crew works off one board, and the office can see who's behind before the phones start ringing.",
      role: "Operations manager",
      company: "Residential snow contractor · 9 trucks",
      tone: "ice",
    },
    {
      quote:
        "Measuring from satellite means I can price a property before I've driven out to it. The customer gets a clean quote the same day they call.",
      role: "Owner-operator",
      company: "Lawn & snow · 3 trucks",
      tone: "spruce",
    },
    {
      quote:
        "Our sign-in page and customer quotes carry our own name and colors. Clients never see anyone else's brand.",
      role: "General manager",
      company: "Property services company",
      tone: "ice",
    },
  ],
} as const;

export const subscription = { workspace: 99, license: 29, maxLicences: 500 } as const;

export function monthlyCost(licences: number) {
  return subscription.workspace + subscription.license * licences;
}

export const priceSummary = `Snowlawna costs C$${subscription.workspace} per workspace plus C$${subscription.license} per enrolled truck or driver each month. With one licence, the total is C$${monthlyCost(1)} per month before tax.`;

export const faqs = [
  {
    question: "What is Snowlawna?",
    answer: "Snowlawna is software for snow removal and lawn care companies. The office can measure a property, send a quote and dispatch a crew. Drivers can see their stops, add notes and record completed work.",
  },
  {
    question: "Can I use Snowlawna for just one season?",
    answer: "Yes. Choose snow removal, lawn care or both for each contract. Your client list, maps and dispatch board stay in the same workspace year-round.",
  },
  {
    question: "How do I quote a property?",
    answer: "Search for the address on the satellite map. Draw around the lawn, driveway and walkways you service. As you draw, the estimate updates. Send the customer a link to the marked-up map, line items and seasonal total.",
  },
  {
    question: "How accurate are the measurements?",
    answer: "Satellite imagery can be dated or slightly offset. Use the calculated areas as estimates, check the boundaries and adjust them before sending the quote.",
  },
  {
    question: "What happens when a customer pays?",
    answer: "Once you connect Stripe, a customer can pay through the quote link. Snowlawna confirms payment before creating the client record and activating the contract. Funds go to your Stripe account. You can also record offline payments when no online payment is pending.",
  },
  {
    question: "Can I put my company’s name on quotes?",
    answer: "Yes. Add your logo, colours and tagline to the workspace, sign-in page, maps and customer quotes. You can set these up separately for each company.",
  },
  {
    question: "Does it work on a phone?",
    answer: "You can check jobs and routes from a mobile browser. Contact us for the current availability of the companion apps.",
  },
  {
    question: "Can my crew use Snowlawna in French?",
    answer: "Yes. The app supports English and Canadian French. You can also work in metric or imperial units when measuring properties.",
  },
  {
    question: "Can I try it before booking a demo?",
    answer: "Yes. Start a 14-day trial with your own properties and crews. Sign in with an email code or passkey.",
  },
  {
    question: "How much does Snowlawna cost?",
    answer: `${priceSummary} There’s no setup fee and you can cancel anytime. For each successful CAD customer payment, Snowlawna deducts C$0.10 from your proceeds. Stripe processing fees also apply.`,
  },
] as const;
