import type { SearchPage } from "@/lib/search";

type Guide = SearchPage & {
  subject: string;
  introduction: string;
  photo?: { src: string; alt: string };
  heading: string;
  steps: [string, string][];
  questions: { question: string; answer: string }[];
  related: string;
};

export const guides: Guide[] = [
  {
    path: "/snow-removal-software",
    title: "Snow Removal Software for Plow Dispatch",
    subject: "Snow removal",
    description: "See how Snowlawna helps plow crews map driveways, dispatch trucks during a storm, review driver updates and follow up on missed stops.",
    introduction: "Snowlawna puts plow routes, service notes and driver updates on one dispatch board. When a customer calls during a storm, you can check their stop while you’re still on the phone.",
    photo: { src: "/features/dispatch.webp", alt: "A plow clearing snow during a winter route" },
    heading: "How do you dispatch a plow route during a storm?",
    steps: [
      ["Check the work at each address", "Open the contract and check the marked service areas. A driveway, a front walk and a second entrance may all need different equipment. Add a note if the driver needs to leave room for access."],
      ["Send out the trucks", "Assign stops to drivers and open the dispatch map. Check each crew’s progress against the remaining properties. If a truck has to leave its route, reassign the unfinished stops."],
      ["Follow up on missed work", "Suppose a parked car blocked half a driveway. Check the driver’s notes and photos, then create a callback for the next available crew. They can see which part of the job needs another pass."],
    ],
    questions: [
      { question: "When can dispatch see a driver’s location?", answer: "Snowlawna shows live positions when a driver is on shift and has granted location access. A last reported position may be out of date. Check the time and stop status before giving a customer an update." },
      { question: "Can I quote snow removal without lawn care?", answer: "Yes. Trace only the driveway, paths or other snow service areas. Check the seasonal total and send the customer a private quote link with the map and line items." },
      { question: "Can a driver record why a stop was skipped?", answer: "A driver can add a note or photo to the stop. Dispatch can use that information to arrange a return visit and assign it to a crew." },
    ],
    related: "/commercial-property-maintenance",
  },
  {
    path: "/lawn-care-software",
    title: "Lawn Care Software for Quotes and Routes",
    subject: "Lawn care",
    description: "Measure lawns from satellite imagery, quote seasonal mowing and share property notes with your crew. See a lawn care workflow in Snowlawna.",
    introduction: "Use Snowlawna to trace the grass you mow, send a seasonal lawn care quote and put the property on a crew’s route. The map gives the customer and the crew a common picture of the work.",
    photo: { src: "/audiences/lawn-landscaping.webp", alt: "A lawn care crew member mowing a green lawn" },
    heading: "How do you turn a lawn measurement into a mowing route?",
    steps: [
      ["Measure the grass", "Look up the address on the satellite map. Follow the edge of each lawn and leave out the house, paved areas and garden beds. Check narrow side yards and anything hidden by trees with the customer."],
      ["Agree on the seasonal work", "Check the mowing area and seasonal price. Send a branded quote showing the marked lawn and price. If the customer wants only the front yard, adjust the boundary and check the new total before they pay."],
      ["Give the crew the details", "Once the contract is active, assign the property and add service notes. For a fenced yard, record which gate to use and where a smaller mower is needed. Review progress from the dispatch board."],
    ],
    questions: [
      { question: "Can I quote a lawn in square metres or square feet?", answer: "Yes. Snowlawna supports metric and imperial measurements. Check that the unit used for your rate matches the area shown on the estimate." },
      { question: "Does a lawn care customer need to install an app?", answer: "No. The customer can open the quote link in a browser, review or print the estimate and pay online if you’ve connected Stripe." },
      { question: "What if a mowing customer also wants snow removal?", answer: "You can trace the winter surfaces at the same address and include both services on a seasonal quote. The customer can see the separate amounts and the combined price." },
    ],
    related: "/property-measurement",
  },
  {
    path: "/commercial-property-maintenance",
    title: "Commercial Snow and Lawn Maintenance Software",
    subject: "Commercial sites",
    description: "Use Snowlawna to organize commercial snow and lawn contracts by property, share site instructions with crews and check service records across locations.",
    introduction: "Snowlawna helps contractors manage snow removal and lawn care across commercial sites. Keep the service map, contract and crew notes together for each property so dispatch can answer questions about a specific entrance or parking lot.",
    photo: { src: "/audiences/commercial-seasons.webp", alt: "The same commercial property with snow on one side and a green lawn on the other" },
    heading: "What should crews know before they arrive at a commercial site?",
    steps: [
      ["Define the service areas", "For an office complex, separate the main lot, delivery access and pedestrian paths from summer lawns. Mark the agreed areas on the property map. Confirm any shared lanes and neighbouring lots with the manager."],
      ["Keep instructions with the property", "Use service notes for details that a map can’t show. For example, identify the entrance staff use before opening, where the grounds crew can unload and which loading area has to stay clear."],
      ["Review each visit", "Check the assigned crew and stop status when the manager calls. Look at notes or photos for a reported issue. If a section was inaccessible, set up a callback so another driver can finish the work."],
    ],
    questions: [
      { question: "Can I check winter and summer coverage for one site?", answer: "Yes. Open the property’s contract to review the agreed services. Snowlawna supports snow removal, lawn care and combined seasonal quotes." },
      { question: "Can I export the contract list?", answer: "Yes. You can export contract information as CSV or text. Use the list to check which sites are covered before a season starts." },
      { question: "What can the property manager review before signing up?", answer: "Share the private quote link. It includes your branding, the marked service areas, the line items and the seasonal total. The manager can print a copy for review." },
    ],
    related: "/snow-removal-software",
  },
  {
    path: "/property-measurement",
    title: "Satellite Property Measurement for Lawn and Snow Quotes",
    subject: "Property measurement",
    description: "How to measure a lawn, driveway and walkway from satellite imagery in Snowlawna. Follow a worked example from traced areas to a seasonal quote.",
    introduction: "Snowlawna calculates areas as you trace service boundaries on satellite imagery. Use those measurements to estimate lawn care, snow removal or both at the same address.",
    heading: "How do you measure a property for a seasonal quote?",
    steps: [
      ["Draw the areas you service", "Find the correct property and check the building outline against the address. Trace each lawn and paved surface separately. A driveway priced by area and a walk priced by length need different units."],
      ["Check uncertain boundaries", "Trees can hide a fence, and a recent extension may be missing from the imagery. Confirm those details with the customer or measure them on site. Adjust the outline before you settle on a price."],
      ["Review the line items", "Check each quantity and rate, including any base fee or service minimum. For combined work, review the discount and the final seasonal amount. Share the marked map with the quote so the customer can check the scope."],
    ],
    questions: [
      { question: "How accurate are satellite lawn measurements?", answer: "They are estimates. Image age, shadows, resolution and the outline you draw can all change the result. Check uncertain areas on site before relying on a measurement for a fixed quote." },
      { question: "How do I exclude a patio or planting bed?", answer: "Trace the sections of grass around the obstruction separately. Check that those sections don’t overlap, then compare the highlighted areas with the customer’s instructions." },
      { question: "Can I send the estimate under my own brand?", answer: "Yes. Add your company logo, colours and tagline. Your customer can review the property map, service amounts and seasonal total through a private link." },
    ],
    related: "/lawn-care-software",
  },
];

export function findGuide(slug: string) {
  return guides.find(guide => guide.path === "/" + slug);
}
