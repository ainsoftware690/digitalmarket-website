// Markets for remote work and campaign planning. These are not branch offices.
export const markets = [
  {
    slug: "hagerstown-md", city: "Hagerstown", state: "MD", industry: "construction",
    topic: "Book more estimates from local searches",
    intro: "For a Hagerstown contractor, a full inbox can still mean an empty schedule. We connect local SEO, search ads and a short quote form so your team can see which calls become jobs.",
    context: "Start with a map of completed jobs in Washington County. Compare trips within Hagerstown with longer runs toward Smithsburg and Williamsport. A low-cost lead outside your crew’s working area can eat up the margin on a small repair.",
    steps: [
      "Separate urgent repair calls from larger installation quotes. Give each its own search terms, page and contact option.",
      "Ask for the job ZIP code, trade and preferred date. Route urgent requests to a staffed line during real dispatch hours.",
      "Match every accepted estimate to its originating search campaign. Compare margin after travel by ZIP before expanding."
    ],
    metric: "Cost per booked estimate", formula: "Divide ad spend by estimates with a confirmed date. Exclude duplicate calls and out-of-area requests.",
    question: "Should I list a second office for the next town?", answer: "Only list a real, eligible location. If your crew travels from one base, describe its actual coverage and show local project examples with permission.",
    source: "Washington County municipalities", url: "https://www.washco-md.net/about/towns/"
  },
  {
    slug: "williamsport-md", city: "Williamsport", state: "MD", industry: "hospitality",
    topic: "Turn towpath searches into reservations",
    intro: "Give C&O Canal visitors a quick way to check availability, plan a stop and reserve from a phone. We design mobile booking pages for Williamsport lodging and hospitality businesses.",
    context: "A cyclist near the Williamsport visitor center may need bike storage, a late check-in or directions from the towpath. A traveler planning a weekend needs dates and a cancellation policy. Those two searches call for different first screens.",
    steps: [
      "Publish verified directions from the canal access point with a map link and the amenities you actually offer.",
      "Use Williamsport, Maryland in titles and paid search copy. Review queries for Pennsylvania traffic before adding exclusions.",
      "Give same-day guests a call option. Send future dates to the booking calendar and track completed stays separately."
    ],
    metric: "Direct booking share", formula: "Divide direct reservations by all confirmed reservations for the same stay dates. Compare similar weekends.",
    question: "What if reservations happen on a separate site?", answer: "Use the booking provider’s confirmation integration where available. Until then, record outbound clicks separately and reconcile them with confirmed stays.",
    source: "National Park Service visitor centers", url: "https://www.nps.gov/choh/planyourvisit/visitor-centers.htm"
  },
  {
    slug: "smithsburg-md", city: "Smithsburg", state: "MD", industry: "retail-ecommerce",
    topic: "Keep seasonal shoppers up to date",
    intro: "We build search-friendly product pages and pickup workflows for Smithsburg shops and farm markets. Shoppers can see what is available before they make the drive.",
    context: "In the Smithsburg and Cavetown orchard area, product availability can change faster than search listings. A shopper looking for peaches needs the latest picking date, quantity limits and a clear pickup window.",
    steps: [
      "Keep one permanent harvest page with the date of the latest update, today’s stock and the next expected crop.",
      "Connect preorders to a pickup slot and show a sold-out message when inventory runs out. Pause ads for unavailable items.",
      "Offer a separate opt-in for the next harvest. Compare repeat pickup orders across the season."
    ],
    metric: "Pickup completion rate", formula: "Divide orders collected by orders reserved. Check missed pickups by time slot before increasing ad spend.",
    question: "Should we delete a seasonal product page in winter?", answer: "Keep the page if the product returns. Explain the season, turn off unavailable ordering and give visitors a way to check the next release.",
    source: "Local orchard and seasonal produce", url: "https://lewisorchards.com/"
  },
  {
    slug: "boonsboro-md", city: "Boonsboro", state: "MD", industry: "travel-tourism",
    topic: "Help visitors plan a full day out",
    intro: "For Boonsboro guides, inns and activity providers, we design itineraries that connect local search traffic to available dates, meeting points and booking options.",
    context: "South Mountain State Park and the Appalachian Trail give visitors a reason to plan around daylight, travel time and weather. Show how your experience fits into a day near Boonsboro without implying a park partnership.",
    steps: [
      "Create a half-day itinerary with actual durations, accessibility details and a link to official trail updates.",
      "Answer parking, equipment and rain-policy questions next to the date selector. Distinguish public trail access from your paid service.",
      "Separate trip-planning searches from ready-to-book searches. Send repeat visitors directly to open dates."
    ],
    metric: "Bookings per itinerary visit", formula: "Compare confirmed bookings from each itinerary against its visits. Exclude canceled outings when comparing months.",
    question: "How do we handle weather changes?", answer: "Keep a single status page and link it from confirmation emails. Show a timestamp and provide a clear rescheduling option.",
    source: "Maryland DNR South Mountain State Park", url: "https://dnr.maryland.gov/publiclands/pages/western/southmountain.aspx"
  },
  {
    slug: "frederick-md", city: "Frederick", state: "MD", industry: "restaurants",
    topic: "Fill tables around downtown events",
    intro: "We help Frederick restaurants connect local search, mobile menus and reservation tracking so a busy event calendar translates into confirmed covers.",
    context: "Downtown Frederick’s First Saturday gives restaurants a recurring opportunity to test an event menu. A crowded Saturday can hide whether advertising added customers or simply captured regulars who would have booked anyway.",
    steps: [
      "Publish the current event menu as readable text with dietary options, seating times and a direct reservation link.",
      "Run a short search campaign for open seating windows. Stop promoting slots once the dining room is full.",
      "Compare seated covers with similar Saturdays and separate existing diners from first-time guests where your booking system allows."
    ],
    metric: "Cost per seated guest", formula: "Divide campaign spend by attributed guests who actually dined. A reservation for four counts as four covers if all attend.",
    question: "Can I measure phone reservations too?", answer: "Ask staff to record the booking source and party size. Reconcile reservations against seated parties at closing.",
    source: "Downtown Frederick Partnership event calendar", url: "https://downtownfrederick.org/firstsaturday/"
  },
  {
    slug: "martinsburg-wv", city: "Martinsburg", state: "WV", industry: "automotive",
    topic: "Turn commuter searches into service bookings",
    intro: "We help Martinsburg repair shops connect Google Ads to service appointments, with a booking flow that accounts for drop-off time and vehicle availability.",
    context: "For someone planning a train trip from Martinsburg, the key question might be whether a vehicle can be dropped off before departure. Publish the real distance to the station and any transport options only after checking them.",
    steps: [
      "Separate routine maintenance from urgent diagnostics. Show estimated turnaround and key drop instructions for each.",
      "Use appointment requests that capture vehicle type and a preferred return time. Confirm capacity before promising same-day work.",
      "Tag completed repair orders by service type and compare the revenue from first-time customers with repeat visits."
    ],
    metric: "Cost per completed repair order", formula: "Divide campaign spend by completed first-time orders attributed to that campaign. Track cancellations separately.",
    question: "Should we advertise across the Maryland border?", answer: "Start with ZIP codes where customers already bring vehicles. Test a separate region only when the average job value can justify the extra distance.",
    source: "Amtrak Martinsburg station information", url: "https://www.amtrak.com/content/amtrak/en-us/stations/mrb.html"
  },
  {
    slug: "chambersburg-pa", city: "Chambersburg", state: "PA", industry: "retail-ecommerce",
    topic: "Bring event shoppers back to your store",
    intro: "We connect Chambersburg storefronts with online catalogs and follow-up campaigns so customers can find a product again after an event.",
    context: "IceFest brings attention to downtown Chambersburg for a limited window. A customer who liked an item on display may remember the event more easily than the store name. Give them a link straight to the collection they saw.",
    steps: [
      "Build a mobile collection page with product photos, pickup details and current sizes or stock.",
      "Give window displays and checkout cards different QR links. Test both from the sidewalk on a mobile connection.",
      "After the event, keep the link active with available substitutes and online ordering. Email only shoppers who opted in."
    ],
    metric: "Post-event order value", formula: "Total completed orders from tagged event visits over the next 30 days, net of returns. Compare window and checkout links separately.",
    question: "Should the event page stay online?", answer: "Retain useful shopping information and remove expired offers. Mark past dates clearly until the next program is confirmed.",
    source: "IceFest PA event information", url: "https://www.icefestpa.com/about/"
  },
  {
    slug: "waynesboro-pa", city: "Waynesboro", state: "PA", industry: "restaurants",
    topic: "Build a weekly preorder habit",
    intro: "We create online menus and pickup reminders for Waynesboro food businesses that want to plan production around real customer orders.",
    context: "For a vendor at Waynesboro’s Market at the Park, a weekly preorder count can guide how much to prepare. Keep recurring customers on the same menu URL so last week’s link still works when the selection changes.",
    steps: [
      "Publish the next confirmed pickup location, order cutoff and available quantities. Include Pennsylvania in the page title to avoid confusion with Virginia.",
      "Let buyers reserve a pickup window and send an order confirmation with a simple landmark for finding the stand.",
      "Compare reserved quantities with walk-up sales and leftover inventory. Promote only products with enough stock for another order."
    ],
    metric: "Preorder share", formula: "Divide units sold by preorder by total units sold on each market day. Review leftovers alongside the percentage.",
    question: "Can a small menu work without a full online store?", answer: "Start with a short order form and manual confirmation. Add live inventory and payment when overselling or reconciliation becomes a recurring problem.",
    source: "Mainstreet Waynesboro market details", url: "https://www.mainstreetwaynesboro.org/market-on-main"
  },
] as const;

export type Market = (typeof markets)[number];
export const findMarket = (slug: string) => markets.find(m => m.slug === slug);
