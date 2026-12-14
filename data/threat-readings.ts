import type { FactorId, Reading, ScoreChange } from "@/data/threat-model";

/**
 * Each state's answer to the same six questions.
 *
 * Evidence is carried over from the previous per-state assessments wherever it
 * genuinely answers the shared question. Where we hold nothing, the factor
 * still appears, scores low, and says the evidence is absent, because the old
 * model's real fault was letting each state be judged only on the questions it
 * happened to have answers for.
 *
 * Two low scores are findings rather than omissions. China's operations on UK
 * soil are surveillance and intimidation of exiles, not sabotage or lethal
 * plotting, and Iran has no military activity in UK waters or airspace. Those
 * are genuine differences between the states, and scoring them low is the point.
 */

const FIRS_ENHANCED = {
  label: "Home Office, Foreign Influence Registration Scheme, enhanced tier",
  url: "https://www.gov.uk/government/collections/foreign-influence-registration-scheme",
  date: "2025-07-01",
};

export const russiaReadings: Reading[] = [
  {
    factor: "uk-soil",
    score: 52,
    evidence:
      "A continuing pattern of state-linked recruitment of proxies for arson, surveillance and sabotage in the UK and across Europe, prosecuted through the courts. In September 2026 a Swindon man was charged with preparing sabotage against drone factories after alleged contact with a person linked to the GRU Volunteer Corps, a group run by Russian military intelligence; the charge is untested and nothing was damaged. In November MI5's protective security authority and the Ministry of Defence warned UK companies supplying Ukraine's armed forces of “Russia's increased attempts to conduct sabotage against European defence-related facilities”. Serious and sustained, but disrupted rather than successful.",
    sources: [
      {
        label: "CPS, Man charged with assisting GRU Volunteer Corps",
        url: "https://www.cps.gov.uk/national-news/news/man-charged-assisting-gru-volunteer-corps",
        date: "2026-09-09",
      },
      {
        label: "MI5, NPSA and MOD issue joint alert",
        url: "https://www.mi5.gov.uk/npsa-and-mod-issue-joint-alert",
        date: "2026-11-24",
      },
      {
        label: 'National Security News, UK faces "civil collapse" if undersea cables are attacked',
        url: "https://nationalsecuritynews.com/2025/10/uk-faces-civil-collapse-if-undersea-cables-are-attacked/",
        date: "2025-10-01",
      },
    ],
  },
  {
    factor: "institutions",
    score: 38,
    evidence:
      "In October 2026 a Royal Navy intelligence rating was charged under the National Security Act, accused of trying to contact Russian intelligence, and in November a US soldier based at a NATO headquarters in Gloucestershire was arrested on suspicion of spying for Russia. Both are untested allegations. The rest of the documented Russian activity concerns proxies recruited for physical operations, and we hold no UK assessment of Russian recruitment inside Parliament, government or universities comparable to MI5's alerts about China. Scored well below China on that basis, not on a judgement that it does not happen.",
    sources: [
      {
        label: "AP via KSAT, Royal Navy sailor appears in court on charges of spying for Russia",
        url: "https://www.ksat.com/news/world/2026/10/08/royal-navy-sailor-appears-in-court-on-charges-of-spying-for-russia/",
        date: "2026-10-08",
      },
      {
        label: "RTÉ, UK arrests US soldier suspected of spying for Russia",
        url: "https://www.rte.ie/news/2026/1110/1598754-uk-us-army/",
        date: "2026-11-10",
      },
      {
        label: "Yahoo News / Reuters, UK monitors Russian spy ship, steps up undersea cable protection",
        url: "https://www.yahoo.com/news/uk-monitors-russian-spy-ship-141154948.html",
        date: "2025-01-22",
      },
    ],
  },
  {
    factor: "cyber",
    score: 68,
    evidence:
      "Persistent Russian state and state-tolerated criminal activity against UK energy, water, health and telecoms networks. Through 2026 the activity has been attributed on the record rather than inferred: in July the UK sanctioned 24 people and organisations over Russian cyber operations and blamed the FSB's Centre 16 for an attack on Poland's power grid. On 14 December it said the same unit was “almost certainly” behind an attack on a target in Britain's energy sector in June, the first known offensive cyber attack by the Russian state against the UK, and sanctioned it. The impact was limited and supplies were never at risk, which is what holds this short of the top of the scale. Russia calls the claim baseless. The NCSC's 2026 Annual Review calls Russia “the most audacious cyber threat to the UK”.",
    sources: [
      {
        label: "GOV.UK, UK sanctions Russian spies behind cyber-attack on Britain",
        url: "https://www.gov.uk/government/news/uk-sanctions-russian-spies-behind-cyber-attack-on-britain",
        date: "2026-12-14",
      },
      {
        label: "Infosecurity Magazine, UK blames Russia's FSB for June cyber attack on energy sector",
        url: "https://www.infosecurity-magazine.com/news/uk-fsb-centre-16-energy-cyber/",
        date: "2026-12-14",
      },
      {
        label: "GOV.UK, UK and EU strike Russian cyber networks with new sanctions",
        url: "https://www.gov.uk/government/news/uk-and-eu-strike-russian-cyber-networks-with-new-sanctions",
        date: "2026-07-13",
      },
      {
        label: "NCSC, Annual Review 2026: the cyber threat to the UK",
        url: "https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/cyber-threat-uk",
        date: "2026-11-03",
      },
      {
        label: "Help Net Security, EU and UK blacklist Russia's cyber operators over efforts to destabilise Europe",
        url: "https://www.helpnetsecurity.com/2026/07/13/eu-uk-russia-cyber-activity-sanctions/",
        date: "2026-07-13",
      },
      {
        label:
          "Computer Weekly. UK needs better defences to protect undersea internet cables from Russian sabotage",
        url: "https://www.computerweekly.com/news/366631462/UK-needs-better-defences-to-protect-undersea-internet-cables-from-Russian-sabotage",
        date: "2026-01-01",
      },
    ],
  },
  {
    factor: "military",
    score: 64,
    evidence:
      "In April 2026 the then Defence Secretary said the UK had tracked an Akula-class submarine and two surveillance submarines from Russia's GUGI deep-sea unit for more than a month, as they spent time over undersea cables and pipelines. There was no evidence of damage. In September Reuters reported, citing two Western officials, that during that operation the submarines had been rehearsing a weapon for disabling seabed cables near Svalbard before Britain, Norway and the United States intervened; it is the same operation, so it is not counted twice. The government has stood up an Undersea Infrastructure Security Oversight Board in response. Separately the Royal Navy was activated 116 times during 2025–26 to shadow 61 Russian warships and 28 merchant vessels inside the UK Exclusive Economic Zone, and through October 2026 it tracked the intelligence ship Viktor Leonov off the Outer Hebrides and Russian warships escorting sanctioned cargo ships through the Channel. The naval activity is monitored transit; the undersea mapping is not. Russia's embassy denied it, having called earlier cable claims “completely groundless” in January 2025. On 27 August 2026 the Russian Foreign Ministry threatened to strike UK military targets “inside and outside Ukraine”, as it first had in May 2024, after Britain declassified Storm Shadow component designs for Ukrainian production. This is declared posture rather than action, and nothing has been struck, which is why the score sits well short of the top of the band.",
    sources: [
      {
        label: "Reuters via Defense News, NATO allies foil Russian subsea cable sabotage plot",
        url: "https://www.defensenews.com/global/europe/2026/09/10/nato-allies-foil-russian-subsea-cable-sabotage-plot/",
        date: "2026-09-10",
      },
      {
        label: "Royal Navy, Royal Navy intercepts Russian intelligence vessel and warships across three intensive operations",
        url: "https://www.royalnavy.mod.uk/news/2026/november/02/20261102-royal-navy-tracks-russian-vessels-across-october",
        date: "2026-11-02",
      },
      {
        label: "Al Jazeera, Russia warns it could target UK in response to Kyiv firing British missiles",
        url: "https://www.aljazeera.com/news/2026/8/27/russia-warns-it-could-target-uk-in-response-to-kyiv-firing-british-missiles",
        date: "2026-08-27",
      },
      {
        label: "LBC, Russia threatens UK military targets as Kremlin says Britain is playing with fire",
        url: "https://www.lbc.co.uk/article/russia-uk-ukraine-military-5HjdgZk_2/",
        date: "2026-08-27",
      },
      {
        label:
          "Breaking Defense. UK accuses Russia of covert submarine operation threatening undersea cables",
        url: "https://breakingdefense.com/2026/04/uk-accuses-russia-of-covert-submarine-operation-threatening-undersea-cables/",
        date: "2026-04-09",
      },
      {
        label: "CNN, Russian spy ship enters British waters and directs lasers at military pilots",
        url: "https://www.cnn.com/2025/11/19/uk/russia-spy-ship-yantar-lasers-britain-intl",
        date: "2025-11-19",
      },
      {
        label: "UK Defence Journal, Royal Navy shadowed 61 Russian warships around UK waters",
        url: "https://ukdefencejournal.org.uk/royal-navy-shadowed-61-russian-warships-around-uk-waters/",
        date: "2026-08-05",
      },
    ],
  },
  {
    factor: "designation",
    score: 77,
    evidence:
      "Russia is a specified foreign power under the enhanced tier of the Foreign Influence Registration Scheme, one of only two states so designated. On 13 July 2026 the UK designated 24 individuals and entities over Russian cyber operations, and the same day announced it was designating the GRU Volunteer Corps under the new National Security (State Threats) Act. Ministers attribute plainly, as the then Defence Secretary did over the submarines in April 2026: “we see you”. In October 2026 the MI5 Director General called Russia “aggressor number one”, and on 14 December the Prime Minister publicly blamed and sanctioned a unit of the FSB, Russia's security service, on the same day the Ministry of Defence published a declassified intelligence assessment of Russia's intentions. No national threat level has been raised on account of Russia, which is the strongest available signal that the UK does not assess an attack as imminent.",
    sources: [
      {
        label: "GOV.UK, UK sanctions Russian spies behind cyber-attack on Britain",
        url: "https://www.gov.uk/government/news/uk-sanctions-russian-spies-behind-cyber-attack-on-britain",
        date: "2026-12-14",
      },
      {
        label: "AP via ABC News, Russia likely to escalate attacks on Ukraine, avoid war with NATO: UK intelligence",
        url: "https://abcnews.com/International/wireStory/russia-escalate-attacks-ukraine-avoid-war-nato-uk-138898979",
        date: "2026-12-14",
      },
      {
        label: "The Independent via AOL, UK proscribes Iran's IRGC as national security threat",
        url: "https://www.aol.com/articles/uk-proscribes-iran-irgc-terror-113551000.html",
        date: "2026-07-13",
      },
      {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
      {
        label: "Help Net Security, EU and UK blacklist Russia's cyber operators over efforts to destabilise Europe",
        url: "https://www.helpnetsecurity.com/2026/07/13/eu-uk-russia-cyber-activity-sanctions/",
        date: "2026-07-13",
      },
      FIRS_ENHANCED,
      {
        label: "Yahoo News / Reuters, UK monitors Russian spy ship, steps up undersea cable protection",
        url: "https://www.yahoo.com/news/uk-monitors-russian-spy-ship-141154948.html",
        date: "2025-01-22",
      },
    ],
  },
  {
    factor: "direction",
    score: 78,
    evidence:
      "Russian naval activity around the UK is up roughly 30% over two years, and the government has created new machinery to watch undersea infrastructure. Against that, the war in Ukraine continues to absorb the bulk of Russian conventional capacity, and two short truces in 2026 were humanitarian pauses rather than settlements. The trajectory sharpened in August 2026: an explicit threat against UK military targets, Britain told it was “one step away” from legal complicity and warned of “catastrophic consequences”. In October MI5 said Russian services were “once again escalating their attempts at hybrid warfare”, in December the head of MI6 said Russia had “recklessly escalated across Europe”, and the UK blamed the FSB for a June cyber attack on its energy sector. On 14 December British intelligence judged that in 2027 Russia will probably undertake “increasingly assertive” activity against NATO states just below the threshold of war. The same assessment says Russia “almost certainly does not want war with NATO”. The Defence Secretary's 1,000 days is a target for Britain to be ready, not a forecast of war, and is not scored here as one. Nor is there easing: there is no lasting ceasefire in Ukraine, only two short truces agreed for the new year and Orthodox Christmas.",
    sources: [
      {
        label: "GOV.UK, Speech by Blaise Metreweli, Chief of SIS",
        url: "https://www.gov.uk/government/speeches/speech-by-blaise-metreweli-chief-of-sis-5-december-2026",
        date: "2026-12-05",
      },
      {
        label: "AP via ABC News, Russia likely to escalate attacks on Ukraine, avoid war with NATO: UK intelligence",
        url: "https://abcnews.com/International/wireStory/russia-escalate-attacks-ukraine-avoid-war-nato-uk-138898979",
        date: "2026-12-14",
      },
      {
        label: "LBC, Britain 'will not be ready for war in 1,000 days', MPs and peers warn",
        url: "https://www.lbc.co.uk/article/wes-streeting-war-britain-russia-fail-1000-days-mp-5HjdpNK_2/",
        date: "2026-12-14",
      },
      {
        label: "Al Jazeera, Russia, Ukraine agree holiday ceasefire: will it hold?",
        url: "https://www.aljazeera.com/news/2026/12/12/russia-ukraine-agree-holiday-ceasefire-will-it-hold",
        date: "2026-12-12",
      },
      {
        label: "RTÉ, Russia kills at least 12 in 'massive' attack on Ukraine",
        url: "https://www.rte.ie/news/world/2026/1205/1601776-ukraine-russia-talks/",
        date: "2026-12-05",
      },
      {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
      {
        label: "Al Jazeera, Russia warns it could target UK in response to Kyiv firing British missiles",
        url: "https://www.aljazeera.com/news/2026/8/27/russia-warns-it-could-target-uk-in-response-to-kyiv-firing-british-missiles",
        date: "2026-08-27",
      },
      {
        label: "LBC, Russia threatens UK military targets as Kremlin says Britain is playing with fire",
        url: "https://www.lbc.co.uk/article/russia-uk-ukraine-military-5HjdgZk_2/",
        date: "2026-08-27",
      },
      {
        label: "UK Defence Journal, Royal Navy shadowed 61 Russian warships around UK waters",
        url: "https://ukdefencejournal.org.uk/royal-navy-shadowed-61-russian-warships-around-uk-waters/",
        date: "2026-08-05",
      },
      {
        label: "Wikipedia, 2026 Russo-Ukrainian truce",
        url: "https://en.wikipedia.org/wiki/2026_Russo-Ukrainian_truce",
        date: "2026-05-11",
      },
    ],
  },
];

export const chinaReadings: Reading[] = [
  {
    factor: "uk-soil",
    score: 28,
    evidence:
      "In May 2026 two men were convicted of assisting a foreign intelligence service by targeting Hong Kong pro-democracy campaigners living in Britain, including forcing entry to a woman's flat in Pontefract; MI5 calls these the first convictions for national security offences connected to China. In December the government summoned China's ambassador after embassy staff were allegedly filmed carrying suspected stun weapons near protesters in London, and said those involved who have left cannot return. None of this is sabotage, arson or lethal plotting, which is the main reason China still scores well below Russia and Iran on the composite.",
    sources: [
      {
        label: "Counter Terrorism Policing, Two men jailed for Hong Kong spying offences",
        url: "https://www.counterterrorism.police.uk/news/two-men-jailed-for-hong-kong-spying-offences/",
        date: "2026-06-18",
      },
      {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
      {
        label: "AP via Yahoo News, UK summons China's ambassador over alleged use of stun weapon by embassy guards",
        url: "https://ca.news.yahoo.com/uk-summons-chinas-ambassador-over-151456735.html",
        date: "2026-12-01",
      },
    ],
  },
  {
    factor: "institutions",
    score: 64,
    evidence:
      "MI5 issued an espionage alert to parliamentarians in November 2025 over Chinese intelligence officers approaching them through professional networking sites. In June 2026 the Five Eyes partners warned that Chinese military intelligence officers pose as recruiters and consultants for cover companies registered outside China. On 30 September 2026 MI5 issued a further alert, saying the China General Technology Research Institute exists mainly to fund research that improves the Ministry of State Security's espionage capability, and that more than 100 UK-linked academics had contributed to its projects; the Security Minister wrote to every university head asking them to end any relationship with it. China's embassy called the alert “entirely fabricated”.",
    sources: [
      {
        label: "MI5, MI5 issues Espionage Alert: CGTRI",
        url: "https://www.mi5.gov.uk/mi5-issues-espionage-alert-cgtri",
        date: "2026-09-30",
      },
      {
        label: "CNN, Chinese spies using LinkedIn to target British lawmakers, MI5 warns",
        url: "https://www.cnn.com/2025/11/18/uk/britain-china-spy-linkedin-mi5-latam-intl",
        date: "2025-11-18",
      },
    ],
  },
  {
    factor: "cyber",
    score: 55,
    evidence:
      "The NCSC's 2026 Annual Review describes China's adversarial cyber activity as “the most sophisticated and sustained cyber challenge facing the UK”. In October 2026 the NCSC and partners in six countries exposed a China-based company with links to the Chinese government for enabling attacks on networks worldwide; the advisory does not say UK organisations were hit.",
    sources: [
      {
        label: "NCSC, Annual Review 2026: the cyber threat to the UK",
        url: "https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/cyber-threat-uk",
        date: "2026-11-03",
      },
      {
        label: "NCSC, China-linked malicious actors called out by UK and international partners",
        url: "https://www.ncsc.gov.uk/news/china-linked-actors-called-out-by-uk-and-international-partners-for-targeting-sensitive-data",
        date: "2026-10-08",
      },
    ],
  },
  {
    factor: "military",
    score: 10,
    evidence:
      "We hold no sourced evidence of Chinese naval or air activity against UK waters, UK airspace or the undersea infrastructure Britain depends on. Chinese military activity of concern to the UK is documented in the Indo-Pacific, which this factor does not measure. It asks about pressure on UK territory.",
    sources: [],
  },
  {
    factor: "designation",
    score: 33,
    evidence:
      "China is not on the enhanced tier of the Foreign Influence Registration Scheme; the government lists only Russia and Iran there, which is the clearest official signal available that it does not place China in the same category. It has acted publicly against Chinese state conduct twice since September 2026: MI5's alert naming a body funded by China's intelligence ministry, followed by the Security Minister's letter to universities, and the summoning of China's ambassador in December. The Prime Minister's first call with Xi Jinping, in September, stressed “pragmatic cooperation”. The two met for the first time at the G20 in Miami on 14 December, with Burnham calling China “a country that we want to work in partnership with us”.",
    sources: [
      {
        label: "The Guardian via AOL, Burnham begins push at G20 summit in Miami for global agreement on AI safety",
        url: "https://www.aol.co.uk/articles/burnham-begins-push-g20-summit-170056000.html",
        date: "2026-12-14",
      },
      {
        label: "MI5, MI5 issues Espionage Alert: CGTRI",
        url: "https://www.mi5.gov.uk/mi5-issues-espionage-alert-cgtri",
        date: "2026-09-30",
      },
      {
        label: "AP via Yahoo News, UK summons China's ambassador over alleged use of stun weapon by embassy guards",
        url: "https://ca.news.yahoo.com/uk-summons-chinas-ambassador-over-151456735.html",
        date: "2026-12-01",
      },
      {
        label: "The Star (SCMP), China's Xi Jinping urges deeper UK ties in first call with PM Andy Burnham",
        url: "https://www.thestar.com.my/aseanplus/aseanplus-news/2026/09/12/chinas-xi-jinping-urges-deeper-uk-ties-in-first-call-with-pm-andy-burnham",
        date: "2026-09-12",
      },
FIRS_ENHANCED
    ],
  },
  {
    factor: "direction",
    score: 55,
    evidence:
      "The MI5 director general said in October 2025 that state threat activity had risen by around a third in a year and was now comparable to, or greater than, the terrorism caseload. Through 2026 the signals have run both ways: a Five Eyes bulletin in June, a further MI5 espionage alert in September and an ambassador summoned in December, against a first call between the Prime Minister and Xi Jinping that stressed cooperation, and a first meeting at the G20 on 14 December, before which Burnham said countries had to act on a growing number of cyber attacks. MI5's October 2026 update used escalation language about Russia and Iran, not China.",
    sources: [
      {
        label: "Reuters via Duke FM, UK's Burnham to tell China's Xi it's time to act on cyberattacks, AI",
        url: "https://duke.fm/2026/12/14/uks-burnham-to-tell-chinas-xi-its-time-to-act-on-cyberattacks-ai/",
        date: "2026-12-14",
      },
      {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
      {
        label: "The Star (SCMP), China's Xi Jinping urges deeper UK ties in first call with PM Andy Burnham",
        url: "https://www.thestar.com.my/aseanplus/aseanplus-news/2026/09/12/chinas-xi-jinping-urges-deeper-uk-ties-in-first-call-with-pm-andy-burnham",
        date: "2026-09-12",
      },
      {
        label: "CNN, Chinese spies using LinkedIn to target British lawmakers, MI5 warns",
        url: "https://www.cnn.com/2025/11/18/uk/britain-china-spy-linkedin-mi5-latam-intl",
        date: "2025-11-18",
      },
    ],
  },
];

export const iranReadings: Reading[] = [
  {
    factor: "uk-soil",
    score: 76,
    evidence:
      "In October 2026 the Prime Minister told the Commons that a plot against RAF Fairford, the Gloucestershire base used by US bombers, was “almost certainly” directed by Iran's Islamic Revolutionary Guard Corps (IRGC); two men have been charged and the case is untested. In July the then Foreign Secretary said IRGC Qods Force members “almost certainly directed” an arson campaign claimed against Jewish and Israeli-linked sites in Britain, including four Hatzola ambulances in Golders Green. MI5 says Iran-linked operations led to more than fifty arrests in the UK in the twelve months to October 2026, with targeting widening to military sites. In November two Iranian men were convicted of spying for Iran on journalists and others in Britain, one of them also of planning a violent attack; Iran's embassy rejects any state involvement. Police said in December that Iran makes up the largest share of their national security casework. Iran works extensively through criminal proxies, which widens its reach while blurring attribution. The highest score any state carries on this factor, held short of the top of the band because most of the known plots were disrupted.",
    sources: [
      {
        label: "Al Jazeera, UK court finds two Iranian men guilty of spying for Iran",
        url: "https://www.aljazeera.com/news/2026/11/12/uk-court-finds-two-iranian-men-guilty-of-spying-for-iran",
        date: "2026-11-12",
      },
      {
        label: "Iran International, Iran tops UK counter-terror police's national security caseload",
        url: "https://www.iranintl.com/en/202612091472",
        date: "2026-12-09",
      },
      {
        label: "The National, Burnham challenged over IRGC after airbase plot",
        url: "https://www.thenationalnews.com/news/uk/2026/10/12/iran-smells-weakness-burnham-challenged-over-irgc-after-airbase-plot/",
        date: "2026-10-12",
      },
      {
        label: "CBS News, U.K. charges 2 men arrested over alleged Iran-linked terror plot against RAF Fairford",
        url: "https://www.cbsnews.com/news/uk-raf-fairford-terror-plot-iran-2-men-charged-security-offenses/",
        date: "2026-10-27",
      },
      {
        label: "FCDO, UK sanctions Iran-linked criminal group that publicly claimed responsibility for recent attacks on Jewish locations",
        url: "https://www.gov.uk/government/news/uk-sanctions-iran-linked-criminal-group-that-publicly-claimed-responsibility-for-recent-attacks-on-jewish-locations",
        date: "2026-07-13",
      },
      {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
      {
        label: "MI5, Director General's annual threat lecture",
        url: "https://www.mi5.gov.uk/news/director-general-annual-threat-update",
        date: "2025-10-16",
      },
    ],
  },
  {
    factor: "institutions",
    score: 33,
    evidence:
      "The documented Iranian activity in the UK is still mostly directed at individuals (dissidents, journalists and Jewish and Israeli-linked targets) through criminal proxies, rather than at recruiting inside Parliament, government or universities. MI5's October 2026 update describes the same pattern. In December a British-Iranian man was charged with carrying out surveillance of Foreign Office staff for Iran's intelligence services, and the Foreign Secretary summoned Iran's ambassador; the charge is untested. Scored well below China on that basis.",
    sources: [
      {
        label: "GOV.UK, Foreign Secretary statement on an individual charged for surveillance of FCDO staff in the UK",
        url: "https://www.gov.uk/government/news/foreign-secretary-statement-on-an-individual-charged-for-surveillance-of-fcdo-staff-in-the-uk",
        date: "2026-12-09",
      },
      {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
      {
        label: "MI5, Director General's annual threat lecture",
        url: "https://www.mi5.gov.uk/news/director-general-annual-threat-update",
        date: "2025-10-16",
      },
    ],
  },
  {
    factor: "cyber",
    score: 50,
    evidence:
      "In September 2026 the NCSC, the FBI and the Netherlands' AIVD exposed spyware used by “Iranian state-backed cyber actors” against dissidents, activists and journalists, including in the UK. The NCSC's 2026 Annual Review says Iran-linked groups show how cyber operations “can be used to create indiscriminate disruption at scale”. On 9 December the Security Minister said Iranian state actors were “highly likely” behind a July attack on industrial devices around the world that disrupted a UK company. He did not name it, and whether it was the small power generator reported to have been shut down that month is not confirmed. Still below the scale of Russian or Chinese activity against UK critical national infrastructure.",
    sources: [
      {
        label: "Reuters via Yahoo News, Britain says Iran highly likely behind cyberattack on UK company",
        url: "https://www.yahoo.com/news/articles/uk-security-minister-says-iran-094042845.html",
        date: "2026-12-09",
      },
      {
        label: "NCSC, UK and allies expose spyware used by Iranian state actors to target dissidents, activists and journalists",
        url: "https://www.ncsc.gov.uk/news/uk-allies-expose-spyware-iranian-state-actors-target-dissidents-activists-journalists",
        date: "2026-09-15",
      },
      {
        label: "NCSC, Annual Review 2026: the cyber threat to the UK",
        url: "https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/cyber-threat-uk",
        date: "2026-11-03",
      },
      {
        label: "MI5, Director General's annual threat lecture",
        url: "https://www.mi5.gov.uk/news/director-general-annual-threat-update",
        date: "2025-10-16",
      },
    ],
  },
  {
    factor: "military",
    score: 24,
    evidence:
      "We hold no sourced evidence of Iranian naval or air activity in UK waters or airspace, or against UK undersea infrastructure. What has changed is declared intent towards UK military sites: in July 2026 the IRGC called any base used against Iran a “legitimate target” and named RAF Fairford, and on 1 November Iran designated the Royal Navy and the RAF “terrorist organisations”. The plot against Fairford itself is scored under operations on UK soil, not here. Declared posture rather than military action, which keeps this far below Russia.",
    sources: [
      {
        label: "LBC, Iran threatens Britain and declares RAF base a target",
        url: "https://www.lbc.co.uk/news/uk/iran-threatens-britain-and-declares-raf-base-a-target/",
        date: "2026-07-23",
      },
      {
        label: "Irish News (PA), Streeting condemns Iran for labelling RAF and Royal Navy terrorist organisations",
        url: "https://www.irishnews.com/news/uk/streeting-condemns-iran-for-labelling-raf-and-royal-navy-terrorist-organisations-OD2YPD2CYJK6DEIOUX7ETUTPVE/",
        date: "2026-11-02",
      },
    ],
  },
  {
    factor: "designation",
    score: 75,
    evidence:
      "Iran has been a specified foreign power under the enhanced tier of the Foreign Influence Registration Scheme since 1 July 2025, one of two states so designated alongside Russia. In July 2026 the UK designated the IRGC under the new National Security (State Threats) Act, and in October it sanctioned the head of IRGC counter-espionage after the Prime Minister attributed the RAF Fairford plot to the IRGC. The national terrorism threat level was raised to severe in April 2026, with the official notice citing a backdrop of “increased state-linked physical threats”.",
    sources: [
      {
        label: "The Independent via AOL, UK proscribes Iran's IRGC as national security threat",
        url: "https://www.aol.com/articles/uk-proscribes-iran-irgc-terror-113551000.html",
        date: "2026-07-13",
      },
      {
        label: "The National, Burnham challenged over IRGC after airbase plot",
        url: "https://www.thenationalnews.com/news/uk/2026/10/12/iran-smells-weakness-burnham-challenged-over-irgc-after-airbase-plot/",
        date: "2026-10-12",
      },
      {
        label: "GOV.UK, UK national threat level raised to severe",
        url: "https://www.gov.uk/government/news/uk-national-threat-level-raised-to-severe",
        date: "2026-05-01",
      },
FIRS_ENHANCED
    ],
  },
  {
    factor: "direction",
    score: 70,
    evidence:
      "MI5 said in October 2026 that Iran, like Russia, was “attempting to expand their hybrid campaign” in Britain, with more than fifty Iran-linked arrests in twelve months and a shift towards harder targets such as military sites. In December police described a “sustained increase” in Iran-related investigations since 2022, and the government blamed Iranian state actors for a cyber attack that disrupted a UK company. The regional war that drives it has not ended: a June ceasefire collapsed in July, and indirect talks between the US and Iran had produced no agreement by December. Held below Russia because a negotiating track remains open.",
    sources: [
      {
        label: "Iran International, Iran tops UK counter-terror police's national security caseload",
        url: "https://www.iranintl.com/en/202612091472",
        date: "2026-12-09",
      },
      {
        label: "Reuters via Yahoo News, Britain says Iran highly likely behind cyberattack on UK company",
        url: "https://www.yahoo.com/news/articles/uk-security-minister-says-iran-094042845.html",
        date: "2026-12-09",
      },
      {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
      {
        label: "Al Jazeera, Iran pushing accelerated plan for ceasefire talks with US",
        url: "https://www.aljazeera.com/news/2026/11/2/iran-pushing-accelerated-plan-for-ceasefire-talks-with-us",
        date: "2026-11-02",
      },
    ],
  },
];

/**
 * Every change to a score since the shared model was adopted, with the reason.
 *
 * This exists so that a score moving is visible rather than silent. Nothing
 * here is automated: coverage of a state can prompt a review, but only a person
 * changes a number, and the entry says who thought what and why.
 */
export const scoreChanges: Record<string, ScoreChange[]> = {
  russia: [
    {
      date: "2026-12-14",
      factor: "cyber",
      from: 58,
      to: 68,
      reason:
        "The government attributed a June attack on Britain's energy sector to Russia's FSB, calling it the first known offensive cyber attack by the Russian state against the UK. When this score last moved, the named target was Poland's grid; now it is ours. The impact was limited and supplies were never at risk, which is why it does not go higher.",
      source: {
        label: "GOV.UK, UK sanctions Russian spies behind cyber-attack on Britain",
        url: "https://www.gov.uk/government/news/uk-sanctions-russian-spies-behind-cyber-attack-on-britain",
        date: "2026-12-14",
      },
    },
    {
      date: "2026-12-14",
      factor: "direction",
      from: 70,
      to: 78,
      reason:
        "MI5, MI6 and the Joint Intelligence Committee have now each said in public that Russia's activity against Europe is escalating, and the committee expects more of it in 2027. It stops short of 80 because the same assessment says Russia almost certainly does not want war with NATO.",
      source: {
        label: "AP via ABC News, Russia likely to escalate attacks on Ukraine, avoid war with NATO: UK intelligence",
        url: "https://abcnews.com/International/wireStory/russia-escalate-attacks-ukraine-avoid-war-nato-uk-138898979",
        date: "2026-12-14",
      },
    },
    {
      date: "2026-12-14",
      factor: "designation",
      from: 74,
      to: 77,
      reason:
        "The Prime Minister publicly blamed and sanctioned an FSB unit, and the Ministry of Defence published a declassified assessment of Russia's intentions. A small rise, because Russia was already on the enhanced tier and no national threat level has been raised on its account.",
      source: {
        label: "GOV.UK, UK sanctions Russian spies behind cyber-attack on Britain",
        url: "https://www.gov.uk/government/news/uk-sanctions-russian-spies-behind-cyber-attack-on-britain",
        date: "2026-12-14",
      },
    },
    {
      date: "2026-12-06",
      factor: "uk-soil",
      from: 48,
      to: 52,
      reason:
        "A Swindon man was charged in September with preparing sabotage against drone factories for a group run by Russian military intelligence, and in November MI5's protective security authority and the MOD warned of increased Russian sabotage attempts against defence suppliers. A small move: the charge is untested and nothing in Britain was damaged.",
      source: {
        label: "CPS, Man charged with assisting GRU Volunteer Corps",
        url: "https://www.cps.gov.uk/national-news/news/man-charged-assisting-gru-volunteer-corps",
        date: "2026-09-09",
      },
    },
    {
      date: "2026-12-06",
      factor: "institutions",
      from: 35,
      to: 38,
      reason:
        "Two National Security Act cases this autumn allege Russia-linked espionage from inside military establishments in Britain: a Royal Navy intelligence rating charged in October, and a US soldier at a NATO headquarters in Gloucestershire arrested in November. Both are allegations, so the move is small.",
      source: {
        label: "AP via KSAT, Royal Navy sailor appears in court on charges of spying for Russia",
        url: "https://www.ksat.com/news/world/2026/10/08/royal-navy-sailor-appears-in-court-on-charges-of-spying-for-russia/",
        date: "2026-10-08",
      },
    },
    {
      date: "2026-08-29",
      factor: "military",
      from: 52,
      to: 64,
      reason:
        "Russia threatened to strike UK military targets inside and outside Ukraine, after Britain declassified Storm Shadow component designs for Ukrainian production. Moved well short of the top of the band because this is declared posture, not action: nothing has been struck, and scoring a threat as though it were an attack is what discredits an index.",
      source: {
      label: "Al Jazeera, Russia warns it could target UK in response to Kyiv firing British missiles",
      url: "https://www.aljazeera.com/news/2026/8/27/russia-warns-it-could-target-uk-in-response-to-kyiv-firing-british-missiles",
      date: "2026-08-27",
    },
    },
    {
      date: "2026-08-29",
      factor: "direction",
      from: 55,
      to: 70,
      reason:
        "The August escalation is one-directional: an explicit threat against UK military targets, Britain told it is one step from legal complicity, and warnings of catastrophic consequences.",
      source: {
      label: "Al Jazeera, Russia warns it could target UK in response to Kyiv firing British missiles",
      url: "https://www.aljazeera.com/news/2026/8/27/russia-warns-it-could-target-uk-in-response-to-kyiv-firing-british-missiles",
      date: "2026-08-27",
    },
    },
    {
      date: "2026-08-29",
      factor: "designation",
      from: 68,
      to: 74,
      reason:
        "The UK designated 24 individuals and entities over Russian cyber operations in July, alongside the EU's largest round of individual designations since 2022. Official posture hardened materially.",
      source: {
      label: "Help Net Security, EU and UK blacklist Russia's cyber operators",
      url: "https://www.helpnetsecurity.com/2026/07/13/eu-uk-russia-cyber-activity-sanctions/",
      date: "2026-07-13",
    },
    },
    {
      date: "2026-08-29",
      factor: "cyber",
      from: 50,
      to: 58,
      reason:
        "Activity through 2026 has been attributed on the record rather than inferred, including UK sanctions on 24 people and organisations, and the naming of the FSB's Centre 16 over an attack on Poland's power grid.",
      source: {
      label: "Help Net Security, EU and UK blacklist Russia's cyber operators",
      url: "https://www.helpnetsecurity.com/2026/07/13/eu-uk-russia-cyber-activity-sanctions/",
      date: "2026-07-13",
    },
    },
  ],
  china: [
    {
      date: "2026-12-06",
      factor: "uk-soil",
      from: 22,
      to: 28,
      reason:
        "Two men were convicted in May of targeting Hong Kong exiles in Britain for a foreign intelligence service, which MI5 counts as the first China-connected national security convictions, and in December the government summoned China's ambassador over embassy staff allegedly carrying stun weapons near protesters. The old evidence said we held nothing on this question; that was no longer true.",
      source: {
        label: "Counter Terrorism Policing, Two men jailed for Hong Kong spying offences",
        url: "https://www.counterterrorism.police.uk/news/two-men-jailed-for-hong-kong-spying-offences/",
        date: "2026-06-18",
      },
    },
    {
      date: "2026-12-06",
      factor: "institutions",
      from: 60,
      to: 64,
      reason:
        "MI5's second formal espionage alert in under a year named a body funded by China's Ministry of State Security that has drawn in more than 100 UK-linked academics, and the Security Minister wrote to every university head.",
      source: {
        label: "MI5, MI5 issues Espionage Alert: CGTRI",
        url: "https://www.mi5.gov.uk/mi5-issues-espionage-alert-cgtri",
        date: "2026-09-30",
      },
    },
    {
      date: "2026-12-06",
      factor: "designation",
      from: 30,
      to: 33,
      reason:
        "Two formal, public actions against Chinese state conduct since September: the MI5 alert with ministerial follow-up, and the ambassador summoned. A small rise only, because the sharpest signal, the enhanced tier of the Foreign Influence Registration Scheme, is still withheld.",
      source: {
        label: "AP via Yahoo News, UK summons China's ambassador over alleged use of stun weapon by embassy guards",
        url: "https://ca.news.yahoo.com/uk-summons-chinas-ambassador-over-151456735.html",
        date: "2026-12-01",
      },
    },
  ],
  iran: [
    {
      date: "2026-12-14",
      factor: "cyber",
      from: 42,
      to: 50,
      reason:
        "We had left out a July attack on UK industry because nobody official had blamed Iran. On 9 December the Security Minister did, saying Iranian state actors were highly likely behind an attack that disrupted a UK company.",
      source: {
        label: "Reuters via Yahoo News, Britain says Iran highly likely behind cyberattack on UK company",
        url: "https://www.yahoo.com/news/articles/uk-security-minister-says-iran-094042845.html",
        date: "2026-12-09",
      },
    },
    {
      date: "2026-12-14",
      factor: "direction",
      from: 66,
      to: 70,
      reason:
        "Police said in December that Iran is now the largest part of their national security casework, after a sustained increase since 2022. Kept below Russia because a negotiating track remains open.",
      source: {
        label: "Iran International, Iran tops UK counter-terror police's national security caseload",
        url: "https://www.iranintl.com/en/202612091472",
        date: "2026-12-09",
      },
    },
    {
      date: "2026-12-14",
      factor: "institutions",
      from: 30,
      to: 33,
      reason:
        "A man was charged with carrying out surveillance of Foreign Office staff for Iran, and Iran's ambassador was summoned. It is an untested charge, so the move is small.",
      source: {
        label: "GOV.UK, Foreign Secretary statement on an individual charged for surveillance of FCDO staff in the UK",
        url: "https://www.gov.uk/government/news/foreign-secretary-statement-on-an-individual-charged-for-surveillance-of-fcdo-staff-in-the-uk",
        date: "2026-12-09",
      },
    },
    {
      date: "2026-12-14",
      factor: "uk-soil",
      from: 74,
      to: 76,
      reason:
        "Two men were convicted in November of spying for Iran on journalists and others in Britain, one of them also of planning a violent attack. That is a jury's verdict rather than an allegation.",
      source: {
        label: "Al Jazeera, UK court finds two Iranian men guilty of spying for Iran",
        url: "https://www.aljazeera.com/news/2026/11/12/uk-court-finds-two-iranian-men-guilty-of-spying-for-iran",
        date: "2026-11-12",
      },
    },
    {
      date: "2026-12-06",
      factor: "uk-soil",
      from: 65,
      to: 74,
      reason:
        "The Prime Minister attributed the disrupted plot against RAF Fairford to the IRGC in October, the government had attributed the spring arson campaign against Jewish sites to IRGC officers in July, and MI5 reports more than fifty Iran-linked arrests in a year. Held short of the top of the band because the plots were disrupted and the Fairford charges are untested.",
      source: {
        label: "The National, Burnham challenged over IRGC after airbase plot",
        url: "https://www.thenationalnews.com/news/uk/2026/10/12/iran-smells-weakness-burnham-challenged-over-irgc-after-airbase-plot/",
        date: "2026-10-12",
      },
    },
    {
      date: "2026-12-06",
      factor: "cyber",
      from: 38,
      to: 42,
      reason:
        "The NCSC formally attributed a spyware campaign against people in the UK to Iranian state actors. The reported generator attack is not officially attributed and is not the basis for this move.",
      source: {
        label: "NCSC, UK and allies expose spyware used by Iranian state actors to target dissidents, activists and journalists",
        url: "https://www.ncsc.gov.uk/news/uk-allies-expose-spyware-iranian-state-actors-target-dissidents-activists-journalists",
        date: "2026-09-15",
      },
    },
    {
      date: "2026-12-06",
      factor: "military",
      from: 12,
      to: 24,
      reason:
        "The IRGC named RAF Fairford a legitimate target in July, and Iran designated the Royal Navy and RAF terrorist organisations in November. Declared posture, not military action: there is still no Iranian activity in UK waters or airspace, which keeps the score far below Russia's.",
      source: {
        label: "Irish News (PA), Streeting condemns Iran for labelling RAF and Royal Navy terrorist organisations",
        url: "https://www.irishnews.com/news/uk/streeting-condemns-iran-for-labelling-raf-and-royal-navy-terrorist-organisations-OD2YPD2CYJK6DEIOUX7ETUTPVE/",
        date: "2026-11-02",
      },
    },
    {
      date: "2026-12-06",
      factor: "designation",
      from: 70,
      to: 75,
      reason:
        "The UK designated the IRGC under the new state-threats law in July and sanctioned the head of IRGC counter-espionage in October. The old evidence called 70 the highest score short of a raised national threat level; the level was raised in April, with state-linked threats cited in the official notice.",
      source: {
        label: "The Independent via AOL, UK proscribes Iran's IRGC as national security threat",
        url: "https://www.aol.com/articles/uk-proscribes-iran-irgc-terror-113551000.html",
        date: "2026-07-13",
      },
    },
    {
      date: "2026-12-06",
      factor: "direction",
      from: 52,
      to: 66,
      reason:
        "MI5 now says Iran is expanding its campaign in Britain, where the old evidence said the plot tempo had not stepped up. Kept below Russia because a negotiating track remains open.",
      source: {
        label: "MI5, Director General's annual threat update",
        url: "https://www.mi5.gov.uk/mi5-director-general-delivers-annual-threat-update",
        date: "2026-10-13",
      },
    },
  ],
  nato: [
    {
      date: "2026-12-14",
      factor: { name: "Alliance cohesion" },
      from: 50,
      to: 45,
      reason:
        "On 7 December the US President said a budget dispute in Congress could force him to move American troops out of Europe. The dispute was settled four days later, but a threat to the alliance's main force over domestic politics is new, and the US review of its forces in Europe has missed its provisional deadline.",
      source: {
        label: "Reuters via CBC, Trump administration ready to halt Ukraine intelligence support, move troops from Europe if shutdown occurs",
        url: "https://www.cbc.ca/news/world/us-defence-memo-shutdown-ukraine-war-9.7452167",
        date: "2026-12-08",
      },
    },
    {
      date: "2026-12-14",
      factor: { name: "Operational contribution" },
      from: 75,
      to: 70,
      reason:
        "A cross-party group of MPs and peers reported that only around half the RAF's fighter jets are ready to fly and that the UK could not send an armoured battlegroup of 1,000 troops at pace. The government points to troops in Estonia and a brigade at high readiness, so the score stays in the upper range.",
      source: {
        label: "LBC, Britain 'will not be ready for war in 1,000 days', MPs and peers warn",
        url: "https://www.lbc.co.uk/article/wes-streeting-war-britain-russia-fail-1000-days-mp-5HjdpNK_2/",
        date: "2026-12-14",
      },
    },
  ],
};

export const READINGS_BY_SLUG: Record<string, Reading[]> = {
  russia: russiaReadings,
  china: chinaReadings,
  iran: iranReadings,
};

/** Factors carrying no evidence at all, for the honesty note on the page. */
export function gapsIn(readings: Reading[]): FactorId[] {
  return readings.filter((r) => !r.sources.length).map((r) => r.factor);
}
