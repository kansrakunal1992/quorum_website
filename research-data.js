/* ════════════════════════════════════════════════════════════════════
   QUORUM INDEPENDENT RESEARCH — the only file you edit to add a file.
   1. Drop the PDF in /research-pdfs
   2. Add one object to RESEARCH below (copy the last one)
   3. Deploy. The listing, the page, the sitemap, llms.txt and the
      markdown twin all build themselves from this list.

   Rules: plain text only (no HTML). Dates are ISO (YYYY-MM-DD).
   Evidence tags: 'Verified fact' | 'Company claim' | 'Analyst claim'
                  | 'Estimate' | 'Gap'
   Checkpoint status: 'open' | 'right' | 'wrong' | 'void'.
   When a checkpoint date passes, set status, checkedOn and result.
   ════════════════════════════════════════════════════════════════════ */
export const RESEARCH = [
  {
    number: 1,
    slug: 'six-listings-one-discount',
    title: 'Six Listings, One Discount',
    subtitle: 'What Vedanta committed to in September 2023, where the demerger stands in December 2026, and what would settle whether it worked',
    seoTitle: 'Vedanta demerger: Six Listings, One Discount | Quorum Research',
    seoDescription: 'Vedanta’s 2023 demerger, reconstructed as it was decided, with tagged evidence and three dated, falsifiable checkpoints. Decision File No. 1.',
    company: 'Vedanta Limited',
    companyDetail: 'Indian listed resources group; parent Vedanta Resources Limited (UK)',
    sector: 'Metals, mining and energy',
    country: 'India',
    decision: 'Demerge a single listed conglomerate into separately listed companies, or stay integrated and address the holding-company discount another way',
    decisionDate: '2023-09-29',
    published: '2026-12-17',
    updated: '2026-12-17',
    pages: 28,
    sources: 39,
    pdf: 'quorum-decision-file-01-six-listings-one-discount.pdf',
    keywords: ['Vedanta demerger', 'holding company discount', 'Hindustan Zinc', 'corporate restructuring', 'demerger value creation', 'Vedanta Resources debt'],
    summary: [
      'On 29 September 2023 the board of Vedanta Limited approved splitting the group into separately listed companies, with each shareholder receiving one share in each new company for every share held. Four new companies listed on 15 June 2026, and Vedanta Limited continues as a residual listed company.',
      'This file reconstructs the decision using only what was knowable on the day, records what has happened since against the company’s own statements, and sets out three dated checkpoints that will settle whether the split created value. It does not grade the decision by its outcome, and cannot yet: six months after listing is a first reading, not a verdict.',
    ],
    takeaway: 'A demerger does not create cash flow, it redistributes a claim on cash flow, and the discount you are trying to remove may be attached to the piece you keep.',
    alternatives: [
      'Pay down the UK parent’s debt and wait.',
      'Sell down more of the Hindustan Zinc stake.',
      'Buy out minority shareholders or delist (tried in 2020; it failed at the 90% threshold).',
      'Merge Hindustan Zinc into Vedanta (needs the Government of India, which holds 29.54% of Hindustan Zinc).',
      'Do nothing and accept the discount.',
    ],
    notPromised: 'No value target, no estimate of the discount, no separation cost, no debt allocation by entity and no statement of what would count as success were published with the announcement. The company said the process would take 12 to 15 months.',
    asOf: '2026-12-17',
    findings: [
      { text: 'Announcement to listing took about 32.5 months, against the company’s stated 12 to 15 months.', tag: 'Estimate', source: 'Company investor call, 29 Sep 2023; BSE notice, 11 Jun 2026' },
      { text: 'The five listed entities together were worth about ₹2.71 lakh crore on 11 December 2026, against about ₹3.03 lakh crore for Vedanta Limited alone on 29 April 2026, a fall of 10.5%. The Nifty Metal index fell 11% and the Nifty 50 rose 8.7% over the same window.', tag: 'Estimate', source: 'Closing prices, Upstox, 14 Dec 2026; Mint, 16 Dec 2026' },
      { text: 'Vedanta Limited trades about 35% below the market value of its 60.71% stake in Hindustan Zinc alone, with net debt of only ₹3,675 crore.', tag: 'Estimate', source: 'Mint, 16 Dec 2026; CNBC-TV18, 17 Dec 2026; Q2 FY27 press release, 28 Oct 2026' },
      { text: 'Lenders were the easy part: 100% of secured and 99.99% of unsecured creditors of Talwandi Sabo Power approved. A contractor claim, a regulator’s warning and a ministry’s guarantee demand cost the scheme about a year.', tag: 'Verified fact', source: 'NCLT orders, 16 Dec 2025 and 9 Jan 2026' },
      { text: 'Separation costs and entity-level debt allocation have still not been published.', tag: 'Gap', source: 'Searched; not in the public record' },
    ],
    council: {
      verdict: 'The council lands against the demerger as executed — not because separation was wrong in principle, but because the financial case for it was never established before the irreversible step was taken.',
      challenge: 'The council compares against a counterfactual nobody can observe. The 10.5% fall roughly matches the 11% fall in Nifty Metal, so the data cannot separate the split’s effect from the sector’s. This file also notes that all three checkpoints currently point the same way, which is a reason to distrust its own framing.',
    },
    checkpoints: [
      {
        id: 1,
        label: 'The value test',
        date: '2027-06-30',
        statement: 'On 30 June 2027 the combined market capitalisation of the five listed Vedanta entities will be below ₹3.03 lakh crore.',
        baseline: 'About ₹2.71 lakh crore on 11 December 2026, 10.5% below the line. ₹3.03 lakh crore is what the single company was worth on 29 April 2026, the last day before it went ex-demerger.',
        falsifier: 'The sum of the five companies’ NSE market capitalisations is at or above ₹3.03 lakh crore at the close on 30 June 2027. A ten-trading-day average may be used instead; the threshold is the same.',
        caveat: 'A metals rally could carry the group over the line without the demerger contributing, and a sell-off could hold it under. The checkpoint tests whether the value claim was met, not why.',
        status: 'open', checkedOn: null, result: null,
      },
      {
        id: 2,
        label: 'The discount test',
        date: '2027-12-31',
        statement: 'On 31 December 2027 Vedanta Limited will still trade at a discount of 25% or more to the market value of its 60.71% stake in Hindustan Zinc.',
        baseline: 'About 35.3% on 17 December 2026: market capitalisation of about ₹90,040 crore against a stake worth about ₹1,39,072 crore.',
        falsifier: 'Vedanta Limited’s market capitalisation divided by (0.6071 × Hindustan Zinc’s market capitalisation) is above 0.75 at the close on 31 December 2027.',
        caveat: 'Void if Hindustan Zinc is merged into Vedanta, the stake falls below 50%, or control of either company is sold. In that case the checkpoint is replaced, not scored.',
        status: 'open', checkedOn: null, result: null,
      },
      {
        id: 3,
        label: 'The parent test',
        date: '2028-12-31',
        statement: 'On 31 December 2028 Vedanta Resources Limited will not hold an investment-grade rating from any of S&P, Fitch or Moody’s.',
        baseline: 'BB from S&P, BB from Fitch and Ba3 (positive outlook) from Moody’s on 7 August 2026, when management said it was on a path to investment grade in two years.',
        falsifier: 'Any rating of BBB- or better from S&P or Fitch, or Baa3 or better from Moody’s, assigned to Vedanta Resources Limited and published by the agency on or before 31 December 2028.',
        caveat: 'A reorganisation that moves the parent’s debt into another entity would weaken the test. Check which entity is rated.',
        status: 'open', checkedOn: null, result: null,
      },
    ],
    disclosure: 'Independent public research, not client work and not commissioned. Vedanta Limited, Vedanta Resources Limited, Hindustan Zinc Limited and the four demerged companies have not engaged Quorum, have not endorsed or reviewed this file, and were not contacted. No figure was independently verified by Quorum.',
  },
]
