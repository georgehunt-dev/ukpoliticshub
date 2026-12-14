import type { Source, ThreatFactor } from "@/lib/types";
import type { PhotoSlug } from "@/lib/photos";
import { russiaCaveat, RUSSIA_ASSESSED_ON } from "@/data/threat";
import { factorById, type Reading } from "@/data/threat-model";
import { READINGS_BY_SLUG } from "@/data/threat-readings";

/**
 * The shared model stores a score per question; the page renders a list of
 * named, weighted factors. This is the join between them: the name and the
 * weight come from the model, so a state cannot quietly carry its own.
 */
function factorsFrom(readings: Reading[]): ThreatFactor[] {
  return readings.map((reading) => {
    const definition = factorById(reading.factor);
    return {
      name: definition.name,
      score: reading.score,
      weight: definition.weight,
      evidence:
        reading.evidence ??
        "We hold no sourced evidence against this question for this state.",
      sources: reading.sources,
    };
  });
}

/**
 * The UK's threats and its alliances, on one scale each.
 *
 * The Russia score was the only state assessment on the site. This widens it,
 * using the same method: each factor scored 0–100 on its own evidence, then
 * weighted, weights summing to 100. Conservative throughout: documented
 * grey-zone activity is not an imminent-attack warning, and a strained
 * alliance is not a broken one.
 *
 * Two things keep this honest. Where the UK government has made a formal
 * designation we print it and score against it rather than around it: Russia
 * and Iran sit on the enhanced tier of the Foreign Influence Registration
 * Scheme and China does not, which is the clearest official signal available
 * about how the UK ranks them. And where the subject rejects the
 * characterisation, the rejection is printed next to the assessment.
 *
 * None of this is a government figure. The only official number on the threat
 * page is the JTAC terrorism level.
 */

export type Assessment = {
  slug: string;
  name: string;
  /**
   * A civic landmark, not anything loaded. A threat assessment illustrated
   * with soldiers or flags editorialises before a word has been read.
   */
  photo: PhotoSlug;
  photoAlt: string;
  /** "threat" scores pressure on the UK; "partnership" scores what the UK can rely on. */
  kind: "threat" | "partnership";
  /** One sentence for the index row. */
  summary: string;
  /** The fuller read, shown on the assessment itself. */
  standfirst: string;
  factors: ThreatFactor[];
  assessedOn: string;
  /** A formal UK designation, where one exists. Official, not ours. */
  official?: { label: string; detail: string; source: Source };
  /** The subject's own rejection of the characterisation, where it has made one. */
  dispute?: { text: string; source?: Source };
};

export const THREAT_BANDS = [
  { min: 0, max: 19, label: "Low", note: "No sustained state-level pressure evident." },
  { min: 20, max: 39, label: "Moderate", note: "Persistent hostile activity, largely routine in scale." },
  { min: 40, max: 59, label: "Elevated", note: "Sustained grey-zone pressure across several domains." },
  { min: 60, max: 79, label: "High", note: "Intensifying activity with direct risk to UK interests." },
  { min: 80, max: 100, label: "Severe", note: "Pressure approaching or crossing into open confrontation." },
] as const;

export const PARTNERSHIP_BANDS = [
  { min: 0, max: 19, label: "Broken", note: "Cooperation has effectively stopped." },
  { min: 20, max: 39, label: "Strained", note: "Working relations only, with real friction." },
  { min: 40, max: 59, label: "Functional", note: "Solid where it is institutionalised, uneven elsewhere." },
  { min: 60, max: 79, label: "Strong", note: "Deep commitments, honoured in practice." },
  { min: 80, max: 100, label: "Very strong", note: "Integrated to the point of interdependence." },
] as const;

/* ── Threats ──────────────────────────────────────────────────────────── */

/* ── Partnerships ─────────────────────────────────────────────────────── */

const usFactors: ThreatFactor[] = [
  {
    name: "Intelligence sharing",
    score: 85,
    weight: 25,
    evidence:
      "The Five Eyes partnership remains the deepest and most institutionalised part of the relationship, and continued to operate jointly through 2026: the partners issued a joint bulletin on Chinese intelligence recruitment in June, and their interior and security ministers agreed in August to act “swiftly and collectively” against state threats. Reporting in the spring suggested the UK may have adjusted some sharing over the legality of US strikes on suspected drug boats in the Caribbean; neither government confirmed a change.",
    sources: [
      {
        label: "GOV.UK, Five Country Ministerial communiqué 2026",
        url: "https://www.gov.uk/government/publications/five-country-ministerial-communique-2026/five-country-ministerial-communique-2026",
        date: "2026-08-28",
      },
      {
        label: "Atlantic Council, By alienating its intelligence partners, the US risks losing more than trust",
        url: "https://www.atlanticcouncil.org/dispatches/by-alienating-its-intelligence-partners-the-us-risks-losing-more-than-trust/",
        date: "2026-03-31",
      },
      {
        label: "House of Commons Library, Chinese state threat activities in the UK",
        url: "https://commonslibrary.parliament.uk/research-briefings/cbp-10417/",
        date: "2026-06-03",
      },
    ],
  },
  {
    name: "Defence and nuclear ties",
    score: 80,
    weight: 20,
    evidence:
      "The nuclear and defence-industrial relationship is treaty-based and long-run, and is the part of the partnership least exposed to a change of administration.",
    sources: [
      {
        label: "Institute for Government, The US-UK special relationship",
        url: "https://www.instituteforgovernment.org.uk/explainer/us-uk-special-relationship",
        date: "2026-01-01",
      },
    ],
  },
  {
    name: "Trade terms",
    score: 45,
    weight: 20,
    evidence:
      "The Economic Prosperity Deal agreed in May 2025 capped most additional US tariffs on UK goods at 10% and gave relief on steel and cars. The US Supreme Court struck down the basis for that tariff in February 2026, and since July UK goods have faced a 10% tariff under separate forced-labour rules. In June 2026 the President threatened a 100% tariff on countries with digital services taxes, which the UK has, saying it would “supersede Trade Deals”. In November the UK was left out of a new round of proposed US tariffs on 14 trading partners. A deal that exists but is publicly conditional is worth less than one that is settled.",
    sources: [
      {
        label: "ITV News, Trump to hit 60 countries with fresh tariffs including new 10% UK levy",
        url: "https://www.itv.com/news/2026-07-23/trump-to-hit-60-countries-with-fresh-tariffs-including-new-10-uk-levy",
        date: "2026-07-23",
      },
      {
        label: "LBC, Trump threatens 100% tariff on countries taxing US tech firms",
        url: "https://www.lbc.co.uk/article/trump-uk-tariff-tax-tech-firms-5HjdcCf_2/",
        date: "2026-06-26",
      },
      {
        label: "Wiley, USTR proposes new tariffs on 14 trading partners",
        url: "https://www.wiley.law/alert-USTR-Announces-Affirmative-Section-301-Determinations-and-Proposes-New-Tariffs-on-14-Trading-Partners-to-Address-Structural-Excess-Capacity",
        date: "2026-11-25",
      },
      {
        label: "Congressional Research Service, US-UK trade relations",
        url: "https://www.congress.gov/crs-product/R49037",
        date: "2026-01-01",
      },
      {
        label: "CNBC, The US-UK special relationship sours ahead of royal visit to Washington",
        url: "https://www.cnbc.com/2026/04/18/us-uk-special-relationship-trump-starmer-king-charles.html",
        date: "2026-04-18",
      },
    ],
  },
  {
    name: "Political alignment",
    score: 30,
    weight: 20,
    evidence:
      "The President has criticised NATO allies over Iran and singled out the UK, denigrating its military and its policies and questioning its loyalty. The tone between leaders warmed after the change of Prime Minister: at their first meeting, in September 2026, the President called Burnham a “great prime minister”. In the same month he said he would “review” the US position on the Falklands and called the Chagos deal “terrible”, and the Defence Secretary said the deal would not go ahead without US support; in December the US said it would reopen talks on it in the new year. Before that month's G20 in Miami, asked about Burnham's plan to confront Vladimir Putin over Ukraine, the President said he was “sure they'll be respectful”. Rhetoric is not policy, but sustained public criticism from the head of the allied government is a real cost to the relationship and is scored as one.",
    sources: [
      {
        label: "Fox News, Trump urges respectful G20 summit as UK Prime Minister vows to confront Putin",
        url: "https://www.foxnews.com/world/trump-urges-respectful-g20-summit-uk-prime-minister-vows-confront-putin-zoom",
        date: "2026-12-14",
      },
      {
        label: "The Telegraph via Yahoo News, US to reopen Chagos negotiations with Britain in new year",
        url: "https://www.yahoo.com/news/politics/articles/us-reopen-chagos-negotiations-britain-113647238.html",
        date: "2026-12-10",
      },
      {
        label: "Euronews, Burnham touts 'good connection' with Trump as pair meet for first time in New York",
        url: "https://euronews.com/2026/09/22/burnham-touts-good-connection-with-trump-as-pair-meet-for-first-time-in-new-york",
        date: "2026-09-22",
      },
      {
        label: "AJ Bell (PA), UK support for Falklands 'unwavering' as Trump reviews US position",
        url: "https://www.ajbell.co.uk/news/articles/uk-support-falklands-unwavering-trump-reviews-us-position",
        date: "2026-09-01",
      },
      {
        label: "LBC, Chagos deal on hold as Defence Secretary says it can't proceed without US support",
        url: "https://www.lbc.co.uk/news/exclusive/chagos-deal-on-hold-as-defence-secretary-cant-proceed-us-support/",
        date: "2026-09-23",
      },
      {
        label: "CNBC, The US-UK special relationship sours ahead of royal visit to Washington",
        url: "https://www.cnbc.com/2026/04/18/us-uk-special-relationship-trump-starmer-king-charles.html",
        date: "2026-04-18",
      },
    ],
  },
  {
    name: "Operational alignment",
    score: 45,
    weight: 15,
    evidence:
      "The UK declined to join offensive US and Israeli action against Iran in late February 2026, then provided defensive support for UK bases and allies in the region from early March. The Burnham government has kept the policy of allowing the US to use UK bases for defensive operations. Divergence on the offensive question, convergence on defence of shared assets.",
    sources: [
      {
        label: "Congressional Research Service, The United Kingdom: background and relations with the United States",
        url: "https://www.everycrsreport.com/files/2026-12-02_R49527_8cf2c707828896dc5c3d7494f18bb20aed6fea4a.pdf",
        date: "2026-12-02",
      },
      {
        label: "CNBC, The US-UK special relationship sours ahead of royal visit to Washington",
        url: "https://www.cnbc.com/2026/04/18/us-uk-special-relationship-trump-starmer-king-charles.html",
        date: "2026-04-18",
      },
    ],
  },
];

const natoFactors: ThreatFactor[] = [
  {
    name: "Spending against the agreed target",
    score: 65,
    weight: 25,
    evidence:
      "NATO members agreed in June 2025 to reach 5% of GDP by 2035: 3.5% on core defence and 1.5% on related security. NATO estimates UK core defence spending at 2.32% of GDP in 2025 and 2.56% in 2026, by calendar year. On the government's own financial-year plan, now fully funded, spending reaches 2.7% from 2027-28. The October 2026 Budget set 2030 as the target date for 3%, which is not yet funded (the OBR puts the extra cost at £17.3bn in 2029-30), and restated 3.5% by 2035, with the path to be set out at the 2027 Spending Review. On a stated and partly funded path to the target; not there yet.",
    sources: [
      {
        label: "NATO, Defence investment of NATO countries (2014-2026)",
        url: "https://www.nato.int/content/dam/nato/webready/documents/finance/def-exp-2026-en.pdf",
        date: "2026-07-03",
      },
      {
        label: "MOD and HM Treasury, The Defence Investment Plan: funding explainer",
        url: "https://www.gov.uk/government/publications/the-defence-investment-plan/the-defence-investment-plan-funding-explainer",
        date: "2026-06-30",
      },
      {
        label: "HM Treasury, Budget 2026",
        url: "https://www.gov.uk/government/publications/budget-2026-document/budget-2026-html",
        date: "2026-10-28",
      },
      {
        label: "Forces News, Govt aims to spend 3% of GDP on defence by 2030",
        url: "https://www.forcesnews.com/politics/govt-aims-spend-3-gdp-defence-2030-chancellor-says-not-everyones-convinced",
        date: "2026-10-28",
      },
    ],
  },
  {
    name: "Operational contribution",
    score: 70,
    weight: 25,
    evidence:
      "The UK remains one of the alliance's principal contributors of deployable capability, and its own naval activity around UK waters (116 Royal Navy activations in 2025–26) is conducted as part of that posture. In autumn 2026 HMS Prince of Wales led Operation Firecrest in the Arctic and North Atlantic under NATO command, and NATO's Secretary General named the UK among allies acting against Russia's shadow fleet. How much more it could send is in doubt: in December the All-Party Parliamentary Group on Rearmament reported that only around half the RAF's fighter jets are ready to fly, that munitions stockpiles are too low, and that the UK could not deploy an armoured battlegroup of 1,000 troops at pace. The Ministry of Defence points to its troops in Estonia and a brigade held at high readiness.",
    sources: [
      {
        label: "LBC, Britain 'will not be ready for war in 1,000 days', MPs and peers warn",
        url: "https://www.lbc.co.uk/article/wes-streeting-war-britain-russia-fail-1000-days-mp-5HjdpNK_2/",
        date: "2026-12-14",
      },
      {
        label: "Forces News, Firecrest 2.0: HMS Prince of Wales sails for High North",
        url: "https://www.forcesnews.com/services/navy/firecrest-20-hms-prince-wales-sails-high-north-f-35s-and-submarine-hunters",
        date: "2026-10-19",
      },
      {
        label: "NATO, Secretary General's press conference after the meeting of foreign ministers",
        url: "https://nato.int/en/news-and-events/events/transcripts/2026/12/02/press-conference-by-nato-secretary-general-following-the-meeting-of-nato-ministers-of-foreign-affairs",
        date: "2026-12-02",
      },
      {
        label: "UK Defence Journal, Royal Navy shadowed 61 Russian warships around UK waters",
        url: "https://ukdefencejournal.org.uk/royal-navy-shadowed-61-russian-warships-around-uk-waters/",
        date: "2026-08-05",
      },
    ],
  },
  {
    name: "Alliance cohesion",
    score: 45,
    weight: 20,
    evidence:
      "Public criticism of allies by the US administration over the Iran conflict, and questions raised about the UK specifically, are a strain on cohesion at the political level even where military integration is unaffected. In November 2026, when Russian missiles and a drone came down in Poland, NATO's Secretary General called it a “grave violation” while the President said they had landed “by mistake”; in December the Secretary General said there was “no consensus” on intercepting Russian missiles before they reach allied airspace. On 7 December the President said a budget dispute in Congress could force him to move US troops out of Europe; Congress settled it four days later. A US review of its forces in Europe has missed its provisional December deadline, with no new date.",
    sources: [
      {
        label: "Reuters via CBC, Trump administration ready to halt Ukraine intelligence support, move troops from Europe if shutdown occurs",
        url: "https://www.cbc.ca/news/world/us-defence-memo-shutdown-ukraine-war-9.7452167",
        date: "2026-12-08",
      },
      {
        label: "Stars and Stripes, Pentagon review of US troop levels in Europe delayed, reports say",
        url: "https://www.stripes.com/theaters/europe/2026-11-27/europe-force-posture-review-delayed-23593261.html",
        date: "2026-11-27",
      },
      {
        label: "NPR, Senate passes stopgap bill to extend government funding, averting a shutdown",
        url: "https://www.npr.org/2026/12/11/nx-s1-6071977/government-funding-shutdown-deadline-senate-vote",
        date: "2026-12-11",
      },
      {
        label: "Al Jazeera, Russian missiles hit Poland: what happened, and could NATO respond?",
        url: "https://www.aljazeera.com/news/2026/11/21/russian-missiles-hit-poland-what-happened-and-could-nato-respond",
        date: "2026-11-21",
      },
      {
        label: "NATO, Secretary General's press conference after the meeting of foreign ministers",
        url: "https://nato.int/en/news-and-events/events/transcripts/2026/12/02/press-conference-by-nato-secretary-general-following-the-meeting-of-nato-ministers-of-foreign-affairs",
        date: "2026-12-02",
      },
      {
        label: "CNBC, The US-UK special relationship sours ahead of royal visit to Washington",
        url: "https://www.cnbc.com/2026/04/18/us-uk-special-relationship-trump-starmer-king-charles.html",
        date: "2026-04-18",
      },
    ],
  },
  {
    name: "Nuclear contribution",
    score: 80,
    weight: 15,
    evidence:
      "The UK is one of the alliance's three nuclear powers and the deterrent is committed to NATO. This is the most stable element of the UK's contribution and the least sensitive to the year's politics.",
    sources: [
      {
        label: "Institute for Government, UK defence spending",
        url: "https://www.instituteforgovernment.org.uk/explainer/uk-defence-spending",
        date: "2026-01-01",
      },
    ],
  },
  {
    name: "Delivery against the Strategic Defence Review",
    score: 55,
    weight: 15,
    evidence:
      "The Defence Investment Plan of June 2026 set out £298bn to deliver the Strategic Defence Review, and the October 2026 Budget fully funded it. In November the National Audit Office found the Ministry of Defence had only limited assurance it could deliver all of it: mature plans existed for £2.4bn of £10.7bn in planned efficiency savings, and much of the cost falls after 2030. The money is now committed; delivery is not yet demonstrated.",
    sources: [
      {
        label: "National Audit Office, £298bn defence plan lays foundations for SDR delivery but cost pressures remain",
        url: "https://www.nao.org.uk/press-releases/298bn-defence-plan-lays-foundations-for-sdr-delivery-but-cost-pressures-remain/",
        date: "2026-11-25",
      },
      {
        label: "HM Treasury, Budget 2026",
        url: "https://www.gov.uk/government/publications/budget-2026-document/budget-2026-html",
        date: "2026-10-28",
      },
      {
        label: "IFS, UK defence spending: composition, commitments and challenges",
        url: "https://ifs.org.uk/publications/uk-defence-spending-composition-commitments-and-challenges",
        date: "2025-09-01",
      },
      {
        label: "Chatham House, Will Britain face up to its huge new defence bill?",
        url: "https://www.chathamhouse.org/publications/the-world-today/2026-03/will-britain-face-its-huge-new-defence-bill",
        date: "2026-03-01",
      },
    ],
  },
];

const europeFactors: ThreatFactor[] = [
  {
    name: "The Franco-British treaty framework",
    score: 75,
    weight: 25,
    evidence:
      "Defence cooperation with France runs on the 2010 Lancaster House treaties, the most structural part of the bilateral relationship, since modernised in a follow-on agreement. Treaty-based and durable across changes of government on both sides: in October 2026 the two countries held their first joint nuclear defence exercise, under the 2025 Northwood Declaration.",
    sources: [
      {
        label: "GOV.UK, UK and France deepen nuclear defence ties in first joint exercise",
        url: "https://www.gov.uk/government/news/uk-france-deepen-nuclear-defence-ties-in-first-joint-exercise",
        date: "2026-10-23",
      },
      {
        label: "House of Commons Library, UK-French defence cooperation: a decade on from Lancaster House",
        url: "https://commonslibrary.parliament.uk/research-briefings/cbp-9743/",
        date: "2026-01-01",
      },
      {
        label: "House of Commons Library, UK relations with France",
        url: "https://commonslibrary.parliament.uk/research-briefings/cdp-2026-0005/",
        date: "2026-01-01",
      },
    ],
  },
  {
    name: "The EU Security and Defence Partnership",
    score: 65,
    weight: 25,
    evidence:
      "The UK and EU signed a Security and Defence Partnership at the first EU-UK summit on 19 May 2025, providing for regular cooperation on maritime, space and cyber security among other areas. At the second summit, on 20 November 2026, they concluded negotiations on UK participation in EU civilian crisis-management missions and welcomed progress towards UK participation in two EU defence projects, on military mobility and logistics hubs. Moving from a framework for talking to signed instruments; most of the rest is still intent.",
    sources: [
      {
        label: "GOV.UK, UK-EU Summit 2026: joint statement",
        url: "https://www.gov.uk/government/publications/ukeu-summit-2026-key-documents/uk-eu-summit-2026-joint-statement-html",
        date: "2026-11-20",
      },
      {
        label: "ECFR, Channelling security: a new era for EU-UK defence cooperation",
        url: "https://ecfr.eu/article/channelling-security-a-new-era-for-eu-uk-defence-cooperation/",
        date: "2025-05-19",
      },
    ],
  },
  {
    name: "Defence-industrial integration",
    score: 40,
    weight: 20,
    evidence:
      "Talks on UK participation in the EU's €150bn SAFE defence-procurement instrument collapsed in November 2025, with the UK citing value for money, and the UK is not joining the EU's new defence fund. In July 2026 the UK signed up to the EU's €90bn Ukraine Support Loan, which opens EU-financed defence purchases for Ukraine to UK companies; the November summit welcomed it as “a major step forward”. SAFE remains closed, and this is still the weakest part of the picture.",
    sources: [
      {
        label: "GOV.UK, Joint statement on UK participation under the Ukraine Support Loan",
        url: "https://gov.uk/government/news/joint-statement-of-the-united-kingdom-and-the-european-union-on-united-kingdom-participation-under-the-ukraine-support-loan-13-july-2026",
        date: "2026-07-13",
      },
      {
        label: "GOV.UK, UK-EU Summit 2026: joint statement",
        url: "https://www.gov.uk/government/publications/ukeu-summit-2026-key-documents/uk-eu-summit-2026-joint-statement-html",
        date: "2026-11-20",
      },
      {
        label: "Chatham House, The UK will not join the EU's new defence fund",
        url: "https://www.chathamhouse.org/2025/12/uk-will-not-join-eus-new-defence-fund-can-uk-eu-security-reset-still-succeed",
        date: "2025-12-01",
      },
    ],
  },
  {
    name: "Practical cooperation",
    score: 60,
    weight: 15,
    evidence:
      "Cooperation on maritime security, undersea infrastructure and support to Ukraine continues at working level and is where most of the day-to-day value sits.",
    sources: [
      {
        label: "Parliament, The UK contribution to European security: government response",
        url: "https://publications.parliament.uk/pa/cm5901/cmselect/cmdfence/1658/report.html",
        date: "2026-01-01",
      },
    ],
  },
  {
    name: "Trajectory",
    score: 60,
    weight: 15,
    evidence:
      "The second EU-UK summit, delayed from the spring, was held on 20 November 2026 and produced concrete agreements, including a common food and plant-health area from March 2028 and linked emissions trading from January 2028. The direction of travel is toward closer cooperation; the pace is slow.",
    sources: [
      {
        label: "GOV.UK, UK-EU Summit 2026: explainer",
        url: "https://www.gov.uk/government/publications/ukeu-summit-2026-key-documents/uk-eu-summit-2026-explainer-html",
        date: "2026-11-20",
      },
    ],
  },
];

/* ── The assessments ──────────────────────────────────────────────────── */

const ASSESSED_ON = "2026-12-14";

export const assessments: Assessment[] = [
  {
    slug: "russia",
    name: "Russia",
    photo: "russia",
    photoAlt: "The walls of the Moscow Kremlin and the Spasskaya Tower",
    kind: "threat",
    summary: "Rising pressure on infrastructure, at sea and online, including an attack on UK energy.",
    standfirst:
      "A cyber attack on Britain's energy sector that the government blames on Russia's FSB, submarine activity around UK undersea cables, a high tempo of naval transits shadowed in UK waters, and continuing sabotage. Not a warning of war: British intelligence judges that Russia “almost certainly does not want war with NATO”, the Ukraine war still absorbs most Russian conventional capacity, and no UK national threat level has been raised on account of Russia.",
    factors: factorsFrom(READINGS_BY_SLUG.russia),
    assessedOn: RUSSIA_ASSESSED_ON,
    official: {
      label: "Enhanced tier, Foreign Influence Registration Scheme",
      detail:
        "Specified from 1 July 2025: one of two states so designated. Any arrangement to act in the UK for the Russian state must be registered, commercial or political.",
      source: {
        label: "Sullivan & Cromwell, UK Foreign Influence Registration Scheme goes live",
        url: "https://www.sullcrom.com/insights/memo/2025/July/UK-Foreign-Influence-Registration-Scheme-Goes-Live",
        date: "2025-07-01",
      },
    },
    dispute: {
      text: "Russia's embassy in London called the UK's undersea-cable allegations \"completely groundless\" in January 2025, and denied them again in April 2026.",
      source: {
        label: "Reuters via Yahoo News, Russia says it does not threaten undersea cables after UK raises alarm",
        url: "https://www.yahoo.com/news/russia-says-does-not-threaten-124105991.html",
        date: "2025-01-24",
      },
    },
  },
  {
    slug: "iran",
    name: "Iran",
    photo: "iran",
    photoAlt: "The Azadi Tower in Tehran",
    kind: "threat",
    summary: "The most direct pressure of the three: plots against people living here.",
    standfirst:
      "The Prime Minister has attributed a plot against RAF Fairford to Iran's Revolutionary Guard, and MI5 reports more than fifty Iran-linked arrests in the UK in a year, the work run substantially through criminal proxies. Police say Iran is now the largest part of their national security casework. Iran sits alongside Russia on the enhanced tier of the Foreign Influence Registration Scheme, and the Revolutionary Guard was designated under new state-threats law in July 2026. The score is held down by the disruption record: most of the known plots were stopped, though an arson campaign was carried out.",
    factors: factorsFrom(READINGS_BY_SLUG.iran),
    assessedOn: ASSESSED_ON,
    official: {
      label: "Enhanced tier, Foreign Influence Registration Scheme",
      detail:
        "Specified from 1 July 2025, alongside Russia. In July 2026 the Islamic Revolutionary Guard Corps was also designated under the new National Security (State Threats) Act.",
      source: {
        label: "Sullivan & Cromwell, UK Foreign Influence Registration Scheme goes live",
        url: "https://www.sullcrom.com/insights/memo/2025/July/UK-Foreign-Influence-Registration-Scheme-Goes-Live",
        date: "2025-07-01",
      },
    },
    dispute: {
      text: "Iran's ambassador in London has denied any Iranian involvement in the plot against RAF Fairford.",
      source: {
        label: "The National, Burnham challenged over IRGC after airbase plot",
        url: "https://www.thenationalnews.com/news/uk/2026/10/12/iran-smells-weakness-burnham-challenged-over-irgc-after-airbase-plot/",
        date: "2026-10-12",
      },
    },
  },
  {
    slug: "china",
    name: "China",
    photo: "china",
    photoAlt: "The Great Hall of the People, Beijing",
    kind: "threat",
    summary: "Broad espionage and cyber activity, but no top-tier UK designation.",
    standfirst:
      "Espionage alerts to parliamentarians and universities, a Five Eyes bulletin on intelligence officers posing as recruiters, the first convictions for China-connected national security offences, and continual cyber activity. Two things hold the score below Russia and Iran: no sabotage, arson or lethal plotting here has been laid at China's door, and the UK has not placed China on the enhanced tier of the Foreign Influence Registration Scheme, having considered specifying selected state-linked bodies instead.",
    factors: factorsFrom(READINGS_BY_SLUG.china),
    assessedOn: ASSESSED_ON,
    dispute: {
      text: "China's government has lodged formal representations with the UK rejecting the espionage allegations.",
      source: {
        label: "GlobalSecurity, China lodges stern representations with the UK over espionage claims",
        url: "https://www.globalsecurity.org/intell/library/news/2025/intell-251119-globaltimes01.htm",
        date: "2025-11-19",
      },
    },
  },
  {
    slug: "united-states",
    name: "United States",
    photo: "united-states",
    photoAlt: "The United States Capitol, Washington DC",
    kind: "partnership",
    summary: "Institutionally deep, politically strained.",
    standfirst:
      "The split runs down the middle of this one. Intelligence sharing and the nuclear and defence-industrial relationship are treaty-based and appear unaffected; trade terms are conditional and have been publicly threatened, and the President has criticised the UK's military and policies directly. The parts held together by institutions are holding; the parts held together by politics are not.",
    factors: usFactors,
    assessedOn: ASSESSED_ON,
  },
  {
    slug: "nato",
    name: "NATO",
    photo: "nato",
    photoAlt: "NATO headquarters, Brussels",
    kind: "partnership",
    summary: "A leading contributor on a stated path to the new spending target.",
    standfirst:
      "The UK is one of three nuclear powers in the alliance and a principal contributor of deployable capability. NATO estimates it will spend 2.56% of GDP on core defence in 2026, against a target of 3.5% by 2035. The government's funded plan reaches 2.7% from 2027-28, with 3% targeted for 2030 but not yet funded: a credible path on paper, most of it falling beyond this Parliament, and the National Audit Office has only limited assurance the plan behind it can be delivered in full. How much of the force is ready to deploy today is in question too.",
    factors: natoFactors,
    assessedOn: ASSESSED_ON,
  },
  {
    slug: "europe",
    name: "France & the EU",
    photo: "europe-eu",
    photoAlt: "The Berlaymont building, seat of the European Commission",
    kind: "partnership",
    summary: "Treaty ties with France hold; the EU reset is moving, except on procurement.",
    standfirst:
      "Defence cooperation with France rests on the Lancaster House treaties and is the most durable part of the picture. The EU Security and Defence Partnership signed in May 2025 gave the relationship a framework, and the November 2026 summit added a concluded agreement on civilian missions. Talks on joining the EU's €150bn defence-procurement instrument collapsed in November 2025 over value for money; UK firms' route into EU-funded defence buying now runs through the Ukraine Support Loan instead.",
    factors: europeFactors,
    assessedOn: ASSESSED_ON,
  },
];

/* ── Scoring ──────────────────────────────────────────────────────────── */

export function scoreOf(assessment: Assessment): number {
  return Math.round(
    assessment.factors.reduce((total, f) => total + f.score * f.weight, 0) / 100
  );
}

export function bandOf(assessment: Assessment) {
  const score = scoreOf(assessment);
  const bands = assessment.kind === "threat" ? THREAT_BANDS : PARTNERSHIP_BANDS;
  return bands.find((b) => score >= b.min && score <= b.max) ?? bands[0];
}

/** Weights must sum to 100 or the composite is not what it claims to be. */
export function weightsAreSound(assessment: Assessment): boolean {
  return assessment.factors.reduce((total, f) => total + f.weight, 0) === 100;
}

export const threats = assessments
  .filter((a) => a.kind === "threat")
  .sort((a, b) => scoreOf(b) - scoreOf(a));

export const partnerships = assessments
  .filter((a) => a.kind === "partnership")
  .sort((a, b) => scoreOf(b) - scoreOf(a));

export const assessmentBySlug = Object.fromEntries(
  assessments.map((a) => [a.slug, a])
) as Record<string, Assessment>;

export const STATES_CAVEAT = russiaCaveat;
