import counts from "@/data/generated/mp-counts.json";
import type { Party, PartySlug } from "@/lib/types";

/**
 * Party dossiers.
 *
 * Ground rules for this file, because it is the part of the site most likely
 * to be accused of bias:
 *   • "concerns" lists documented, attributable matters: court cases,
 *     regulator findings, published academic classification, reporting from
 *     named outlets. It never states a verdict of our own.
 *   • Where a party disputes a characterisation, the dispute is printed next
 *     to it.
 *   • Spectrum positions are editorial and explained at /how-we-work.
 *   • The number of MPs is Parliament's, kept by scripts/check-mps.mjs. Only
 *     how a party got there (mpsNote) is written by hand.
 */

/** Sitting MPs, by the name Parliament gives the party. */
const MPS: Record<string, number> = counts.parties;

/**
 * When the party dossiers were last reviewed.
 *
 * Hand-maintained, like POLL_AVERAGE_AS_OF and IMMIGRATION_AS_OF, because
 * this file is curated rather than fetched. It is what the sitemap tells
 * crawlers about the party and comparison pages, so move it when you change
 * a policy row or a leadership entry, and leave it alone for a typo fix.
 */
export const PARTIES_AS_OF = "2026-12-14";

export const parties: Party[] = [
  /* ── Labour ──────────────────────────────────────────────────────────── */
  {
    slug: "labour",
    name: "The Labour Party",
    shortName: "Labour",
    colour: "#e4003b",
    spectrum: -3,
    spectrumNote:
      "Centre-left. In office since 2024 on a broadly fiscally orthodox platform; the Burnham leadership is positioned to its predecessor's left on public ownership and devolution.",
    spectrumGloss: "In office, fiscally orthodox, led from the party's left.",
    founded: "1900",
    mps: MPS.Labour,
    mpsNote: "The party won 411 at the 2024 general election.",
    summary:
      "The party of government since July 2024, and since 20 July 2026 led by Andy Burnham following Keir Starmer's resignation. Burnham inherited a party that had fallen to 16% in some polls in May 2026; by December it led the published averages again, in the high twenties.",
    ideology: ["Centre-left", "Social democracy", "Trade union links"],
    policies: [
      {
        area: "immigration",
        summary: "Longer waits for settlement; care workers keep a five-year route",
        source: {
          label: "ITV News, Home secretary scraps plan to make migrant care workers wait 15 years for settled status",
          url: "https://www.itv.com/news/2026-11-02/home-secretary-waters-down-immigration-reform-plans",
          date: "2026-11-02",
        },
        position:
          "Home Secretary Shabana Mahmood's settlement reforms, set out to the Commons on 2 November 2026, keep a five-year route to settlement for care workers who earn at least £25,000, while refugees who arrived by small boat would wait 20 years, or 30 if they are not in work or study. The government points to net migration of 77,000 in the year to June 2026 as evidence it has \"restored control\".",
        caveat:
          "The care-worker route was softened from the original November 2025 proposals, under which care workers could have waited up to 15 years.",
      },
      {
        area: "economy",
        summary: "Fiscal rules kept; temporary bank levy funds energy help",
        source: {
          label: "HM Treasury, Budget 2026: breathing space for today, hope for the future",
          url: "https://www.gov.uk/government/news/budget-2026-breathing-space-for-today-hope-for-the-future",
          date: "2026-10-28",
        },
        position:
          "Budget 2026 keeps the government's fiscal rules, with £15bn of headroom in 2029-30, and says it \"rejects broad-based tax rises\". Energy support is funded by raising the bank corporation tax surcharge from 3% to 6% for 15 months, and tax rates on savings and property income rise by two points from April 2027. From April 2027 pensioners whose income does not exceed the full new State Pension will pay no income tax.",
        caveat:
          "The Budget makes no change to the working-age personal allowance, which Burnham had called \"the thing I heard most on the doorsteps\".",
      },
      {
        area: "health",
        summary: "National Care Service next Parliament, funded by a triple lock change",
        source: {
          label: "politics.co.uk, Andy Burnham's Labour conference speech in full",
          url: "https://www.politics.co.uk/2026/09/britain-has-been-on-the-wrong-path-andy-burnhams-labour-conference-speech-in-full/",
          date: "2026-09-29",
        },
        position:
          "A National Care Service for England, giving older people personal care free at the point of use, to be introduced in the next Parliament and funded \"not through borrowing\" but by adjusting the state pension triple lock from April 2030, so that the pension keeps its value relative to earnings as reached in 2029 rather than ratcheting above it. Baroness Casey's commission on adult social care reports in 2027. The Tobacco and Vapes Act, passed in April 2026, makes it illegal to sell cigarettes to anyone born after 2008.",
        caveat:
          "The Treasury estimates the triple lock change will cut State Pension spending by £15bn a year by the late 2030s; the cost of the care service itself has not been published.",
      },
      {
        area: "housing",
        summary: "Council housebuilding drive, first-home help and leasehold reform",
        source: {
          label: "politics.co.uk, Andy Burnham's Labour conference speech in full",
          url: "https://www.politics.co.uk/2026/09/britain-has-been-on-the-wrong-path-andy-burnhams-labour-conference-speech-in-full/",
          date: "2026-09-29",
        },
        position:
          "Burnham's \"Everyone In\" policy aims to end the need for rough sleeping, alongside what he calls the biggest council housebuilding programme since the post-war era, with Right to Buy removed from newly built council homes. Budget 2026 added £1.5bn for social and affordable housing and a Your First Home scheme the Treasury says will help 70,000 people buy. A bill introduced on 19 November 2026 would cap ground rent at £250 a year and make commonhold the norm for most new flats.",
      },
      {
        area: "energy",
        summary: "VAT off electricity bills; a publicly owned Great British Grid",
        source: {
          label: "HM Treasury, Budget 2026",
          url: "https://www.gov.uk/government/publications/budget-2026-document/budget-2026-html",
          date: "2026-10-28",
        },
        position:
          "VAT on household electricity was cut from 5% to zero from 1 October 2026 to 1 July 2027, and Budget 2026 added a £100 payment for up to 20 million households in England. No new policy costs are to be added to bills until a cost control framework is set at the 2027 spending review, and a publicly owned Great British Grid is planned as a branch of Great British Energy. The government keeps its manifesto commitment to issue no new licences to explore new oil and gas fields.",
      },
      {
        area: "defence",
        summary: "Defence to 3% of GDP by 2030 and 3.5% by 2035",
        source: {
          label: "HM Treasury, Budget 2026: breathing space for today, hope for the future",
          url: "https://www.gov.uk/government/news/budget-2026-breathing-space-for-today-hope-for-the-future",
          date: "2026-10-28",
        },
        position:
          "Budget 2026 fully funds the £15bn Defence Investment Plan, including £4.7bn that was previously unfunded, by reprioritising capital budgets across government, taking defence spending to 2.7% of GDP in 2027-28. The government has set 2030 as the target date for 3% and says the 2027 spending review will show how it meets the NATO commitment of 3.5% by 2035. Burnham has pledged to be \"steadfast\" in support for Ukraine.",
        caveat:
          "The 3% target is not yet funded: the OBR puts the extra cost at £17.3bn in 2029-30.",
      },
      {
        area: "crime",
        summary: "13,000 more neighbourhood police and PCSOs by 2029",
        source: {
          label: "Full Fact, Has the government delivered 13,000 additional neighbourhood police?",
          url: "https://fullfact.org/government-tracker/13000-neighbourhood-police/",
          date: "2026-06-23",
        },
        position:
          "The Neighbourhood Policing Guarantee, carried over from the Starmer government, promises 13,000 additional neighbourhood police officers, PCSOs and special constables in England and Wales by 2029. The first-year target was an increase of 2,972 officers and PCSOs by March 2026.",
        caveat:
          "Full Fact rated the pledge \"appears on track\" in June 2026.",
      },
      {
        area: "education",
        summary: "Vocational GCSEs and equal standing for technical routes",
        source: {
          label: "DfE, Curriculum overhaul matched by testing shake-up to help every child succeed",
          url: "https://www.gov.uk/government/news/curriculum-overhaul-matched-by-testing-shake-up-to-help-every-child-succeed",
          date: "2026-11-30",
        },
        position:
          "Burnham has pledged to \"rebuild a system of comprehensive education\" with parity between academic and technical routes, including a 45-day work placement between 16 and 18 and an apprenticeship at 18. Curriculum reforms set out on 30 November 2026 add new vocational GCSEs, move away from the EBacc measure and cut around three hours from average GCSE exam time. VAT on private school fees, charged since January 2025, remains in place.",
      },
      {
        area: "culture",
        summary: "Licence fee kept to 2027; funding after that undecided",
        source: {
          label: "ITV News (PA), Extending BBC licence fee to streamers is not comparable to poll tax, Reynolds",
          url: "https://www.itv.com/news/2026-12-06/extending-bbc-licence-fee-to-streamers-is-not-comparable-to-poll-tax-reynolds",
          date: "2026-12-06",
        },
        position:
          "The government is committed to the licence fee until the current BBC charter ends in December 2027 and says it will soon set out how the BBC is funded after that. It has not confirmed reported plans to extend the fee to subscribers of streaming services; Business Secretary Jonathan Reynolds has said \"more people use it than pay for it\".",
        caveat:
          "As of 6 December 2026 the streaming proposal had been reported but not announced, and the funding decision had not been published.",
      },
      {
        area: "europe",
        summary: "Closer EU ties within red lines; electoral reform commission",
        source: {
          label: "ITV News, 'Range of options' for UK-EU relationship and rejoining 'unthinkable' without referendum, PM says",
          url: "https://www.itv.com/news/2026-11-23/reversing-brexit-unthinkable-without-referendum-pm-says",
          date: "2026-11-23",
        },
        position:
          "At the UK-EU summit on 20 November 2026 the government agreed a food and agriculture deal ending most checks from March 2028, a link to the EU emissions trading system and a youth experience scheme capped at 100,000 visas a year. Burnham says the manifesto red lines (no single market, customs union or free movement) hold for this Parliament, and that rejoining would be \"unthinkable\" without a referendum. At home he has launched a national commission on electoral reform, promising a manifesto commitment to change the voting system.",
      },
    ],
    policySources: [
      {
        label: "Yahoo News, Andy Burnham's main policy pledges, and what they mean for you",
        url: "https://www.yahoo.com/news/politics/articles/andy-burnham-key-policies-083422419.html",
        date: "2026-07-20",
      },
      {
        label: "Travers Smith, What to expect from Andy Burnham: legal and policy changes",
        url: "https://www.traverssmith.com/knowledge/knowledge-container/what-to-expect-from-andy-burnham-potential-legal-and-policy-changes-under-the-new-uk-prime-minister/",
        date: "2026-07-01",
      },
      {
        label: "politics.co.uk, Andy Burnham's Labour conference speech in full",
        url: "https://www.politics.co.uk/2026/09/britain-has-been-on-the-wrong-path-andy-burnhams-labour-conference-speech-in-full/",
        date: "2026-09-29",
      },
      {
        label: "HM Treasury, Budget 2026",
        url: "https://www.gov.uk/government/publications/budget-2026-document/budget-2026-html",
        date: "2026-10-28",
      },
      {
        label: "House of Commons Library, The future of the BBC licence fee",
        url: "https://commonslibrary.parliament.uk/research-briefings/cbp-10050/",
      },
      {
        label: "House of Commons Library, VAT on private school fees",
        url: "https://commonslibrary.parliament.uk/research-briefings/cbp-10125/",
      },
    ],
    credibility: [
      "Won a Commons majority at the 2024 general election and has governed since.",
      "Burnham was elected Mayor of Greater Manchester three times and served as Health Secretary and Chief Secretary to the Treasury under Brown.",
      "He took the leadership on 379 nominations (over 94% of Labour MPs), and was unopposed.",
    ],
    concerns: [
      "Seven Prime Ministers in ten years, two of them Labour, is itself the instability Burnham says he was chosen to end.",
      "The Mandelson affair ran through the first half of 2026: he resigned from the party on 1 February and the Lords on 3 February over the Epstein files, and was arrested on 23 February on suspicion of misconduct in public office. Downing Street's chief of staff and communications director both resigned in the fallout.",
      "Two-thirds (66%) told Ipsos in December 2026 they were dissatisfied with how the government is running the country, and dissatisfaction with Burnham had risen seven points since October to 52%.",
      "The Greens took Gorton and Denton from Labour in February 2026 (the first Green by-election gain in history) with Labour third.",
      "The Greens came second in Holborn and St Pancras in October 2026 on 32.8%, up 22.4 points, though Labour held Keir Starmer's former seat.",
    ],
    leader: {
      slug: "andy-burnham",
      name: "Andy Burnham",
      role: "Leader and Prime Minister",
      seat: "MP for Makerfield",
      background:
        "MP for Leigh 2001–2017, Chief Secretary to the Treasury and Health Secretary under Gordon Brown, then Mayor of Greater Manchester from 2017 to 2026. Ran for the Labour leadership in 2010 and 2015, losing both times.",
      credibility:
        "Three mayoral election wins; ran Greater Manchester's devolved transport, housing and health budgets. Ipsos found 35% picking him as the most capable Prime Minister in September 2026, against 15% for Kemi Badenoch and 14% for Nigel Farage.",
      concerns:
        "Was blocked from standing in the Gorton and Denton by-election in January 2026, and needed a second by-election, in Makerfield, to re-enter the Commons and become eligible for the leadership.",
      sources: [
        {
          label: "CFR, Andy Burnham: what to expect from the UK's new Prime Minister",
          url: "https://www.cfr.org/articles/andy-burnham-what-to-expect-from-the-uks-new-prime-minister",
        },
      ],
    },
    // The party's elected deputy leader. Louise Haigh, First Secretary of
    // State, is the government's most senior minister after the PM and sits
    // in the frontbench list.
    deputy: {
      slug: "lucy-powell",
      name: "Lucy Powell",
      role: "Deputy Leader and Education Secretary",
      seat: "MP for Manchester Central",
      background:
        "Elected deputy leader of the Labour Party in October 2025; appointed Education Secretary by Burnham in July 2026.",
    },
    frontbench: [
      { slug: "louise-haigh", name: "Louise Haigh", role: "First Secretary of State and Chancellor of the Duchy of Lancaster", seat: "MP for Sheffield Heeley", background: "Appointed on 20 July 2026. The office of Deputy Prime Minister is vacant." },
      { slug: "john-healey", name: "John Healey", role: "Chancellor of the Exchequer", seat: "MP for Rawmarsh and Conisbrough" },
      { slug: "ed-miliband", name: "Ed Miliband", role: "Foreign Secretary", seat: "MP for Doncaster North", background: "Leader of the Labour Party 2010–2015 and Energy Secretary until July 2026." },
      { slug: "shabana-mahmood", name: "Shabana Mahmood", role: "Home Secretary", seat: "MP for Birmingham Ladywood" },
      { slug: "wes-streeting", name: "Wes Streeting", role: "Defence Secretary", seat: "MP for Ilford North", background: "Health Secretary from 2024 until resigning on 14 May 2026; back in the Cabinet since July 2026." },
      { slug: "yvette-cooper", name: "Yvette Cooper", role: "Health Secretary", seat: "MP for Pontefract, Castleford and Knottingley", background: "Home Secretary from 2024 to 2025, then Foreign Secretary until July 2026." },
      { slug: "alex-norris", name: "Alex Norris", role: "Lord Chancellor and Justice Secretary", seat: "MP for Nottingham North and Kimberley" },
      { slug: "pat-mcfadden", name: "Pat McFadden", role: "Work and Pensions Secretary", seat: "MP for Wolverhampton South East" },
      { slug: "jonathan-reynolds", name: "Jonathan Reynolds", role: "Business, Innovation, Science and Trade Secretary", seat: "MP for Stalybridge and Hyde" },
      { slug: "angela-rayner", name: "Angela Rayner", role: "Housing and Communities Secretary", seat: "MP for Ashton-under-Lyne", background: "Deputy Leader of the Labour Party 2020–2025 and Deputy Prime Minister 2024–2025; returned to the Cabinet under Burnham in July 2026." },
      { slug: "heidi-alexander", name: "Heidi Alexander", role: "Transport Secretary", seat: "MP for Swindon South" },
      { slug: "miatta-fahnbulleh", name: "Miatta Fahnbulleh", role: "Energy and Net Zero Secretary", seat: "MP for Peckham" },
      { slug: "lisa-nandy", name: "Lisa Nandy", role: "Digital, Culture, Media and Sport Secretary", seat: "MP for Wigan" },
      { slug: "angela-eagle", name: "Angela Eagle", role: "Environment, Food and Rural Affairs Secretary", seat: "MP for Wallasey" },
      { slug: "chris-bryant", name: "Chris Bryant", role: "Northern Ireland Secretary", seat: "MP for Rhondda and Ogmore" },
      { slug: "douglas-alexander", name: "Douglas Alexander", role: "Scotland Secretary", seat: "MP for Lothian East" },
      { slug: "stephen-kinnock", name: "Stephen Kinnock", role: "Wales Secretary", seat: "MP for Aberafan Maesteg" },
    ],
    recentNews: [
      {
        headline: "UK and EU agree food, carbon-trading and youth-mobility deals at the Brussels summit",
        date: "2026-11-20",
        source: {
          label: "ITV News, 'Range of options' for UK-EU relationship and rejoining 'unthinkable' without referendum, PM says",
          url: "https://www.itv.com/news/2026-11-23/reversing-brexit-unthinkable-without-referendum-pm-says",
          date: "2026-11-23",
        },
      },
      {
        headline: "Budget 2026 takes VAT off electricity bills to July 2027 and funds energy help with a temporary bank tax rise",
        date: "2026-10-28",
        source: {
          label: "HM Treasury, Budget 2026: breathing space for today, hope for the future",
          url: "https://www.gov.uk/government/news/budget-2026-breathing-space-for-today-hope-for-the-future",
          date: "2026-10-28",
        },
      },
      {
        headline: "Labour holds Holborn and St Pancras, Keir Starmer's former seat, with Green leader Zack Polanski second",
        date: "2026-10-08",
        source: {
          label: "UK Parliament, By-election for Holborn and St Pancras on 8 October 2026",
          url: "https://electionresults.parliament.uk/elections/4557",
          date: "2026-10-08",
        },
      },
      {
        headline: "Burnham's first conference speech as Prime Minister sets out a National Care Service and a publicly owned Great British Grid",
        date: "2026-09-29",
        source: {
          label: "politics.co.uk, Andy Burnham's Labour conference speech in full",
          url: "https://www.politics.co.uk/2026/09/britain-has-been-on-the-wrong-path-andy-burnhams-labour-conference-speech-in-full/",
          date: "2026-09-29",
        },
      },
      {
        headline: "Burnham becomes Prime Minister, pledging to end a decade of instability",
        date: "2026-07-20",
        source: {
          label: "CNN",
          url: "https://www.cnn.com/2026/07/20/world/live-news/andy-burnham-uk-prime-minister-intl",
          date: "2026-07-20",
        },
      },
      {
        headline: "Starmer announces his resignation after losing the confidence of Labour MPs",
        date: "2026-06-22",
        source: {
          label: "Wikipedia, 2026 Labour Party leadership election",
          url: "https://en.wikipedia.org/wiki/2026_Labour_Party_leadership_election",
          date: "2026-06-22",
        },
      },
    ],
    sources: [
      {
        label: "ONS, Long-term international migration, provisional: year ending June 2026",
        url: "https://www.ons.gov.uk/peoplepopulationandcommunity/populationandmigration/internationalmigration/bulletins/longterminternationalmigrationprovisional/yearendingjune2026",
        date: "2026-11-26",
      },
      {
        label: "Wikipedia, Burnham ministry",
        url: "https://en.wikipedia.org/wiki/Burnham_ministry",
      },
      {
        label: "Wikipedia, 2026 in United Kingdom politics and government",
        url: "https://en.wikipedia.org/wiki/2026_in_United_Kingdom_politics_and_government",
      },
    ],
  },

  /* ── Reform UK ───────────────────────────────────────────────────────── */
  {
    slug: "reform",
    name: "Reform UK",
    shortName: "Reform",
    colour: "#1eb8d0",
    spectrum: 6,
    spectrumNote:
      "Right. Restrictionist on immigration, opposed to net zero targets, and campaigning against both established parties.",
    spectrumGloss: "Restrictionist on immigration, against net zero targets.",
    founded: "2018 (as the Brexit Party; renamed 2021)",
    membership: "270,000+ (the party's own figure, December 2026)",
    membershipSource: {
      label: "Reform UK, Policies",
      url: "https://www.reformparty.uk/policies",
      date: "2026-12-06",
    },
    mps: MPS["Reform UK"],
    mpsNote: "The party won 5 at the 2024 general election, and has since gained from a by-election and from Conservative defections.",
    summary:
      "Led by Nigel Farage, Reform UK topped national polls from early 2025 through much of 2026 and absorbed a run of senior Conservative defectors. Nadhim Zahawi, Robert Jenrick and Suella Braverman all crossed in January 2026. By December 2026 it had slipped to third in the averages, behind Labour and, narrowly, the Conservatives.",
    ideology: ["Right", "Immigration restriction", "Economic liberalism", "Opposed to net zero"],
    policies: [
      {
        area: "immigration",
        summary: "Navy to stop the boats; deport all illegal migrants; abolish ILR",
        source: {
          label: "Reform UK, Policies",
          url: "https://www.reformparty.uk/policies",
          date: "2026-12-06",
        },
        position:
          "Under \"Operation Fortress\" the Royal Navy would intercept migrant boats in the Channel within the first 100 days and return those on board to France or Belgium. A five-year programme would detain and deport all illegal migrants through a UK Deportation Command. Indefinite Leave to Remain would be abolished and existing grants rescinded, replaced by a five-year renewable visa, with the stated aim of net negative immigration.",
        caveat:
          "Rupert Lowe left the party in part over his claim that Reform was \"watering down\" deportation policy, placing Reform to the left of Restore Britain on its own signature issue.",
      },
      {
        area: "economy",
        summary: "£15,000 personal allowance; reverse the employer NI rise",
        source: {
          label: "Reform UK, Policies",
          url: "https://www.reformparty.uk/policies",
          date: "2026-12-06",
        },
        position:
          "A Budget within 100 days raising the personal allowance to £15,000, which the party says would take 2.9 million people out of income tax, with a long-term aim of £20,000. Employer National Insurance would return from 15% to 13.8%, funded by a new Migrant Labour Levy, and employees earning under £75,000 would pay no tax on overtime above a 40-hour week. Reform says welfare reform, foreign aid cuts and a smaller civil service would pay for this.",
        caveat:
          "Reform says its wider spending plans will be set out closer to a general election.",
      },
      {
        area: "health",
        summary: "Free at the point of use; scrap hospital parking charges",
        source: {
          label: "Reform UK, 'The NHS is safe in our hands'",
          url: "https://www.reformparty.uk/news/reform-policy-free-nhs-parking",
          date: "2026-11-27",
        },
        position:
          "The NHS would remain free at the point of use and funded by general taxation, with money redirected from \"back office bloat\" to frontline services and \"real-terms increases\" in funding promised. Hospital parking charges for patients, visitors and staff in England would be abolished, paid for by recovering more NHS costs from overseas visitors.",
      },
      {
        area: "crime",
        summary: "Life for child rapists; no early release for serious crimes",
        source: {
          label: "Reform UK, Policies",
          url: "https://www.reformparty.uk/policies",
          date: "2026-12-06",
        },
        position:
          "More visible policing and wider stop and search, much tougher sentences for serious and repeat offenders including mandatory life sentences for child rapists, and no early release for murder, serious violence or rape. Prison capacity would be built rapidly and foreign offenders deported, including to countries such as El Salvador and Kosovo.",
      },
      {
        area: "energy",
        summary: "Scrap net zero; cut £250 from bills by removing policy costs",
        source: {
          label: "Reform UK, Policies",
          url: "https://www.reformparty.uk/policies",
          date: "2026-12-06",
        },
        position:
          "Scrapping net zero policies and removing all government-imposed policy costs from energy bills within 100 days, with renewable subsidies shifted to the Treasury, which the party says would save households £250 a year. Richard Tice has said this would also mean scrapping carbon taxes on generators and permanently removing VAT from household energy bills.",
      },
      {
        area: "europe",
        summary: "Leave the ECHR immediately",
        source: {
          label: "Policies, Reform UK",
          url: "https://www.reformparty.uk/policies",
        },
        position:
          "A Reform government would leave the European Convention on Human Rights immediately, which the party presents as the mechanism that would let it deport people without legal challenge. Farage has framed withdrawal as the natural sequel to Brexit.",
        caveat:
          "Legal scholars dispute the premise: the Convention does not dictate a state's immigration policy, and states set their own. The UK would also become the only European country outside it besides Russia and Belarus.",
      },
      {
        area: "defence",
        summary: "3.5% of GDP on defence by 2035; rebuild the armed forces",
        source: {
          label: "Reform UK, Policies",
          url: "https://www.reformparty.uk/policies",
          date: "2026-12-06",
        },
        position:
          "Reform says it would rebuild Britain's armed forces, invest in capability and readiness and \"end woke\" in the military, and commits to spending 3.5% of GDP on defence by 2035. It would legislate within 100 days to end prosecutions of veterans for historical conduct on sanctioned operations.",
      },
      {
        area: "culture",
        summary: "Abolish the BBC licence fee; scrap DEI rules",
        source: {
          label: "Reform UK, Reform will scrap the BBC licence fee altogether",
          url: "https://reformparty.uk/news/reform-netflix-tax-bbc-licence-fee",
          date: "2026-11-30",
        },
        position:
          "Abolition of the BBC licence fee outright, which Farage says is \"the only way the biased BBC will improve\", and scrapping Diversity, Equality and Inclusion requirements across the public sector.",
      },
      {
        area: "housing",
        summary: "50,000 affordable homes a year for British workers",
        source: {
          label: "Reform UK, Policies",
          url: "https://www.reformparty.uk/policies",
          date: "2026-12-06",
        },
        position:
          "A plan to build 50,000 new affordable homes a year for British workers, which the party says would need no new taxes and no government borrowing, alongside a \"Planning Teal Paper\" to make building on brownfield land easier. There would be no recourse to benefits for foreign nationals.",
      },
      {
        area: "education",
        summary: "Fund apprenticeships by cutting back the university sector",
        source: {
          label: "Reform UK, Suella Braverman announces Reform's apprenticeship package",
          url: "https://www.reformparty.uk/news/suella-braverman-announces-reform-s-apprenticeship-package-to-end-the-great-university-scam",
          date: "2026-08-20",
        },
        position:
          "Reform says it would \"cut back the bloated university sector to fund apprenticeships\". Small and medium-sized firms hiring a young apprentice would receive a payment worth 30% of the apprentice's wages, and apprentices who stay with the firm for two years after qualifying would get a £2,000 tax-free retention bonus.",
        caveat:
          "The party gives differing figures for what employers would save: \"more than £8,000\" when it launched the policy and \"over £4,000 a year\" on its policy page.",
      },
    ],
    policySources: [
      {
        label: "Reform UK, Policies",
        url: "https://www.reformparty.uk/policies",
      },
    ],
    credibility: [
      "Led national voting-intention polling from early 2025 into 2026.",
      "Attracted three former Conservative cabinet-rank figures in a single month in January 2026.",
      "Held Clacton on 63.3% at the August 2026 by-election, though with no major party standing against it.",
    ],
    concerns: [
      "Farage resigned his seat on 8 July 2026 amid parliamentary scrutiny of his personal finances and allegations of undeclared gifts and support, including a reported £5m donation from Christopher Harborne revealed in April 2026 for personal protection.",
      "The Metropolitan Police opened a criminal investigation in September 2026 into allegations that the party broke donation rules, after an undercover Channel 4 News report. Reform UK denies any wrongdoing.",
      "The Clacton by-election he called on himself was uncontested by every major party, so the 63.3% result is not a competitive test.",
      "Turnout in that by-election fell 14.7 points, and the novelty candidate Count Binface took 26.9%: read by commentators as a protest at the exercise.",
      "The party has lost figures in both directions: Rupert Lowe was suspended in March 2025 over allegations of threatening behaviour and bullying, which he denied, and went on to found a rival party to its right.",
    ],
    leader: {
      slug: "nigel-farage",
      name: "Nigel Farage",
      role: "Leader",
      seat: "MP for Clacton",
      background:
        "Leader of UKIP for most of 2006–2016, an MEP for 20 years, and the leading public figure of the Leave campaign. Elected to the Commons at the eighth attempt in 2024, re-elected at the by-election he triggered himself in August 2026.",
      credibility:
        "Has built three separate political vehicles into national forces and led his party to the top of the polls for over a year.",
      concerns:
        "Resigned and re-contested his seat amid scrutiny of undeclared gifts and a £5m donation for personal protection.",
      sources: [
        {
          label: "Al Jazeera, Why has UK Reform's Nigel Farage resigned as MP?",
          url: "https://www.aljazeera.com/news/2026/7/8/why-has-uk-reforms-nigel-farage-resigned-as-mp-what-happens-next",
          date: "2026-07-08",
        },
      ],
    },
    deputy: {
      slug: "richard-tice",
      name: "Richard Tice",
      role: "Deputy Leader",
      seat: "MP for Boston and Skegness",
      background:
        "Chaired the Brexit Party, then led Reform UK from March 2021 before handing the leadership back to Farage in June 2024. Also leads on business, trade and energy, and would be Deputy Prime Minister were Reform to form a government.",
    },
    frontbench: [
      { slug: "robert-jenrick", name: "Robert Jenrick", role: "Treasury spokesman (the party styles him Shadow Chancellor)", seat: "MP for Newark", background: "Conservative Immigration Minister and 2024 leadership runner-up; lost the Conservative whip on 15 January 2026 and joined Reform the same day." },
      { slug: "suella-braverman", name: "Suella Braverman", role: "Education and Equalities spokeswoman", seat: "MP for Fareham and Waterlooville", background: "Conservative Home Secretary 2022–2023 and Attorney General; defected to Reform UK on 26 January 2026." },
      { slug: "lee-anderson", name: "Lee Anderson", role: "Party Chairman and Chief Whip", seat: "MP for Ashfield", background: "Former Conservative deputy chairman; Reform's first MP after defecting in 2024." },
      { slug: "zia-yusuf", name: "Zia Yusuf", role: "Home Affairs spokesman (the party styles him Shadow Home Secretary)", background: "Businessman and former party chairman; head of policy until February 2026. Not an MP." },
      { slug: "angus-macintyre", name: "Angus MacIntyre", role: "Shadow Armed Forces Minister", background: "Appointed in November 2026 after 40 years in the Army and the RAF Regiment, leaving as an RAF Wing Commander. Not an MP." },
    ],
    recentNews: [
      {
        headline: "Hull and East Yorkshire mayor Luke Campbell leaves Reform UK to sit as an independent",
        date: "2026-12-04",
        source: {
          label: "ITV News Calendar, Luke Campbell quits Reform UK",
          url: "https://www.itv.com/news/calendar/2026-12-05/luke-campbell-quits-reform-uk",
          date: "2026-12-05",
        },
      },
      {
        headline: "Former RAF Wing Commander Angus MacIntyre becomes Reform's first Shadow Armed Forces Minister",
        date: "2026-11-05",
        source: {
          label: "Reform UK, Angus MacIntyre: Reform will end veteran prosecutions",
          url: "https://www.reformparty.uk/news/reform-angus-macintyre-end-veteran-prosecutions",
          date: "2026-11-05",
        },
      },
      {
        headline: "The Met opens a criminal investigation into allegations that Reform UK broke donation rules; the party denies any wrongdoing",
        date: "2026-09-09",
        source: {
          label: "Channel 4 News, Met Police launch criminal investigation into Reform UK donations",
          url: "https://www.channel4.com/news/met-police-launch-criminal-investigation-into-reform-uk-donations-after-channel-4-news-report",
          date: "2026-09-09",
        },
      },
      {
        headline: "Reform reported to police after a Channel 4 News undercover report on donations; the party denies wrongdoing",
        date: "2026-09-03",
        source: {
          label: "ITV News, Reform launching its conference with pledges for first 100 days in government",
          url: "https://www.itv.com/news/2026-09-03/reform-launching-its-conference-with-pledges-for-first-100-days-in-government",
          date: "2026-09-03",
        },
      },
      {
        headline: "Reform opens its conference with pledges for a first 100 days in government, including £250 off energy bills",
        date: "2026-09-03",
        source: {
          label: "ITV News, Reform launching its conference with pledges for first 100 days in government",
          url: "https://www.itv.com/news/2026-09-03/reform-launching-its-conference-with-pledges-for-first-100-days-in-government",
          date: "2026-09-03",
        },
      },
      {
        headline: "Farage holds Clacton with 63.3% after every major party stands aside",
        date: "2026-08-13",
        source: {
          label: "Wikipedia, 2026 Clacton by-election",
          url: "https://en.wikipedia.org/wiki/2026_Clacton_by-election",
          date: "2026-08-13",
        },
      },
      {
        headline: "Farage reveals £5m donation from Christopher Harborne for personal protection",
        date: "2026-04-29",
        source: {
          label: "Wikipedia, 2026 in United Kingdom politics and government",
          url: "https://en.wikipedia.org/wiki/2026_in_United_Kingdom_politics_and_government",
          date: "2026-04-29",
        },
      },
    ],
    sources: [
      {
        label: "Eastern Eye, Nigel Farage reshuffles Reform's shadow cabinet",
        url: "https://www.easterneye.biz/nigel-farage-shadow-cabinet-reform-reshuffle/",
        date: "2026-02-19",
      },
      {
        label: "Wikipedia, Frontbench team of Nigel Farage",
        url: "https://en.wikipedia.org/wiki/Frontbench_team_of_Nigel_Farage",
      },
    ],
  },

  /* ── Conservative ────────────────────────────────────────────────────── */
  {
    slug: "conservative",
    name: "The Conservative and Unionist Party",
    shortName: "Conservative",
    colour: "#0087dc",
    spectrum: 3,
    spectrumNote:
      "Centre-right. Squeezed between a Labour government and a Reform UK party occupying much of its former ground, which is why we place it nearer the centre than Reform rather than alongside it.",
    spectrumGloss: "Squeezed between a Labour government and Reform.",
    founded: "1834",
    mps: MPS.Conservative,
    mpsNote: "The party won 121 at the 2024 general election, reduced since by defections.",
    summary:
      "The Official Opposition, led by Kemi Badenoch since November 2024. The party suffered its worst general election defeat in 2024 and has since lost senior figures to Reform UK, running third in most 2026 averages until the autumn; by December it was second, level with Reform UK to within half a point and nearly eight points behind Labour.",
    ideology: ["Conservatism", "Economic liberalism", "Unionism"],
    policies: [
      {
        area: "immigration",
        summary: "Ban asylum claims from illegal entrants; remove 150,000 a year",
        source: {
          label: "Our Borders Plan, Conservatives",
          url: "https://www.conservatives.com/our-borders-plan",
        },
        position:
          "The Borders Plan would impose a total ban on asylum claims from anyone entering illegally and create a Removals Force tasked with removing 150,000 people a year. Indefinite Leave to Remain would require ten years rather than five, and would be refused to anyone who had claimed benefits, used social housing, or was not a net fiscal contributor.",
      },
      {
        area: "europe",
        summary: "Leave the ECHR; repeal the Human Rights Act",
        source: {
          label: "Our Borders Plan, Conservatives",
          url: "https://www.conservatives.com/our-borders-plan",
        },
        position:
          "Leaving the European Convention on Human Rights and the anti-trafficking convention ECAT, and repealing the Human Rights Act. Badenoch has made this a condition of candidate selection: only those backing withdrawal from the ECHR and the scrapping of net zero are approved to stand. She opposes the November 2026 UK-EU agreements, saying they would make Britain \"a rule-taker from the EU\".",
      },
      {
        area: "energy",
        summary: "Repeal the Climate Change Act; net zero by 2050 unreachable",
        source: {
          label: "Net zero by 2050 'impossible', says Badenoch, BBC News",
          url: "https://www.bbc.co.uk/news/articles/cly3pnjyzp4o",
        },
        position:
          "Repealing the Climate Change Act. Badenoch argues net zero by 2050 cannot be reached \"without a serious drop in our living standards or by bankrupting us\".",
      },
      {
        area: "economy",
        summary: "£71bn savings plan; no inheritance tax on the family home",
        source: {
          label: "Conservatives, Policies announced at CPC26",
          url: "https://www.conservatives.com/news/policies-announced-at-cpc26",
          date: "2026-10-08",
        },
        position:
          "A £71bn savings plan, mainly from welfare and a smaller state, with half allocated to cutting the deficit. The party would abolish inheritance tax on the family home and raise the individual threshold to £500,000, remove stamp duty on the family home, and halve employer National Insurance for workers aged 21 to 24. Its welfare plan, published on 10 November 2026, says it would save £36bn from the welfare bill.",
        caveat:
          "These are the party's own savings figures; we have not found an independent costing.",
      },
      {
        area: "health",
        summary: "92,000 more nurses and 28,000 more doctors",
        source: {
          label: "Conservative manifesto summary, Local Government Association",
          url: "https://www.local.gov.uk/about/campaigns/general-election-hub/conservative-party-manifesto",
        },
        position:
          "92,000 more nurses and 28,000 more doctors in the NHS than in 2023 by the end of the Parliament.",
        caveat:
          "From the 2024 general election manifesto, which remains the party's most recent full platform; Badenoch has not published a replacement, and has since abandoned the net zero target that manifesto contained.",
      },
      {
        area: "crime",
        summary: "10,000 more police; 50,000 new prison places",
        source: {
          label: "Conservatives, Conservatives back police officers",
          url: "https://www.conservatives.com/news/conservatives-back-police-officers",
          date: "2026-10-22",
        },
        position:
          "10,000 extra police officers and 50,000 new prison places, funded by cuts to the aid budget and a smaller culture department budget. The party says the extra capacity would let it end early release schemes and introduce tougher minimum sentences for the worst crimes.",
      },
      {
        area: "defence",
        summary: "3% of GDP by 2030; 'Britannia Shield' missile defence",
        source: {
          label: "Conservatives, Conservatives announce 'Britannia Shield'",
          url: "https://www.conservatives.com/news/britannia-shield",
          date: "2026-10-06",
        },
        position:
          "Defence spending to rise by over £10bn a year to reach 3% of GDP by 2030, funded by welfare reform and reprioritising existing spending. The party would invest up to £10bn over ten years in \"Britannia Shield\", an integrated missile and drone defence system, alongside a proposed £50bn Sovereign Defence Fund.",
      },
      {
        area: "education",
        summary: "Keep politics out of classrooms; no student loans for foreign nationals",
        source: {
          label: "Conservatives, Protecting parents",
          url: "https://www.conservatives.com/news/protecting-parents",
          date: "2026-10-06",
        },
        position:
          "A seven-point \"pledge to parents\" to enforce political impartiality rules in schools. The party would end access to UK student loans for foreign nationals (honouring the rights of EU citizens with settled status), which it says would save £900m a year, and Badenoch has pledged to \"end the interest rate rip-off\" on student loans.",
        caveat:
          "The party's position on VAT on private school fees was not restated in its 2026 conference material.",
      },
      {
        area: "housing",
        summary: "Remove stamp duty; repeal net zero building rules",
        source: {
          label: "Conservatives, Policies announced at CPC26",
          url: "https://www.conservatives.com/news/policies-announced-at-cpc26",
          date: "2026-10-08",
        },
        position:
          "Removing stamp duty on the family home and repealing net zero building rules, which the party says add up to £50,000 to the price of a new home. It would replace Section 106 agreements and the Community Infrastructure Levy with a single Infrastructure Levy, and withdraw from the Aarhus Convention to speed up development.",
        caveat:
          "No housebuilding target published.",
      },
      {
        area: "culture",
        summary: "Opposes extending the licence fee to streaming users",
        source: {
          label: "ITV News (PA), Extending BBC licence fee to streamers is not comparable to poll tax, Reynolds",
          url: "https://www.itv.com/news/2026-12-06/extending-bbc-licence-fee-to-streamers-is-not-comparable-to-poll-tax-reynolds",
          date: "2026-12-06",
        },
        position:
          "Badenoch opposes the reported plan to extend the BBC licence fee to subscribers of streaming services, saying \"Forcing people who don't watch the BBC to fund it in this way is both wrong and unfair\", and has called for a rethink of what the BBC \"actually needs to do as a public service broadcaster in 2026, not 1976\".",
        caveat:
          "The party has not published an alternative funding model for the BBC.",
      },
    ],
    policySources: [
      {
        label: "Conservatives, Our Borders Plan",
        url: "https://www.conservatives.com/our-borders-plan",
      },
      {
        label: "Conservatives, Policies announced at CPC26",
        url: "https://www.conservatives.com/news/policies-announced-at-cpc26",
        date: "2026-10-08",
      },
      {
        label: "Conservative Home, Kemi Badenoch: why only the Conservatives can fix Britain's problems",
        url: "https://conservativehome.com/2026/01/28/kemi-badenoch-why-only-the-conservatives-can-fix-britains-problems/",
        date: "2026-01-28",
      },
      {
        label: "BBC News, Net zero by 2050 'impossible' for UK, says Badenoch",
        url: "https://www.bbc.co.uk/news/articles/cly3pnjyzp4o",
      },
      {
        label: "Local Government Association, Conservative Party manifesto summary",
        url: "https://www.local.gov.uk/about/campaigns/general-election-hub/conservative-party-manifesto",
      },
      {
        label: "House of Commons Library, VAT on private school fees",
        url: "https://commonslibrary.parliament.uk/research-briefings/cbp-10125/",
      },
    ],
    credibility: [
      "In government for 14 years to 2024, the longest continuous spell of any party this century.",
      "Still the Official Opposition with the second-largest parliamentary party.",
      "Badenoch's personal favourability stood at 31% in August 2026, and no poll since the 2025 Budget has put her below 20%.",
    ],
    concerns: [
      "A sustained haemorrhage of senior figures to Reform UK: Nadhim Zahawi on 12 January 2026, Robert Jenrick on 15 January after losing the whip for what the party called plotting to defect, and Suella Braverman on 26 January.",
      "Ruth Davidson and Andy Street launched a rival centrist grouping, Prosper UK, on 26 January 2026: pressure from the other flank.",
      "Nearly eight points behind Labour in the PollCheck seven-poll average at 12 December 2026, and 0.2 points ahead of Reform UK.",
      "Finished behind Restore Britain (a party months old) in the Makerfield by-election in June 2026.",
    ],
    leader: {
      slug: "kemi-badenoch",
      name: "Kemi Badenoch",
      role: "Leader of the Opposition",
      seat: "MP for North West Essex",
      background:
        "Elected leader on 2 November 2024, the first Black leader of a major UK party. Previously Business and Trade Secretary and Women and Equalities Minister.",
      credibility:
        "Won a contested leadership election outright, and the party was back in second place in the polling average by December 2026 after a year of defections.",
      concerns:
        "Has lost three cabinet-rank colleagues to Reform UK in a single month and faces open commentary about whether the party can recover under any leader.",
      sources: [
        {
          label: "New Statesman, Kemi Badenoch is the Conservative Party's only hope",
          url: "https://www.newstatesman.com/politics/uk-politics/2026/08/kemi-badenoch-is-the-conservative-partys-only-hope",
          date: "2026-08-01",
        },
      ],
    },
    deputy: {
      slug: "alex-burghart",
      name: "Alex Burghart",
      role: "Deputy Leader",
      seat: "MP for Brentwood and Ongar",
      background:
        "Appointed deputy leader of the party and the Opposition on 1 September 2026, keeping his briefs as Shadow Chancellor of the Duchy of Lancaster and Shadow Northern Ireland Secretary.",
    },
    frontbench: [
      { slug: "andrew-griffith", name: "Andrew Griffith", role: "Shadow Chancellor of the Exchequer", seat: "MP for Arundel and South Downs", background: "Replaced Sir Mel Stride in the August 2026 reshuffle." },
      { slug: "tom-tugendhat", name: "Tom Tugendhat", role: "Shadow Foreign Secretary", seat: "MP for Tonbridge", background: "Security Minister 2022–2024; replaced Priti Patel in August 2026." },
      { slug: "chris-philp", name: "Chris Philp", role: "Shadow Home Secretary", seat: "MP for Croydon South" },
      { slug: "james-cartlidge", name: "James Cartlidge", role: "Shadow Defence Secretary", seat: "MP for South Suffolk" },
      { slug: "nick-timothy", name: "Nick Timothy", role: "Shadow Lord Chancellor and Justice Secretary", seat: "MP for West Suffolk", background: "Joint chief of staff to Theresa May; appointed to the justice brief in January 2026 replacing Robert Jenrick." },
      { slug: "damian-hinds", name: "Damian Hinds", role: "Shadow Health and Social Care Secretary", seat: "MP for East Hampshire", background: "Education Secretary 2018–2019." },
      { slug: "laura-trott", name: "Laura Trott", role: "Shadow Education Secretary", seat: "MP for Sevenoaks" },
      { slug: "katie-lam", name: "Katie Lam", role: "Shadow Housing, Communities and Local Government Secretary", seat: "MP for Weald of Kent", background: "Replaced James Cleverly, who resigned in August 2026 to seek the London mayoralty." },
    ],
    recentNews: [
      {
        headline: "Conservatives publish a welfare plan they say would save £36bn",
        date: "2026-11-10",
        source: {
          label: "Conservatives, Conservatives unveil plan to save £36 billion on the welfare bill",
          url: "https://www.conservatives.com/news/conservatives-unveil-plan-to-save-ps36-billion-on-the-welfare-bill",
          date: "2026-11-10",
        },
      },
      {
        headline: "At conference, Badenoch pledges to abolish inheritance tax on the family home and build 50,000 prison places",
        date: "2026-10-07",
        source: {
          label: "Conservatives, Policies announced at CPC26",
          url: "https://www.conservatives.com/news/policies-announced-at-cpc26",
          date: "2026-10-08",
        },
      },
      {
        headline: "Alex Burghart appointed deputy leader of the Conservative Party",
        date: "2026-09-01",
        source: {
          label: "Conservatives, Conservatives announce new shadow cabinet",
          url: "https://www.conservatives.com/news/conservatives-announce-new-shadow-cabinet",
          date: "2026-09-07",
        },
      },
      {
        headline: "Badenoch reshuffles her top team: Andrew Griffith replaces Mel Stride as shadow chancellor and Tom Tugendhat replaces Priti Patel",
        date: "2026-08-31",
        source: {
          label: "PA via Irish News, Kemi Badenoch sacks senior Tories in major shake-up of her front bench team",
          url: "https://www.irishnews.com/news/uk/kemi-badenoch-sacks-senior-tories-in-major-shake-up-of-her-front-bench-team-KX5YILCNCJJSBMU54EFCVQQERI/",
          date: "2026-08-31",
        },
      },
      {
        headline: "Suella Braverman defects to Reform UK",
        date: "2026-01-26",
        source: {
          label: "Wikipedia, 2026 in United Kingdom politics and government",
          url: "https://en.wikipedia.org/wiki/2026_in_United_Kingdom_politics_and_government",
          date: "2026-01-26",
        },
      },
      {
        headline: "Robert Jenrick loses the Conservative whip and joins Reform UK the same day",
        date: "2026-01-15",
        source: {
          label: "Wikipedia, 2026 in United Kingdom politics and government",
          url: "https://en.wikipedia.org/wiki/2026_in_United_Kingdom_politics_and_government",
          date: "2026-01-15",
        },
      },
    ],
    sources: [
      {
        label: "Conservatives, Conservatives announce new shadow cabinet",
        url: "https://www.conservatives.com/news/conservatives-announce-new-shadow-cabinet",
        date: "2026-09-07",
      },
      {
        label: "Wikipedia, Badenoch shadow cabinet",
        url: "https://en.wikipedia.org/wiki/Badenoch_shadow_cabinet",
      },
    ],
  },

  /* ── Green ───────────────────────────────────────────────────────────── */
  {
    slug: "green",
    name: "The Green Party of England and Wales",
    shortName: "Green",
    colour: "#02a95b",
    spectrum: -8,
    spectrumNote:
      "Left. Moved further left under Zack Polanski, on public ownership, wealth taxes and climate spending.",
    spectrumGloss: "Public ownership, wealth taxes and heavy climate spending.",
    founded: "1990 (in its present form; predecessors from 1973)",
    mps: MPS["Green Party"],
    mpsNote: "Four were elected in 2024, and Gorton and Denton was gained at a by-election in February 2026.",
    membership: "220,000 (October 2026, the leader's own figure)",
    membershipSource: {
      label: "PA via Irish News, Polanski vows to carry on as Greens leader after by-election defeat to Labour",
      url: "https://www.irishnews.com/news/uk/polanski-vows-to-carry-on-as-greens-leader-after-by-election-defeat-to-labour-JDSUB42W2JOTDMKFQXMHGWOT64/",
      date: "2026-10-09",
    },
    summary:
      "Zack Polanski won the leadership in September 2025 on an eco-populist platform, and by his own figure membership has grown from about 60,000 then to 220,000 in October 2026; internal figures leaked to Sky News that month put it at 213,000, down from 231,000 in the spring. In February 2026 the Greens took Gorton and Denton, their first Westminster by-election win ever, in a seat where the party took 13.2% in 2024. In October Polanski stood himself in Holborn and St Pancras and came second to Labour on 32.8%.",
    ideology: ["Green politics", "Left", "Public ownership"],
    policies: [
      {
        area: "economy",
        summary: "Wealth tax on assets over £10m; £15 minimum wage",
        source: {
          label: "What are the Green Party's economic plans?, Economics Observatory",
          url: "https://www.economicsobservatory.com/what-are-the-green-partys-economic-plans",
        },
        position:
          "A wealth tax of 1% a year on individual assets above £10m and 2% above £1bn, which the party says would raise £15bn a year. Alongside it, a £15 minimum wage and a four-day working week.",
        caveat:
          "Economists dispute wealth-tax yields of this size, pointing to valuation difficulty and behavioural response; the party treats the figure as its own costing.",
      },
      {
        area: "energy",
        summary: "No new oil and gas; £90bn a year green investment",
        source: {
          label: "Green Party, Zack Polanski's speech to conference in full",
          url: "https://greenparty.org.uk/2026/10/02/zack-polanskis-speech-to-conference-in-full/",
          date: "2026-10-02",
        },
        position:
          "No new fossil fuel extraction, alongside what the party calls \"a clean energy revolution\", with every home upgraded to the highest energy efficiency and a large expansion of community energy; it opposes the government's approval of the Jackdaw gas field. Capital spending would rise by £90bn a year by 2030, more than £70bn of it on the green transition, and water, rail and energy companies would be taken into public ownership.",
      },
      {
        area: "housing",
        summary: "Three-year brake on private rents; council homes at scale",
        source: {
          label: "Green Party, Zack Polanski's speech to conference in full",
          url: "https://greenparty.org.uk/2026/10/02/zack-polanskis-speech-to-conference-in-full/",
          date: "2026-10-02",
        },
        position:
          "A three-year \"emergency brake\" on private rents, under which no rent could rise by more than CPI inflation, wage growth or 2%, whichever is lowest, followed by a national Fair Rents Guarantee. The party also wants \"a serious plan to build council homes at scale\", paid for from its £90bn capital programme: its answer to supply is public building rather than planning liberalisation.",
      },
      {
        area: "immigration",
        summary: "Expand safe routes; end hotel accommodation; oppose deterrence",
        position:
          "Opposes deterrence-based policy outright, favouring expanded safe and legal routes and an end to hotel-based asylum accommodation.",
      },
      {
        area: "crime",
        summary: "Presumption against short sentences; divert rather than jail",
        position:
          "A presumption against custodial sentences under two years, with investment redirected to courts, diversion schemes and violence-reduction units rather than prison places. The party would restore youth services and community policing, repeal the Police, Crime, Sentencing and Courts Act and the Public Order Act, abolish the Prevent programme, and decriminalise sex work.",
      },
      {
        area: "defence",
        summary: "Cancel Trident and begin disarming, while staying in NATO",
        source: {
          label: "The Green Party's defence plan, British Brief",
          url: "https://www.britbrief.co.uk/politics/defence/greens-defence-plan-scrap-trident-cut-forces-terror-sympathy.html",
        },
        position:
          "Immediately begin dismantling Britain's nuclear weapons, cancelling Trident and banning nuclear-armed ships from UK waters, while continuing to recognise NATO's role in European security.",
        caveat:
          "The combination of remaining in NATO while unilaterally disarming is the most contested element of the platform, since the alliance's strategic concept is explicitly nuclear.",
      },
      {
        area: "europe",
        summary: "Rejoin the European Union",
        source: {
          label: "Polanski outlines Green economic policy, AOL / PA",
          url: "https://www.aol.com/news/wealth-tax-rejoining-eu-zack-135154434.html",
        },
        position: "Rejoining the European Union is party policy.",
      },
      {
        area: "health",
        summary: "More health spending; opposes private provision in the NHS",
        source: {
          label: "What are the Green Party's economic plans?, Economics Observatory",
          url: "https://www.economicsobservatory.com/what-are-the-green-partys-economic-plans",
        },
        position:
          "Increased health spending forms part of the capital programme, with the party opposing private provision within the NHS.",
        caveat: "Less detailed than its economic and environmental platform.",
      },
      {
        area: "education",
        summary: "End tuition fees; abolish Ofsted; £8bn more for schools",
        source: {
          label: "Green Party 2024 manifesto, A fairer, greener education system",
          url: "https://greenparty.org.uk/about/our-manifesto/a-fairer-greener-education-system/",
          date: "2024-06-11",
        },
        position:
          "An £8bn increase in school funding, including £2bn for a teachers' pay rise, an end to high-stakes testing in primary and secondary schools, and the abolition of Ofsted. In higher education, tuition fees would end and maintenance grants be restored.",
        caveat:
          "Drawn from the party's 2024 general election manifesto, which remains on its website; we have not found a more recent education platform.",
      },
      {
        area: "culture",
        summary: "Scrap the licence fee; fund the BBC from general taxation",
        source: {
          label: "Green Party, Scrap BBC licence fee and fund this 'national treasure' from general taxation",
          url: "https://greenparty.org.uk/2026/12/03/scrap-bbc-license-fee-and-fund-this-national-treasure-from-general-taxation-instead/",
          date: "2026-12-03",
        },
        position:
          "Scrap the TV licence fee entirely and fund the BBC from general taxation, through \"direct government investment that does not allow for government interference\", with a formal governance role for citizens. The party would seek contributions from streaming companies rather than raise household charges.",
      },
    ],
    policySources: [
      {
        label: "Economics Observatory, What are the Green Party's economic plans?",
        url: "https://www.economicsobservatory.com/what-are-the-green-partys-economic-plans",
      },
      {
        label: "AOL / PA, From a wealth tax to rejoining the EU: Polanski outlines Green economic policy",
        url: "https://www.aol.com/news/wealth-tax-rejoining-eu-zack-135154434.html",
      },
      {
        label: "Left Foot Forward, Polanski reveals three economic principles the Green Party will follow",
        url: "https://leftfootforward.org/2026/03/zack-polanski-reveals-three-economic-principles-the-green-party-will-follow/",
        date: "2026-03-01",
      },
      {
        label: "British Brief, the Green Party's defence plan",
        url: "https://www.britbrief.co.uk/politics/defence/greens-defence-plan-scrap-trident-cut-forces-terror-sympathy.html",
      },
    ],
    credibility: [
      "First Westminster by-election victory in the party's history, on 41% with a majority above 4,000, pushing Labour into third.",
      "Membership passed 200,000 in March 2026, up from roughly 184,000 in December 2025.",
      "Polling 10.0% in the PollCheck seven-poll average at 12 December 2026, with five MPs and two peers.",
    ],
    concerns: [
      "Recent averages show the Greens slipping back from their spring peak alongside Reform UK.",
      "First-past-the-post converts a national share near 10% into very few seats; the party's polling and its parliamentary strength remain far apart.",
      "The leadership's sharp leftward turn has been contested within a party that has historically also drawn liberal and rural support.",
      "In October 2026 the party conference passed a motion declaring Zionism a form of racism, by 1,022 votes to 813. The former co-leader Adrian Ramsay said he was \"deeply upset\" and that it did not reflect his view; Polanski said antisemitism and criticism of the Israeli state \"must always be\" completely distinct.",
    ],
    leader: {
      slug: "zack-polanski",
      name: "Zack Polanski",
      role: "Leader",
      background:
        "Elected leader on 2 September 2025. A member of the London Assembly and previously deputy leader of the party, he campaigns as an \"eco-populist\" and has become one of the most prominent left-wing communicators in British politics.",
      credibility:
        "Membership and poll share have both risen sharply since he took over, and the party won its first ever Westminster by-election under his leadership. Standing himself in Holborn and St Pancras in October 2026, he finished second to Labour on 32.8%, up 22.4 points on the Greens' 2024 share.",
      sources: [
        {
          label: "Al Jazeera, Who is Zack Polanski, UK Greens leader and rising political star?",
          url: "https://www.aljazeera.com/news/2026/5/6/who-is-zack-polanski-uk-greens-leader-and-rising-political-star",
          date: "2026-05-06",
        },
      ],
    },
    deputy: {
      slug: "rachel-millward",
      name: "Rachel Millward",
      role: "Deputy Leader",
      background: "Co-deputy leader alongside Mothin Ali.",
    },
    frontbench: [
      { slug: "mothin-ali", name: "Mothin Ali", role: "Deputy Leader" },
      { slug: "sian-berry", name: "Siân Berry", role: "Chief Whip; Home, Justice and Transport spokesperson", seat: "MP for Brighton Pavilion", background: "Former party leader and London mayoral candidate." },
      { slug: "carla-denyer", name: "Carla Denyer", role: "Energy and Net Zero spokesperson", seat: "MP for Bristol Central", background: "Co-leader of the party until 2025." },
      { slug: "adrian-ramsay", name: "Adrian Ramsay", role: "Health and Environment spokesperson", seat: "MP for Waveney Valley", background: "Co-leader of the party until 2025." },
      { slug: "ellie-chowns", name: "Ellie Chowns", role: "Westminster leader; Treasury, Foreign Affairs and Defence spokesperson", seat: "MP for North Herefordshire" },
      { slug: "hannah-spencer", name: "Hannah Spencer", role: "Education, Housing and Business spokesperson", seat: "MP for Gorton and Denton", background: "Won the party's first ever Westminster by-election in February 2026." },
    ],
    recentNews: [
      {
        headline: "Greens call for the licence fee to be scrapped and the BBC funded from general taxation",
        date: "2026-12-03",
        source: {
          label: "Green Party, Scrap BBC licence fee and fund this 'national treasure' from general taxation",
          url: "https://greenparty.org.uk/2026/12/03/scrap-bbc-license-fee-and-fund-this-national-treasure-from-general-taxation-instead/",
          date: "2026-12-03",
        },
      },
      {
        headline: "Polanski finishes second as Labour holds Holborn and St Pancras",
        date: "2026-10-08",
        source: {
          label: "UK Parliament, By-election for Holborn and St Pancras on 8 October 2026",
          url: "https://electionresults.parliament.uk/elections/4557",
          date: "2026-10-08",
        },
      },
      {
        headline: "Conference passes a motion declaring Zionism a form of racism, by 1,022 votes to 813",
        date: "2026-10-04",
        source: {
          label: "New Statesman, The Green Party's Zionism reckoning",
          url: "https://www.newstatesman.com/politics/2026/10/greens-vote-to-declare-zionism-as-racism",
          date: "2026-10-04",
        },
      },
      {
        headline: "Polanski proposes a three-year brake on private rent rises at the party's conference",
        date: "2026-10-02",
        source: {
          label: "Green Party, Zack Polanski's speech to conference in full",
          url: "https://greenparty.org.uk/2026/10/02/zack-polanskis-speech-to-conference-in-full/",
          date: "2026-10-02",
        },
      },
      {
        headline: "Greens win Gorton and Denton. Their first ever Westminster by-election",
        date: "2026-02-26",
        source: {
          label: "Wikipedia, 2026 in United Kingdom politics and government",
          url: "https://en.wikipedia.org/wiki/2026_in_United_Kingdom_politics_and_government",
          date: "2026-02-26",
        },
      },
      {
        headline: "Green membership passes 200,000 following the by-election win",
        date: "2026-03-01",
        source: {
          label: "Wikipedia, 2026 in United Kingdom politics and government",
          url: "https://en.wikipedia.org/wiki/2026_in_United_Kingdom_politics_and_government",
          date: "2026-03-01",
        },
      },
    ],
    sources: [
      {
        label: "JNS, UK Greens lose 18,000 members (citing Sky News)",
        url: "https://www.jns.org/news/world/uk-greens-lose-18-000-members-amid-zionism-is-racism-row",
      },
      {
        label: "Wikipedia, Green Party of England and Wales",
        url: "https://en.wikipedia.org/wiki/Green_Party_of_England_and_Wales",
      },
    ],
  },

  /* ── Liberal Democrats ───────────────────────────────────────────────── */
  {
    slug: "liberal-democrats",
    name: "The Liberal Democrats",
    shortName: "Lib Dems",
    colour: "#faa61a",
    spectrum: -2,
    spectrumNote:
      "Centre to centre-left. Socially liberal and pro-European, with a campaigning focus on health and social care and, since 2025, on opposing Reform UK directly.",
    spectrumGloss: "Socially liberal, pro-European, campaigning on care.",
    founded: "1988",
    mps: MPS["Liberal Democrat"],
    mpsNote: "The party won 72 in 2024, its best ever result. Cameron Thomas (Tewkesbury) has sat as an independent since the party suspended him in June 2026 pending a police investigation.",
    summary:
      "Led by Sir Ed Davey, the Liberal Democrats won 72 seats in 2024, their strongest showing since the party was formed. Through 2026 they have made opposition to Nigel Farage the centre of their messaging, with Davey pledging to \"stop Trump's America becoming Farage's Britain\".",
    ideology: ["Liberalism", "Social liberalism", "Pro-Europeanism", "Federalism"],
    policies: [
      {
        area: "health",
        summary: "Free personal care for everyone who needs it",
        source: {
          label: "Ed Davey launches plan for free personal care, Liberal Democrats",
          url: "https://www.libdems.org.uk/press/release/ed-davey-launches-plan-for-free-personal-care-to-end-hospital-crisis-and-help-people-stay-in-their-own-homes",
        },
        position:
          "Free personal care for everyone who needs it, costed at £2.7bn a year by 2028–29 and funded by reversing tax cuts given to the large banks since 2016, so that nobody has to sell their home to pay for personal care. Alongside it a Carer's Minimum Wage set £2 above the minimum wage, a Royal College of Care Workers, and Carer's Allowance raised by £20 a week.",
        caveat:
          "Analysts have welcomed the seriousness of the reform while questioning whether the funding stream covers the long-run cost.",
      },
      {
        area: "economy",
        summary: "Raise the personal allowance to £15,000, funded by EU trade",
        source: {
          label: "Liberal Democrats, Davey conference speech: cut income tax to tackle the cost of living",
          url: "https://www.libdems.org.uk/press/release/davey-conference-speech-cut-income-tax-to-tackle-the-cost-of-living",
          date: "2026-09-22",
        },
        position:
          "Raise the tax-free personal allowance from £12,570 to £15,000 and the higher-rate threshold to £56,000, which the party says would take 2.5 million people out of income tax and 760,000 out of the higher rate. It says the cuts would be \"funded by growing the economy through membership of the EU single market and a customs union\", which it estimates would raise tax revenue by £27bn a year by the end of the next Parliament.",
        caveat:
          "The party's own release cites a House of Commons Library estimate that the cuts would cost £17bn in year five; the funding rests on the party's estimate of the revenue from closer trade with the EU.",
      },
      {
        area: "housing",
        summary: "Council-led building; empty homes back into use",
        position:
          "Expanding council-led housebuilding, bringing empty homes back into use, and requiring developers to deliver the affordable homes they have been permitted to build.",
      },
      {
        area: "crime",
        summary: "Restore community policing; scrap Police and Crime Commissioners",
        source: {
          label: "Stronger Communities, Safer Citizens, Liberal Democrats",
          url: "https://www.libdems.org.uk/fileadmin/groups/2_Federal_Party/Documents/PolicyPapers/17_-_Stronger_Communities__Safer_Citizens__Proposals_for_Crime_and_Policing_Policy_in_England_and_Wales_.pdf",
        },
        position:
          "Restoring community policing, and scrapping Police and Crime Commissioners in favour of local Police Boards made up of councillors and local representatives, with the savings put into frontline policing. Recent party papers also defend trial by jury against proposals to restrict it.",
      },
      {
        area: "europe",
        summary: "Join the EU single market and a new customs union",
        source: {
          label: "Liberal Democrats, conference motion F34: Trading with our allies, standing up to Trump",
          url: "https://www.libdems.org.uk/conference/motions/autumn-2026/f34-trading-with-our-allies-standing-up-to-trump",
          date: "2026-09-22",
        },
        position:
          "Calls on the government to drop its \"red lines on Europe\" and negotiate a Growth and Defence Partnership with the EU, including joining the single market and a new customs union. Domestically Davey has called for \"a new Magna Carta\" to constrain executive power.",
      },
      {
        area: "energy",
        summary: "Essential Energy Guarantee; halve energy bills within ten years",
        source: {
          label: "Liberal Democrats, Our Essential Energy Guarantee",
          url: "https://www.libdems.org.uk/news/article/our-essential-energy-guarantee",
          date: "2026-06-08",
        },
        position:
          "An Essential Energy Guarantee giving every household an amount of energy equal to 50% of typical consumption at a discounted rate, which the party says would save the average family £100 a year, as part of an aim to halve energy bills over ten years. On water, the 2026 conference voted to replace Ofwat with a Clean Water Authority and turn failing water companies into mutually owned public benefit corporations.",
      },
      {
        area: "immigration",
        summary: "Safe and legal routes, and faster decisions",
        position:
          "Emphasises safe and legal routes and faster decision-making, arguing deterrence-first policy has repeatedly failed to reduce crossings.",
      },
      {
        area: "education",
        summary: "Mental health professional in every school; above-inflation funding",
        source: {
          label: "Liberal Democrats, For a Fair Deal: 2024 manifesto",
          url: "https://www.libdems.org.uk/fileadmin/groups/2_Federal_Party/Documents/PolicyPapers/Manifesto_2024/For_a_Fair_Deal_-_Liberal_Democrat_Manifesto_2024.pdf",
          date: "2024-05-01",
        },
        position:
          "A dedicated, qualified mental health professional in every primary and secondary school, funded by raising the Digital Services Tax; per-pupil funding for schools and colleges raised above inflation every year; a Tutoring Guarantee for disadvantaged pupils; and free school meals for all children in poverty. Ofsted's single-word judgements would end.",
        caveat:
          "From the party's 2024 manifesto; we have not found a more recent education platform.",
      },
      {
        area: "defence",
        summary: "3% of GDP on defence by 2030; £20bn in Defence Bonds",
        source: {
          label: "Liberal Democrats, Government defence spending: a shocking dereliction of duty",
          url: "https://www.libdems.org.uk/press/release/government-defence-spending-a-shocking-dereliction-of-duty",
          date: "2026-04-15",
        },
        position:
          "Wants cross-party agreement to reach 3% of GDP on defence by 2030 and the immediate launch of Defence Bonds to raise £20bn over two years. The party is committed to keeping the nuclear deterrent, with four submarines providing continuous at-sea deterrence, and Davey presents closer partnership with the EU as \"a defence plan\" as well as a growth plan.",
      },
      {
        area: "culture",
        summary: "Protect the BBC and Channel 4 as publicly owned broadcasters",
        source: {
          label: "Liberal Democrats, For a Fair Deal: 2024 manifesto",
          url: "https://www.libdems.org.uk/fileadmin/groups/2_Federal_Party/Documents/PolicyPapers/Manifesto_2024/For_a_Fair_Deal_-_Liberal_Democrat_Manifesto_2024.pdf",
          date: "2024-05-01",
        },
        position:
          "Protect the BBC, S4C, BBC Alba and Channel 4 as independent, publicly owned public service broadcasters. The party also backs Leveson-compliant press regulation and an \"Anti-SLAPP Law\" to protect free speech and media scrutiny.",
        caveat:
          "Mostly from the 2024 manifesto. In March 2026 the party also called for a permanent BBC Charter that only a two-thirds majority in Parliament could overturn. We have not found a position on the licence fee.",
      },
    ],
    policySources: [
      {
        label: "Liberal Democrats, Lib Dems call for permanent BBC charter",
        url: "https://www.libdems.org.uk/press/release/lib-dems-call-for-permanent-bbc-charter-to-protect-it-from-a-future-reform-government",
      },
      {
        label: "Liberal Democrats, Ed Davey launches plan for free personal care",
        url: "https://www.libdems.org.uk/press/release/ed-davey-launches-plan-for-free-personal-care-to-end-hospital-crisis-and-help-people-stay-in-their-own-homes",
      },
      {
        label: "The Conversation, Lib Dem proposals take social care reform seriously, but doubts remain over how they'd pay for it",
        url: "https://theconversation.com/lib-dem-proposals-take-social-care-reform-seriously-but-doubts-remain-over-how-theyd-pay-for-it-232049",
      },
      {
        label: "Liberal Democrats, Stronger Communities, Safer Citizens: proposals for crime and policing policy",
        url: "https://www.libdems.org.uk/fileadmin/groups/2_Federal_Party/Documents/PolicyPapers/17_-_Stronger_Communities__Safer_Citizens__Proposals_for_Crime_and_Policing_Policy_in_England_and_Wales_.pdf",
      },
    ],
    credibility: [
      "72 seats in 2024: the best result in the party's history.",
      "A net gain of 155 councillors in the May 2026 local elections, the party's eighth consecutive year of local gains.",
      "A large and effective ground operation in southern English seats taken from the Conservatives.",
    ],
    concerns: [
      "Polling 8.9% in the PollCheck seven-poll average at 12 December 2026, below its 2024 vote share and about a point behind the Greens, in fifth place.",
      "The heavy focus on Farage, by one count, more than 30 references at the party's conference, far more than to the Prime Minister: has drawn criticism that it crowds out a distinct offer of its own.",
      "The party's seat total rests on tactical anti-Conservative voting in southern seats, a coalition that a three-way national race makes harder to hold.",
      "In October 2026 the Treasury frontbencher Charlie Maynard resigned, reportedly to force a confidence vote in Davey; after a meeting of Lib Dem MPs on 13 October no vote was held and Davey remained leader.",
    ],
    leader: {
      slug: "ed-davey",
      name: "Sir Ed Davey",
      role: "Leader",
      seat: "MP for Kingston and Surbiton",
      background:
        "Leader since 2020. Energy and Climate Change Secretary in the 2010–2015 coalition government. Led the party to its best ever Commons result in 2024.",
      credibility:
        "Delivered 72 seats and record local election gains; one of the longest-serving current party leaders.",
      sources: [
        {
          label: "Liberal Democrats, Ed Davey spring conference speech 2026",
          url: "https://www.libdems.org.uk/news/article/ed-davey-speech-spring-2026",
          date: "2026-03-01",
        },
      ],
    },
    deputy: {
      slug: "daisy-cooper",
      name: "Daisy Cooper",
      role: "Deputy Leader and Treasury spokesperson",
      seat: "MP for St Albans",
    },
    frontbench: [
      { slug: "max-wilkinson", name: "Max Wilkinson", role: "Home Affairs spokesperson", seat: "MP for Cheltenham" },
      { slug: "calum-miller", name: "Calum Miller", role: "Foreign Affairs spokesperson", seat: "MP for Bicester and Woodstock" },
      { slug: "helen-morgan", name: "Helen Morgan", role: "Health and Social Care spokesperson", seat: "MP for North Shropshire" },
      { slug: "munira-wilson", name: "Munira Wilson", role: "Education, Children and Families spokesperson", seat: "MP for Twickenham" },
      { slug: "james-maccleary", name: "James MacCleary", role: "Defence spokesperson", seat: "MP for Lewes" },
      { slug: "bobby-dean", name: "Bobby Dean", role: "Chief Secretary to the Treasury spokesperson", seat: "MP for Carshalton and Wallington", background: "Took the brief in November 2026 after Charlie Maynard's resignation; previously the party's Commons business spokesperson." },
      { slug: "paul-kohler", name: "Paul Kohler", role: "Immigration and Asylum, and Northern Ireland spokesperson", seat: "MP for Wimbledon" },
    ],
    recentNews: [
      {
        headline: "Bobby Dean becomes Treasury spokesperson in a mini-reshuffle; Ian Roome takes a new veterans brief",
        date: "2026-11-11",
        source: {
          label: "UK Parliament, Bobby Dean: opposition posts",
          url: "https://members-api.parliament.uk/api/Members/5083/Biography",
          date: "2026-11-11",
        },
      },
      {
        headline: "Davey remains leader after a meeting of Lib Dem MPs at which no confidence vote was held",
        date: "2026-10-13",
        source: {
          label: "PA, Davey remains Lib Dem leader after marathon meeting with MPs",
          url: "https://www.eastrennews.co.uk/news/national/26634111.davey-remains-lib-dem-leader-marathon-meeting-mps/",
          date: "2026-10-13",
        },
      },
      {
        headline: "Treasury frontbencher Charlie Maynard resigns, reportedly seeking a confidence vote in Davey",
        date: "2026-10-09",
        source: {
          label: "LBC, Senior Lib Dem MP quits front bench in 'bid to topple' Ed Davey",
          url: "https://www.lbc.co.uk/article/lib-dem-whitney-mp-charlie-maynard-quits-front-bench-in-bid-to-topple-ed-davey-5HjdjhN_2/",
          date: "2026-10-09",
        },
      },
      {
        headline: "Davey pledges to raise the personal allowance to £15,000, funded by joining the EU single market",
        date: "2026-09-22",
        source: {
          label: "Liberal Democrats, Davey conference speech: cut income tax to tackle the cost of living",
          url: "https://www.libdems.org.uk/press/release/davey-conference-speech-cut-income-tax-to-tackle-the-cost-of-living",
          date: "2026-09-22",
        },
      },
      {
        headline: "Davey calls on all parties to stand aside in Clacton rather than give Farage \"oxygen\"",
        date: "2026-07-09",
        source: {
          label: "Mark Pack, Government should block Nigel Farage's resignation",
          url: "https://www.markpack.org.uk/177141/government-should-block-nigel-farages-resignation/",
          date: "2026-07-09",
        },
      },
    ],
    sources: [
      {
        label: "Wikipedia, Frontbench team of Ed Davey",
        url: "https://en.wikipedia.org/wiki/Frontbench_team_of_Ed_Davey",
      },
    ],
  },

  /* ── Restore Britain ─────────────────────────────────────────────────── */
  {
    slug: "restore-britain",
    name: "Restore Britain",
    shortName: "Restore",
    colour: "#051d3f",
    spectrum: 7,
    spectrumNote:
      "The furthest right of the six on our placement. Political scientists classify it as far-right; the party rejects that description. Both are set out under Credibility and concerns below.",
    spectrumGloss: "Newest of the six; its own classification is contested.",
    founded: "Pressure group 30 June 2025; registered as a party 20 March 2026",
    mps: MPS["Restore Britain"],
    mpsNote: "Rupert Lowe, in Great Yarmouth.",
    membership: "130,000 (June 2026)",
    membershipSource: {
      label: "Wikipedia, Restore Britain",
      url: "https://en.wikipedia.org/wiki/Restore_Britain",
      date: "2026-06-01",
    },
    // Open Council Data, read 6 December 2026: 30 under Restore's own name,
    // and 9 for Great Yarmouth First, its local affiliate.
    councillors: "30, plus 9 for the affiliated Great Yarmouth First",
    summary:
      "Founded by Rupert Lowe after his departure from Reform UK, Restore Britain became a party in February 2026 and polls at around 5%. It is the newest of the six parties tracked here and the only one whose classification is itself contested: academics describe it as far-right and ethno-nationalist, and the party calls that a smear.",
    ideology: ["Further right", "Immigration restriction", "British nationalism"],
    policies: [
      {
        area: "immigration",
        summary: "Abolish asylum; deport everyone here illegally within three years",
        source: {
          label: "Restore Britain, Mass Deportations: Legitimacy, Legality and Logistics",
          url: "https://www.restorebritain.org.uk/pp_mass_deportations_legitimacy_legality_and_logistics",
          date: "2025-10-09",
        },
        position:
          "The furthest-reaching platform of the six: abolition of the asylum system and what the party calls the largest deportation programme in Britain's history, set out in a paper, Mass Deportations: Legitimacy, Legality and Logistics, which proposes removing everyone in the UK illegally within three years. A further paper, in October 2026, proposes a 30,000-place secure detention estate for illegal arrivals within 12 months of the party taking office. The overall target is net-negative immigration.",
        caveat:
          "Legal scholars and migration researchers question whether removals on this scale are achievable within any Western legal framework.",
      },
      {
        area: "crime",
        summary: "A referendum on restoring the death penalty",
        source: {
          label: "Restore Britain and its proposed policies, National Media",
          url: "https://www.nationalmedia.uk/2026/03/a-summary-of-restore-britain-and.html",
        },
        position:
          "A referendum on restoring the death penalty. Possession of pepper spray would be legalised and \"reasonable force\" in home defence expanded.",
        caveat:
          "Capital punishment is prohibited by Protocol 13 of the European Convention on Human Rights, which the UK has ratified; restoring it would require withdrawal.",
      },
      {
        area: "culture",
        summary: "Defund the BBC; ban the burqa; end halal and kosher slaughter",
        source: {
          label: "Restore Britain, Wikipedia",
          url: "https://en.wikipedia.org/wiki/Restore_Britain",
        },
        position:
          "Withdrawal of BBC funding. Halal and kosher slaughter would be abolished, and the burqa and niqab banned in public.",
        caveat:
          "The religious-slaughter and clothing measures would affect Jewish and Muslim practice; the party frames them as animal-welfare and integration measures.",
      },
      {
        area: "economy",
        summary: "Shrink the state to 33% of GDP; abolish inheritance tax and stamp duty",
        source: {
          label: "Restore Britain, The Wealth of Our Nation",
          url: "https://www.restorebritain.org.uk/the_wealth_of_our_nation",
          date: "2026-08-03",
        },
        position:
          "Cut public spending to roughly 33% of GDP over two Parliaments, \"a state no larger than the one Tony Blair inherited in 1997\", by clawing back £178bn of what the party calls excess spending since 2019, freezing working-age benefits, reforming the pensions triple lock and ending Net Zero spending. The savings would fund £155bn to £156bn of tax cuts, including abolishing inheritance tax, stamp duty and insurance premium tax and restoring corporation tax to 19%.",
        caveat:
          "These are the party's own figures; we have not found an independent costing.",
      },
      {
        area: "health",
        summary: "Put British patients first; lift medical school caps",
        source: {
          label: "Restore Britain, Restore the National Health Service",
          url: "https://www.restorebritain.org.uk/healthcare",
          date: "2026-02-13",
        },
        position:
          "The party says the NHS \"must serve the British people as its first and only priority\". It would remove caps on medical school places so more British students can train as doctors, accept only \"ultra-high skilled\" migrants into the health system, and give NHS staff, patients and visitors free car parking.",
        caveat:
          "Stated as objectives; no costings or timetable published.",
      },
      {
        area: "housing",
        summary: "Cut immigration to ease demand; infrastructure before new homes",
        source: {
          label: "Restore Britain, Rebuild Britain's industry, infrastructure and energy security",
          url: "https://www.restorebritain.org.uk/environment_infrastructure",
          date: "2026-02-13",
        },
        position:
          "The party says Britain \"doesn't have a housing crisis - it has a population crisis\", and that its immigration policies would \"drastically reduce the pressure on the housing market\". It opposes large-scale building on the countryside, and under an \"Infrastructure First\" policy developers would fund local infrastructure before construction begins.",
        caveat:
          "No housebuilding target or costed plan published.",
      },
      {
        area: "energy",
        summary: "Repeal the Climate Change Act; expand oil, gas and nuclear",
        source: {
          label: "Restore Britain, Energy policy paper",
          url: "https://www.restorebritain.org.uk/energy_policy_paper",
          date: "2026-05-20",
        },
        position:
          "Repeal the Climate Change Act 2008, remove Net Zero-related levies and subsidies, and abolish the Carbon Price Support mechanism. The party would expand offshore oil and gas production, support shale development \"where commercially viable\", and build small modular nuclear reactors across the country.",
      },
      {
        area: "education",
        summary: "Pro-British curriculum; no interest on student loans",
        source: {
          label: "Restore Britain, Restore a pro-British education system",
          url: "https://www.restorebritain.org.uk/education",
          date: "2026-02-13",
        },
        position:
          "An education system that \"teaches, respects, and celebrates British History\", more funded apprenticeships and universities that are \"openly pro-British\". Pupils would be allowed up to five days of authorised term-time family leave a year, and interest on student loans held by British nationals would be abolished.",
        caveat:
          "The party also says courses that \"brainwash students into hating their own culture\" should be shut down, without saying which courses that would cover.",
      },
      {
        area: "defence",
        summary: "Rebuild and rearm; scrap aid that does not serve British interests",
        source: {
          label: "Restore Britain, Put British interests first",
          url: "https://www.restorebritain.org.uk/foreign_policy",
          date: "2026-02-13",
        },
        position:
          "The party's stated aim is to \"Rebuild and rearm Britain\", putting British interests first in everything \"from military aid to the deployment of our armed forces\". Foreign aid that does not advance Britain's national interest would be scrapped.",
        caveat:
          "No defence spending target, and no published position on NATO, the nuclear deterrent or Ukraine.",
      },
      {
        area: "europe",
        summary: "Leave the ECHR; repeal the Human Rights Act",
        source: {
          label: "Restore Britain, Mass Deportations: Legitimacy, Legality and Logistics",
          url: "https://www.restorebritain.org.uk/pp_mass_deportations_legitimacy_legality_and_logistics",
          date: "2025-10-09",
        },
        position:
          "The party's deportation paper proposes withdrawal from the European Convention on Human Rights and repeal of the Human Rights Act and the Equality Act.",
        caveat:
          "We have not found a published position on the UK's relationship with the EU.",
      },
    ],
    policySources: [
      {
        label: "Wikipedia, Restore Britain",
        url: "https://en.wikipedia.org/wiki/Restore_Britain",
      },
      {
        label: "National Media, A summary of Restore Britain and its proposed policies",
        url: "https://www.nationalmedia.uk/2026/03/a-summary-of-restore-britain-and.html",
        date: "2026-03-01",
      },
      {
        label: "Workers' Liberty, Farage's outrider on the further right",
        url: "https://www.workersliberty.org/story/2026-07-29/farages-outrider-further-right",
        date: "2026-07-29",
      },
    ],
    credibility: [
      "Went from its launch as a party in February 2026 to roughly 4% in national polling and 130,000 members by June.",
      "Took 6.8% at the Makerfield by-election in June 2026, finishing third: ahead of the Conservatives.",
      "30 councillors in December 2026, plus 9 for its affiliate Great Yarmouth First, which won all ten seats it contested in the May 2026 local elections.",
    ],
    concerns: [
      "Political scientists classify the party as far-right and ethno-nationalist, describing its platform as hardline nativism of a kind largely absent from British politics since the decline of the BNP.",
      "The party has echoed the \"Great Replacement\" conspiracy theory in claims about demographic change by 2070.",
      "Hope Not Hate documented endorsements by British neo-Nazis in April 2026, including figures from Patriotic Alternative and former BNP, British Democratic Party and For Britain officials. Restore Britain describes such characterisations as smear campaigns.",
      "Its leader was suspended from Reform UK in March 2025 over allegations of threatening behaviour and bullying, which he denies; in May 2025 the Crown Prosecution Service said he would not face charges over the threats allegation, citing insufficient evidence.",
      "More than twice as many people see Lowe unfavourably (35%) as favourably (15%), and half have no view, in YouGov's October 2026 ratings.",
    ],
    leader: {
      slug: "rupert-lowe",
      name: "Rupert Lowe",
      role: "Founder and Leader",
      seat: "MP for Great Yarmouth",
      background:
        "Businessman and former chairman of Southampton Football Club. Elected for Reform UK in 2024, suspended in March 2025, and subsequently the founder of Restore Britain, which he describes as \"a movement for those who believe that we need to fundamentally change the way Britain is governed\".",
      credibility:
        "Built a party from launch to 130,000 members and roughly 4% national polling within five months.",
      concerns:
        "Suspended by Reform UK over allegations of threatening behaviour and bullying, which he denies; the Crown Prosecution Service decided in May 2025 not to charge him. Seen favourably by 15% and unfavourably by 35% in YouGov's October 2026 ratings.",
      sources: [
        {
          label: "Wikipedia, Rupert Lowe",
          url: "https://en.wikipedia.org/wiki/Rupert_Lowe",
        },
        {
          label: "BBC News, Ex-Reform MP Lowe will not face charges over alleged threats",
          url: "https://www.bbc.co.uk/news/articles/cnv138z2gl9o",
          date: "2025-05-14",
        },
      ],
    },
    frontbench: [
      { slug: "charlie-downes", name: "Charlie Downes", role: "Spokesperson" },
    ],
    recentNews: [
      {
        headline: "Restore Britain sets out plans for a public review of the handling of the Covid-19 pandemic",
        date: "2026-11-09",
        source: {
          label: "Restore Britain, A roadmap for restoring public trust",
          url: "https://www.restorebritain.org.uk/a_roadmap_for_restoring_public_trust",
          date: "2026-11-09",
        },
      },
      {
        headline: "Restore Britain publishes plans for a 30,000-place detention estate for illegal arrivals",
        date: "2026-10-12",
        source: {
          label: "Restore Britain, The New Illegal Arrivals Detention Estate",
          url: "https://www.restorebritain.org.uk/the_new_illegal_arrivals_detention_estate",
          date: "2026-10-12",
        },
      },
      {
        headline: "Restore Britain's candidate takes 2.5% in the Holborn and St Pancras by-election, sixth of fifteen",
        date: "2026-10-08",
        source: {
          label: "UK Parliament, By-election for Holborn and St Pancras on 8 October 2026",
          url: "https://electionresults.parliament.uk/elections/4557",
          date: "2026-10-08",
        },
      },
      {
        headline: "Restore Britain proposes abolishing interest on student loans held by British nationals",
        date: "2026-09-25",
        source: {
          label: "Restore Britain, Abolish student loan interest",
          url: "https://www.restorebritain.org.uk/abolish_student_loan_interest",
          date: "2026-09-25",
        },
      },
      {
        headline: "Restore Britain takes 6.8% at Makerfield, finishing ahead of the Conservatives",
        date: "2026-06-18",
        source: {
          label: "Wikipedia, 2026 Makerfield by-election",
          url: "https://en.wikipedia.org/wiki/2026_Makerfield_by-election",
          date: "2026-06-18",
        },
      },
    ],
    sources: [
      {
        label: "Wikipedia, Restore Britain",
        url: "https://en.wikipedia.org/wiki/Restore_Britain",
      },
      {
        label: "YouGov, Political favourability ratings, October 2026",
        url: "https://yougov.com/en-gb/articles/55782-political-favourability-ratings-october-2026",
        date: "2026-10-21",
      },
      {
        label: "YouGov, What do Restore Britain supporters see in the party?",
        url: "https://yougov.com/en-gb/articles/55157-big-yougov-voter-study-2026-what-do-restore-britain-supporters-see-in-the-party",
      },
    ],
  },
];

export const partyBySlug = Object.fromEntries(parties.map((p) => [p.slug, p])) as Record<
  PartySlug,
  Party
>;

export function getParty(slug: string): Party | undefined {
  return partyBySlug[slug as PartySlug];
}
