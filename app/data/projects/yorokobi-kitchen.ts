import type { ProjectDefinition } from "./types";

const assetPath = "/projects/yorokobi-kitchen";
const orderingScreens = Array.from(
  { length: 3 },
  (_, index) => `${assetPath}/slide-${index + 1}.webp`,
);

export const yorokobiKitchenDefinition = {
  project: {
    id: "yorokobi-kitchen",
    number: "11",
    title: "Yorokobi Kitchen: QR Ordering & Venue Tech Setup",
    category: "Real client · Technical consulting and IT setup",
    status: "Open for business",
    summary:
      "Technical consulting, IT setup and web development for a new Japanese restaurant in Perth. I advised the owner on how ordering should work, built a QR table ordering and payment site on Square, set up the venue's network and printers on site and trained staff to run it themselves.",
    contribution:
      "The owner and staff had no technical background, so I listened to how they wanted service to run, researched the options and explained the trade-offs in plain language. I then built the ordering site, did the cabling and printer setup in person, simplified the Square till and showed staff how to manage their own Square Dashboard.",
    employerSignal:
      "Shows I can take a non-technical client from requirements to a working setup: recommending a solution, building the software, doing the hands-on IT, troubleshooting problems on site and leaving the client able to manage it themselves.",
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Square APIs",
      "Vercel",
      "Networking",
      "Printer setup",
    ],
    highlights: [
      "QR table ordering and payments built on the restaurant's Square account",
      "On-site Wi-Fi, Ethernet cabling and printer setup",
      "Separate food and drink printers for orders from the website and the till",
      "Square till simplified from about 270 items to 210",
      "Staff trained to manage their own Square Dashboard",
      "Live in service, with no ordering or payment problems so far",
    ],
    links: [],
    home: {
      section: "achievements",
      order: 2,
      label: "Real client · Perth restaurant",
      description:
        "End-to-end technology for a Japanese restaurant in Perth, now open and taking orders: a QR ordering and payment site built on Square, plus the network, printers and till setup behind it.",
      contribution:
        "I advised a non-technical owner, built the site, did the cabling and printer setup on site and trained staff to run it themselves.",
      outcome: "Open for business",
      size: "standard",
      media: {
        kind: "image",
        src: `${assetPath}/thumbnail.webp`,
        alt: "Yorokobi Kitchen ordering site on three phones: the starters menu, a dish being added and the payment screen",
      },
      tools: ["nextjs", "square", "network"],
    },
  },
  caseStudy: {
    eyebrow: "Real client · Perth restaurant",
    introduction:
      "Yorokobi Kitchen is a Japanese restaurant in Mosman Park, Perth. The owner wanted guests to order and pay from their table, but nobody at the venue had a technical background. I took on the whole setup: advising on how ordering should work, building the QR ordering site, wiring the network and printers on site and training staff to run it. The restaurant is now open at 594 Stirling Highway, Mosman Park, and guests order and pay from their tables through the QR site, so drop in for sushi.",
    media: {
      kind: "slides",
      slides: orderingScreens,
      downloadHref: `${assetPath}/yorokobi-ordering-screens.pdf`,
      socialImage: `${assetPath}/slide-1.png`,
      label: "Yorokobi Kitchen ordering screens",
    },
    actions: [
      { label: "Try the demo", href: "https://yorokobi-kitchen-demo.vercel.app" },
      { label: "Visit the restaurant", href: "https://maps.app.goo.gl/xdSFoqWryrS8xMBr9" },
    ],
    facts: [
      { label: "Client", value: "Yorokobi Kitchen · Japanese restaurant" },
      { label: "Address", value: "594 Stirling Hwy, Mosman Park WA 6012" },
      { label: "Role", value: "Technical consulting, IT setup and web development" },
      { label: "Status", value: "Open for business" },
      { label: "Menu", value: "200+ dishes synced from Square" },
      { label: "Year", value: "2026" },
      { label: "Repository", value: "Private" },
    ],
    stack: {
      subtitle: "Table ordering connected to the restaurant's till",
      mark: "nextjs",
      groups: [
        {
          label: "Ordering site",
          items: [
            { name: "Next.js", icon: "nextjs" },
            { name: "React", icon: "react" },
            { name: "TypeScript", icon: "typescript" },
            { name: "Tailwind CSS", icon: "tailwind" },
          ],
        },
        {
          label: "Menu and payments",
          items: [
            { name: "Square APIs", icon: "square" },
            { name: "Web Payments SDK", icon: "shield" },
          ],
        },
        {
          label: "Hosting",
          items: [{ name: "Vercel", icon: "vercel" }],
        },
        {
          label: "Venue",
          items: [
            { name: "Wi-Fi and Ethernet", icon: "network" },
            { name: "Food and drink printers", icon: "printer" },
          ],
        },
      ],
      description:
        "A Next.js site hosted on Vercel reads the menu from the restaurant's Square catalogue and creates orders and payments through Square's Orders and Payments APIs. Because website orders go into the same Square account as the till, both print on the same food and drink printers.",
    },
    overview: [
      "The owner came to me with a new venue, a Square account and a long menu. Staff had been through Square's own training but found it hard to follow, and nobody on site was comfortable with technology. My job was to work out what they actually needed, explain the options in plain language and then set it up.",
      "I built a mobile ordering site that opens from a QR code on each table. Guests browse more than 200 dishes pulled from Square, build an order and pay by card or Apple Pay. Prices are checked on the server, each payment carries an idempotency key so a double tap cannot charge twice, table links are signed and sold-out dishes cannot be ordered. Since the restaurant opened, guests have been ordering and paying this way with no problems so far, payments included.",
      "I did most of the venue setup in person: Wi-Fi, the EFTPOS terminal, the receipt and kitchen printers, Ethernet cabling and routing cables out of the way. The printers are split by role, one for food and one for drinks, and orders from both the till and the website now print where they should.",
      "Finally, I re-explained the system in simple words and showed staff the parts of the Square Dashboard they use day to day, such as editing items and issuing refunds. I had not used Square before offering to help, so I learned it as I went.",
    ],
    decisions: [
      {
        title: "Build on the till they already had",
        detail:
          "Instead of adding a separate ordering platform, the site reads the menu from Square and sends orders and payments back to it. Staff manage one menu, and website orders land in the same place as orders taken at the counter.",
      },
      {
        title: "Fix the printer that had no address",
        detail:
          "One printer kept showing an IP address of 0.0.0.0, so it never joined the network and could not receive orders. I traced its cable back to the switch, found it plugged into a port on the guest network, moved it to the right port and restarted it. Once it picked up a proper address, I sent a test order and confirmed it printed.",
      },
      {
        title: "Simplify the till before opening",
        detail:
          "The full menu would have meant around 270 items on the till, which is slow to use during service. I recommended merging sizes and formats into single items with modifiers, bringing it down to about 210 without changing any prices, and regrouped the till into eight picture tiles, one for each section of the menu. I checked totals with Square's order calculator and kept backups before each change.",
      },
      {
        title: "Keep the kitchen view off the public internet",
        detail:
          "Before the printers were running, I built a live kitchen dashboard on the same domain as the ordering site. Access is limited to the restaurant's private staff Wi-Fi, so guests cannot open it and close orders.",
      },
    ],
    note:
      "The source code is private. The demo site runs in Square's test mode, so no real payments are taken and no orders reach the kitchen. The restaurant is open and the live site takes real orders, but customer figures are not shared here.",
  },
} satisfies ProjectDefinition;
