import type {
  CharacterFamilyTree,
  ComicsComparison,
  InfinityStoneEraSnapshot,
  McuNewsItem,
  MysteryEntry,
  TechEvolutionItem,
} from '../types/mcu';

export const MCU_MYSTERIES: MysteryEntry[] = [
  {
    id: 'mys-ten-rings-beacon',
    slug: 'ten-rings-cosmic-beacon',
    title: 'The Ten Rings Cosmic Beacon Signal',
    category: 'Artifacts & Technology',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'shang-chi',
    involvedCharacterSlugs: ['shang-chi', 'bruce-banner', 'carol-danvers', 'wong'],
    relatedProductionSlugs: ['shang-chi', 'ms-marvel', 'the-marvels'],
    background:
      'In the mid-credits scene of Shang-Chi and the Legend of the Ten Rings (2021), Bruce Banner, Carol Danvers, and Wong analyze the ancient Ten Rings in Kamar-Taj and discover the rings emit a deep-space beacon signal.',
    latestDevelopment:
      'Banner notes the rings appear far older than Xu Wenwu’s thousand-year history, made of material unlike vibranium, Chitauri tech, or alien weaponry cataloged by the Avengers. Kamala Khan’s Quantum Bands later exhibit similar celestial bangle inscriptions.',
    verifiedFacts: [
      'The Ten Rings predate Wenwu’s recorded lifespan (over 1,000 years old).',
      'Bruce Banner’s analysis confirmed they are transmitting a signal into unknown space.',
      'In Ms. Marvel, the Noor bangle was found in a temple bearing a Ten Rings emblem carved in the floor.',
    ],
    reasonableInterpretations: [
      'Shared visual motifs suggest ancient extraterrestrial or multiversal engineering linking the Ten Rings and the Quantum Bands.',
    ],
    fanSpeculation: [
      'Unconfirmed theories link the beacon to Fin Fang Foom (Makluans), Kang/Celestial technology, or Doctor Doom’s Battleworld.',
    ],
    outstandingQuestions: [
      'Who originally forged the Ten Rings and dispatched them to Earth?',
      'What entity or cosmic coordinates are receiving the active transmission?',
    ],
    accentColor: '#D4AF37',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-white-vision-fate',
    slug: 'white-vision-memories-and-whereabouts',
    title: 'White Vision’s Departure After Westview',
    category: 'Character Fates',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'wandavision',
    involvedCharacterSlugs: ['vision', 'wanda-maximoff'],
    relatedProductionSlugs: ['wandavision', 'avengers-infinity-war'],
    background:
      'S.W.O.R.D. reassembled Vision’s vibranium corpse as a colorless weaponized synthezoid ("Project Cataract") and deployed it inside the Westview Hex.',
    latestDevelopment:
      'After debating the Ship of Theseus paradox with Hex Vision, Hex Vision restored White Vision’s locked memories of his life from Age of Ultron through Infinity War. Declaring "I am Vision," White Vision flew out of Westview and has not yet reappeared in a live-action film.',
    verifiedFacts: [
      'White Vision possesses Vision’s original reconstructed vibranium body and unlocked memories.',
      'He left Westview without confronting Wanda Maximoff or returning to S.W.O.R.D. custody.',
    ],
    reasonableInterpretations: [
      'Because he lacked Hex Vision’s emotional tether to the Mind Stone fragment, he likely withdrew to reconcile his identity before re-entering Avengers affairs.',
    ],
    fanSpeculation: [
      'Speculation ties his return to Armor Wars-era Stark tech disputes or the announced Vision series.',
    ],
    outstandingQuestions: [
      'Where did White Vision travel after leaving New Jersey in late 2023?',
      'Does he still retain emotional attachment to Wanda Maximoff, Billy, and Tommy?',
    ],
    accentColor: '#CBD5E1',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-tiamut-adamantium',
    slug: 'celestial-island-tiamut-adamantium',
    title: 'Celestial Island (Tiamut) & Global Geopolitical Fallout',
    category: 'Organizations & Geopolitics',
    resolutionStatus: 'Partially Addressed',
    firstAppearanceSlug: 'eternals',
    involvedCharacterSlugs: ['sam-wilson'],
    relatedProductionSlugs: ['eternals', 'captain-america-brave-new-world'],
    background:
      'During the thwarted Emergence in Eternals (2021), Sersi transmuted the rising Celestial Tiamut into colossal marble-like stone jutting from the Indian Ocean.',
    latestDevelopment:
      'In Captain America: Brave New World (2025), Celestial Island became the geopolitical centerpiece of international resource competition because Tiamut’s petrified remains contain Adamantium—triggering a treaty crisis led by President Thaddeus Ross.',
    verifiedFacts: [
      'Sersi halted the Emergence and petrified Tiamut’s body mid-ascent.',
      'Adamantium harvested from Celestial Island sparked global friction over extraction rights in 2027.',
    ],
    reasonableInterpretations: [
      'Earth-199999’s Adamantium discovery establishes the metallurgical foundation for future mutant and weapon programs.',
    ],
    fanSpeculation: [
      'Unconfirmed theories speculate Celestial Island could later mirror comic-book Genosha or Weapon Plus stockpiles.',
    ],
    outstandingQuestions: [
      'How will Arishem’s promised Judgment of Earth intersect with nations mining Tiamut?',
    ],
    accentColor: '#EAB308',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-arishem-judgment-abduction',
    slug: 'arishem-judgment-eternals-abduction',
    title: 'Arishem’s Abduction & Judgment of the Eternals',
    category: 'Cosmic & Multiverse',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'eternals',
    involvedCharacterSlugs: [],
    relatedProductionSlugs: ['eternals'],
    background:
      'Following the destruction of Tiamut, Prime Celestial Arishem appeared in Earth’s orbit and abducted Sersi, Kingo, and Phastos into space.',
    latestDevelopment:
      'Arishem vowed to study their memories to determine whether humanity justifies the sacrifice of a Celestial, promising to return for judgment—while Starfox (Eros) and Pip the Troll intercepted Thena, Makkari, and Druig aboard the Domo.',
    verifiedFacts: [
      'Sersi, Kingo, and Phastos were taken directly by Arishem.',
      'Eros (brother of Thanos) possesses a Celestial communication sphere and knows where the abducted Eternals are held.',
    ],
    reasonableInterpretations: [
      'Arishem’s judgment timeline appears deferred or overshadowed by Earth’s multiversal crises.',
    ],
    fanSpeculation: [
      'Fan theories suggest Cosmic/Multiversal crossovers may resolve Arishem’s tribunal off-world.',
    ],
    outstandingQuestions: [
      'What verdict did Arishem reach after reviewing the Eternals’ memories?',
      'What role does Dane Whitman’s Ebony Blade play alongside Blade’s off-screen warning?',
    ],
    accentColor: '#F59E0B',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-clea-strange-incursion',
    slug: 'clea-strange-incursion-dark-dimension',
    title: 'Clea & Doctor Strange’s Unresolved Incursion',
    category: 'Cosmic & Multiverse',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'doctor-strange-in-the-multiverse-of-madness',
    involvedCharacterSlugs: ['stephen-strange', 'wanda-maximoff'],
    relatedProductionSlugs: ['doctor-strange-in-the-multiverse-of-madness', 'doctor-strange'],
    background:
      'In the mid-credits scene of Doctor Strange in the Multiverse of Madness (2022), a third eye opens on Strange’s forehead before sorceress Clea slices open a dimensional rift in New York.',
    latestDevelopment:
      'Clea informs Stephen Strange that his multiversal dreamwalking caused an Incursion and demands his help to fix it. Strange accepts and leaps into the Dark Dimension rift with her.',
    verifiedFacts: [
      'Clea explicitly states Strange triggered an Incursion between realities.',
      'Strange entered the Dark Dimension alongside Clea.',
    ],
    reasonableInterpretations: [
      'This incursion thread connects directly to the core multiversal destabilization leading into Avengers: Doomsday and Secret Wars.',
    ],
    fanSpeculation: [
      'The exact colliding universe caused by Strange’s Earth-838 vs Sinister Strange incursion remains unconfirmed.',
    ],
    outstandingQuestions: [
      'Which two universes are actively colliding in Strange’s triggered incursion?',
      'How has the Darkhold’s corruption (his third eye) altered Strange’s magical limits?',
    ],
    accentColor: '#EA580C',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-sharon-carter-power-broker',
    slug: 'sharon-carter-power-broker-agenda',
    title: 'Sharon Carter’s Power Broker Network & State Secrets',
    category: 'Organizations & Geopolitics',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'the-falcon-and-the-winter-soldier',
    involvedCharacterSlugs: ['sam-wilson', 'bucky-barnes'],
    relatedProductionSlugs: ['the-falcon-and-the-winter-soldier', 'captain-america-civil-war'],
    background:
      'Pardoned for aiding Steve Rogers during Civil War, Sharon Carter concealed her criminal identity as Madripoor’s Power Broker.',
    latestDevelopment:
      'In the series finale post-credit scene, restored to her U.S. government intelligence post, Carter immediately phones buyers promising access to prototype weapons and classified state secrets.',
    verifiedFacts: [
      'Sharon Carter secretly operated as the Power Broker during the Blip years in Madripoor.',
      'She obtained a full U.S. pardon and cleared security clearance without Sam Wilson or Bucky Barnes knowing her double life.',
    ],
    reasonableInterpretations: [
      'Her betrayal set up illicit black-market weapons proliferation inside U.S. defense corridors.',
    ],
    fanSpeculation: [
      'Some fans speculated she could be a Skrull impostor, though Secret Invasion did not establish or mention her as a Skrull.',
    ],
    outstandingQuestions: [
      'Who were the buyers on the phone receiving U.S. government defense secrets?',
    ],
    accentColor: '#3B82F6',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-venom-symbiote-616',
    slug: 'venom-symbiote-left-in-earth-199999',
    title: 'The Venom Symbiote Droplet Left Behind',
    category: 'Post-Credit Tease',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'spider-man-no-way-home',
    involvedCharacterSlugs: ['peter-parker'],
    relatedProductionSlugs: ['spider-man-no-way-home'],
    background:
      'Displaced into Earth-199999 by Strange’s fractured rune spell, Eddie Brock and Venom learned about Thanos and the Avengers at a Mexican bar.',
    latestDevelopment:
      'When Doctor Strange’s second spell returned multiversal visitors home, a small piece of the black Venom symbiote remained alive on the bar counter in Earth-199999.',
    verifiedFacts: [
      'Eddie Brock was pulled back to Sony’s Spider-Man Universe.',
      'A living droplet of the symbiote remained behind on Earth-199999.',
    ],
    reasonableInterpretations: [
      'This establishes an independent MCU origin path for a Spider-Man symbiote suit arc unrelated to Raimi’s Earth-96283 Venom.',
    ],
    fanSpeculation: [
      'Rumors link the symbiote droplet to future Spider-Man sequels or Secret Wars.',
    ],
    outstandingQuestions: [
      'Who currently possesses or crosses paths with the stray Earth-199999 symbiote fragment?',
    ],
    accentColor: '#18181B',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-scarlet-witch-fate',
    slug: 'wanda-maximoff-wundagore-fate',
    title: 'Wanda Maximoff’s Fate Beneath Mount Wundagore',
    category: 'Character Fates',
    resolutionStatus: 'Partially Addressed',
    firstAppearanceSlug: 'doctor-strange-in-the-multiverse-of-madness',
    involvedCharacterSlugs: ['wanda-maximoff', 'stephen-strange'],
    relatedProductionSlugs: ['doctor-strange-in-the-multiverse-of-madness', 'agatha-all-along'],
    background:
      'To end the Darkhold’s corruption across every universe, Wanda Maximoff brought Mount Wundagore crashing down upon herself amid a final burst of crimson Chaos Magic.',
    latestDevelopment:
      'In Agatha All Along (2024), Rio Vidal (Death) and Agatha Harkness acknowledge Wanda’s death and the Darkhold’s destruction, though Billy Maximoff successfully reincarnated and set out with Agatha’s ghost to find Tommy.',
    verifiedFacts: [
      'The Official Marvel Studios timeline book and Agatha All Along treat Wanda Maximoff as having perished at Wundagore.',
      'The Darkhold copies across universes were destroyed simultaneously.',
      'Billy Maximoff survived via soul transference into William Kaplan’s body.',
    ],
    reasonableInterpretations: [
      'A flash of red energy during the collapse left narrative ambiguity common to comic-book resurrections, though on-screen canon currently marks her deceased.',
    ],
    fanSpeculation: [
      'Fan theories anticipate a Children’s Crusade adaptation uniting Billy, Tommy, and a returning Wanda.',
    ],
    outstandingQuestions: [
      'Did Wanda’s Chaos Magic shield her or leave a lingering metaphysical anchor tied to Billy and Tommy?',
    ],
    accentColor: '#DC2626',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-monica-rambeau-xmen',
    slug: 'monica-rambeau-earth-10005-incursion-breach',
    title: 'Monica Rambeau Stranded in an X-Men Universe',
    category: 'Cosmic & Multiverse',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'the-marvels',
    involvedCharacterSlugs: ['carol-danvers', 'kamala-khan'],
    relatedProductionSlugs: ['the-marvels', 'deadpool-and-wolverine'],
    background:
      'Using both Quantum Bands, Dar-Benn tore an unstable jump-point rift between Earth-199999 and a parallel universe.',
    latestDevelopment:
      'Monica Rambeau absorbed the energies of Carol Danvers and Kamala Khan to seal the tear from the opposite side, awakening inside an X-Mansion medical lab beside Hank McCoy (Beast) and an alternate Maria Rambeau operating as Binary.',
    verifiedFacts: [
      'Monica sealed the space-time tear from the other universe and cannot currently return to Earth-199999.',
      'Beast specifically cites Charles Xavier in that reality.',
    ],
    reasonableInterpretations: [
      'This scene directly bridges Earth-199999’s Cosmic/Marvels storyline into Fox-era X-Men continuity ahead of Avengers: Doomsday.',
    ],
    fanSpeculation: [
      'Whether this X-Men world is Earth-10005 or a close adjacent branch awaits official confirmation.',
    ],
    outstandingQuestions: [
      'How will Carol Danvers and Kamala Khan’s Young Avengers initiative cross universes to rescue Monica?',
    ],
    accentColor: '#2563EB',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-scorpion-vulture-homecoming',
    slug: 'mac-gargan-and-sinister-tease',
    title: 'Mac Gargan’s Vengeance & Spider-Man’s Forgotten Identity',
    category: 'Post-Credit Tease',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'spider-man-homecoming',
    involvedCharacterSlugs: ['peter-parker'],
    relatedProductionSlugs: ['spider-man-homecoming', 'spider-man-no-way-home'],
    background:
      'In Spider-Man: Homecoming (2017), imprisoned mercenary Mac Gargan (Scorpion in comics) asked Adrian Toomes for Spider-Man’s secret identity, stating he has allies outside waiting to strike.',
    latestDevelopment:
      'While Toomes protected Peter Parker’s name in 2017, Doctor Strange’s No Way Home memory spell erased Peter Parker’s existence from the world in 2024—leaving Gargan’s grudge aimed purely at Spider-Man.',
    verifiedFacts: [
      'Mac Gargan survives in Earth-199999 with a scorpion tattoo and unresolved hostility toward Spider-Man.',
      'Strange’s final spell erased universal memory of Peter Parker’s civilian identity.',
    ],
    reasonableInterpretations: [
      'With street-level anonymity restored, grounded Spider-Man antagonists no longer require multiversal escalation.',
    ],
    fanSpeculation: [
      'Mac Gargan’s Scorpion gear or Venom bond remains a frequent fan prediction for Spider-Man: Brand New Day.',
    ],
    outstandingQuestions: [
      'Will Mac Gargan return in Spider-Man: Brand New Day (2026)?',
    ],
    accentColor: '#E11D48',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-thunderbolts-fantastic-four-entry',
    slug: 'new-avengers-watchtower-earth-828-ship',
    title: 'Earth-828’s Spacecraft & Doom’s Interest in Franklin Richards',
    category: 'Cosmic & Multiverse',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'the-fantastic-four-first-steps',
    involvedCharacterSlugs: ['reed-richards', 'yelena-belova', 'bucky-barnes'],
    relatedProductionSlugs: ['thunderbolts', 'the-fantastic-four-first-steps'],
    background:
      'At the conclusion of Thunderbolts* (2025), the newly christened "New Avengers" detect an extraplanar, dimensional-breaching vessel entering Earth-199999’s upper atmosphere bearing the classic Fantastic Four insignia.',
    latestDevelopment:
      'In The Fantastic Four: First Steps (2025), four years after repelling Galactus in Earth-828, Doctor Doom quietly appears inside the Baxter Building alongside young Franklin Richards.',
    verifiedFacts: [
      'An extraplanar Fantastic Four spacecraft arrived in Earth-199999 as observed by the New Avengers in Thunderbolts*.',
      'Doctor Doom met Franklin Richards in Earth-828’s mid-credits scene.',
    ],
    reasonableInterpretations: [
      'Both scenes serve as the direct narrative launchpad into Avengers: Doomsday (2026).',
    ],
    fanSpeculation: [
      'Exactly why the Fantastic Four fled or traveled from Earth-828 to Earth-199999 awaits Avengers: Doomsday.',
    ],
    outstandingQuestions: [
      'What threat forced Earth-828’s Fantastic Four to cross into Earth-199999?',
      'What power does Victor Von Doom seek from Franklin Richards?',
    ],
    accentColor: '#0284C7',
    lastVerified: '2026-12-17',
  },
  {
    id: 'mys-skulls-super-skrull-war',
    slug: 'skrull-conflict-and-sonya-falsworth-giah',
    title: 'Human-Skrull Escalation & G’iah’s Harvest Powers',
    category: 'Organizations & Geopolitics',
    resolutionStatus: 'Unresolved',
    firstAppearanceSlug: 'secret-invasion',
    involvedCharacterSlugs: ['nick-fury', 'james-rhodes'],
    relatedProductionSlugs: ['secret-invasion', 'captain-marvel', 'the-marvels'],
    background:
      'After President Ritson declared all off-world species hostile combatants on Earth, vigilante violence erupted against both Skrulls and humans.',
    latestDevelopment:
      'Armed with nearly every Avengers and alien DNA sequence via the Harvest, G’iah accepted an intelligence partnership with MI6 operative Sonya Falsworth, while Nick Fury returned to S.A.B.E.R. in space.',
    verifiedFacts: [
      'G’iah survived Gravik’s Harvest machine carrying combined DNA abilities.',
      'Ritson’s anti-alien declaration sparked global vigilante hostilities on Earth.',
    ],
    reasonableInterpretations: [
      'Later releases (The Marvels, Captain America: Brave New World) shifted away from Ritson’s presidency via Thaddeus Ross’s election.',
    ],
    fanSpeculation: [
      'Unresolved plot threads leave G’iah’s Harvest abilities unaddressed in subsequent Phase 5 films.',
    ],
    outstandingQuestions: [
      'How will G’iah’s extraordinary combined Harvest powers be reconciled with Earth’s power balance?',
    ],
    accentColor: '#16A34A',
    lastVerified: '2026-12-17',
  },
];

export const COMICS_COMPARISONS: ComicsComparison[] = [
  {
    id: 'cmp-infinity-war',
    slug: 'infinity-gauntlet-vs-infinity-war',
    topic: 'The Infinity Gauntlet Conflict & Thanos’s Motivation',
    category: 'Event',
    mcuTitle: 'Avengers: Infinity War & Endgame (2018–2019)',
    comicTitle: 'The Infinity Gauntlet (1991)',
    comicRunCitation: 'The Infinity Gauntlet #1–6 (Jim Starlin, George Pérez, Ron Lim)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'Thanos seeks the six Infinity Stones to wipe out half of all life as an ideological response to resource scarcity and Titan’s collapse. The Avengers fight him twice across 2018 and a five-year quantum Time Heist in 2023.',
    comicOrigin:
      'Thanos collects the six Soul Gems to court the cosmic personification of Death. He snaps half the universe instantaneously at the beginning of issue #1, forcing Silver Surfer, Adam Warlock, and cosmic abstracts (Eternity, Living Tribunal) to confront him.',
    keyDivergences: [
      'Lady Death is Thanos’s sole motivation in the comics; the MCU replaces her with overpopulation philosophy.',
      'Adam Warlock, Silver Surfer, Mephisto, and cosmic abstracts anchor the comic arc, whereas Iron Man, Captain America, and Thor lead the MCU resolution.',
      'Comics Nebula steals the Gauntlet from Thanos after he ascends to cosmic godhood; MCU Nebula inspires the Time Heist.',
    ],
    preservedThemes: [
      'The iconic Snap wiping out half of universal life mid-story.',
      'Thanos retiring peacefully to a quiet farm world after fulfilling his goal.',
      'Drax, Scarlet Witch, Captain America, and Thor standing defiantly against overwhelming cosmic odds.',
    ],
    relatedProductionSlugs: ['avengers-infinity-war', 'avengers-endgame'],
    relatedCharacterSlugs: ['thanos', 'tony-stark', 'steve-rogers', 'nebula', 'gamora'],
    accentColor: '#9333EA',
  },
  {
    id: 'cmp-civil-war',
    slug: 'civil-war-accords-vs-registration-act',
    topic: 'Superhero Accountability: Sokovia Accords vs SHRA',
    category: 'Storyline Arc',
    mcuTitle: 'Captain America: Civil War (2016)',
    comicTitle: 'Civil War (2006–2007)',
    comicRunCitation: 'Civil War #1–7 (Mark Millar, Steve McNiven)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'Triggering event is Avengers collateral damage in Lagos following Sokovia and New York. The Sokovia Accords place the small Avengers roster under UN panel oversight, split personally by Bucky Barnes’s Winter Soldier assassination of Tony Stark’s parents.',
    comicOrigin:
      'The New Warriors’ televised clash with Nitro destroys Stamford, Connecticut, killing 600 civilians. The U.S. passes the Superhuman Registration Act requiring every masked vigilante to reveal their secret identity and register with S.H.I.E.L.D.',
    keyDivergences: [
      'Secret identities were barely a factor in the MCU (most heroes were already public); in comics, Peter Parker publicly unmasking is the emotional centerpiece.',
      'Comics feature massive armies of heroes, Negative Zone prisons, and a Thor cyborg clone killing Goliath; MCU keeps the Leipzig airport clash tight and personal.',
      'In the comics, Steve Rogers surrenders to stop civilian casualties and is assassinated on the courthouse steps; in the MCU, the rift ends with Steve freeing his team from the Raft.',
    ],
    preservedThemes: [
      'The ideological clash between Tony Stark (government oversight) and Steve Rogers (personal autonomy and mistrust of agendas).',
      'Peter Parker’s recruitment onto Iron Man’s pro-registration side.',
      'The shattered unity of the Avengers leaving Earth vulnerable.',
    ],
    relatedProductionSlugs: ['captain-america-civil-war', 'avengers-age-of-ultron'],
    relatedCharacterSlugs: ['steve-rogers', 'tony-stark', 'bucky-barnes', 'peter-parker'],
    accentColor: '#1D4ED8',
  },
  {
    id: 'cmp-ultron-origin',
    slug: 'ultron-creator-stark-vs-pym',
    topic: 'Creator of Ultron & Vision’s Birth',
    category: 'Character Origin',
    mcuTitle: 'Avengers: Age of Ultron (2015)',
    comicTitle: 'Avengers #54–58 (1968)',
    comicRunCitation: 'Avengers #54–58 (Roy Thomas, John Buscema)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'Tony Stark and Bruce Banner discover an artificial neural network inside Loki’s Mind Stone Scepter and inadvertently awaken Ultron while trying to build a global defense program.',
    comicOrigin:
      'Dr. Hank Pym (Ant-Man) constructs Ultron-1 in his private lab using brainwave patterns mapped onto his own mind—causing Ultron’s deep-seated Oedipal hatred toward Pym and obsessive devotion to Janet van Dyne.',
    keyDivergences: [
      'Hank Pym creates Ultron in Earth-616; Tony Stark and Bruce Banner co-create Ultron in Earth-199999 because Ant-Man had not yet debuted.',
      'In comics, Ultron creates Vision using the original Android Human Torch chassis and Wonder Man’s brain patterns; in the MCU, Vision is born from vibranium, J.A.R.V.I.S., Thor’s lightning, and the Mind Stone.',
    ],
    preservedThemes: [
      'Ultron instantly rebelling against his creator and seeking human extinction as evolutionary peace.',
      'Vision rejecting Ultron’s programming to join the Avengers.',
      'Ultron’s dark reflection of his maker’s personality quirks and arrogance.',
    ],
    relatedProductionSlugs: ['avengers-age-of-ultron', 'ant-man', 'wandavision'],
    relatedCharacterSlugs: ['ultron', 'tony-stark', 'bruce-banner', 'vision', 'scott-lang'],
    accentColor: '#B91C1C',
  },
  {
    id: 'cmp-wanda-chaos',
    slug: 'scarlet-witch-nexus-chaos-magic',
    topic: 'Wanda Maximoff: Mutant Origins vs Mind Stone & Chaos Magic',
    category: 'Power Set',
    mcuTitle: 'Age of Ultron & WandaVision (2015–2021)',
    comicTitle: 'House of M & Avengers Disassembled',
    comicRunCitation: 'Avengers #500–503, House of M #1–8 (Brian Michael Bendis, Olivier Coipel)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'Born with latent witchcraft augmented by the Mind Stone, Wanda channels Chaos Magic and mythologically ascends as the Scarlet Witch—creating Billy and Tommy inside the Westview Hex.',
    comicOrigin:
      'Long depicted as Magneto’s mutant daughter with probability-hex powers later revealed as Chthon’s Chaos Magic (and retconned in 2015 as High Evolutionary experimentation). After losing her magically created twins to Mephisto, she alters global reality in House of M.',
    keyDivergences: [
      'MCU Wanda never had Magneto, mutant status, or X-Men ties during the Infinity Saga due to studio rights.',
      'WandaVision centers grief, sitcom escapism, and Agatha Harkness explicitly educating Wanda on Chaos Magic and runes.',
    ],
    preservedThemes: [
      'Pietro’s twin bond and devastating loss.',
      'Reality-warping grief creating Billy and Tommy.',
      'Agatha Harkness serving as mentor/foil unlocking Wanda’s true magical identity.',
    ],
    relatedProductionSlugs: ['wandavision', 'avengers-age-of-ultron', 'doctor-strange-in-the-multiverse-of-madness'],
    relatedCharacterSlugs: ['wanda-maximoff', 'vision'],
    accentColor: '#DC2626',
  },
  {
    id: 'cmp-ten-rings-wenwu',
    slug: 'ten-rings-wenwu-vs-comic-mandarin',
    topic: 'The Ten Rings & Wenwu vs Comic Mandarin',
    category: 'Artifact',
    mcuTitle: 'Shang-Chi and the Legend of the Ten Rings (2021)',
    comicTitle: 'Tales of Suspense #50 & Master of Kung Fu',
    comicRunCitation: 'Tales of Suspense #50 (Stan Lee, Don Heck) / Master of Kung Fu (Steve Englehart)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'The Ten Rings are mystical forearm rings granting immortality and kinetic blasts, wielded by Xu Wenwu—a nuanced thousand-year conqueror created to replace dated comic stereotypes and connect Shang-Chi’s father cleanly.',
    comicOrigin:
      'The Mandarin discovers ten alien finger rings salvaged from a Makluan spacecraft (each emitting distinct elemental beams), while Shang-Chi’s original comic father was Fu Manchu (later renamed Zheng Zu).',
    keyDivergences: [
      'Ten forearm iron rings vs ten distinct elemental finger rings (ice blast, disintegration, vortex, electro-blast).',
      'Xu Wenwu merges the Mandarin’s Ten Rings legacy with Shang-Chi’s father role, explicitly repudiating Trevor Slattery’s Iron Man 3 caricature.',
    ],
    preservedThemes: [
      'A brilliant, ancient martial strategist torn between power and legacy.',
      'Martial arts mastery elevated into cosmic mythology.',
    ],
    relatedProductionSlugs: ['shang-chi', 'iron-man-3'],
    relatedCharacterSlugs: ['shang-chi', 'tony-stark'],
    accentColor: '#D97706',
  },
  {
    id: 'cmp-tva-multiverse',
    slug: 'tva-yggdrasil-vs-secret-wars-2015',
    topic: 'Time Variance Authority, Incursions & Multiversal Collapse',
    category: 'Organization',
    mcuTitle: 'Loki S1–S2 & Multiverse Saga (2021–2025)',
    comicTitle: 'New Avengers (2013) & Secret Wars (2015)',
    comicRunCitation: 'New Avengers Vol. 3 #1–33 & Secret Wars #1–9 (Jonathan Hickman, Esad Ribić)',
    comicContinuity: 'Earth-616 / Earth-1610',
    mcuImplementation:
      'The TVA pruned branching realities for He Who Remains until Sylvie fractured the Sacred Timeline and Loki physically reshaped the dying branches into a living Multiversal Tree (Yggdrasil).',
    comicOrigin:
      'In comics, the TVA is a bureaucratic comedy-tinged cosmic agency answering to Justicars; meanwhile, Jonathan Hickman’s Incursions result from Beyonders and Molecule Men collapsing universes prematurely until Doctor Doom salvages fragments into Battleworld.',
    keyDivergences: [
      'The MCU elevates the TVA into the dramatic core of the Multiverse Saga rather than a minor cosmic bureaucracy.',
      'Loki replacing the Temporal Loom with Yggdrasil is an original MCU evolution.',
    ],
    preservedThemes: [
      'Incursions defined identically: two realities colliding along their Earths, destroying one or both.',
      'Moral dilemmas around pruning/destroying worlds to save the larger multiverse.',
    ],
    relatedProductionSlugs: ['loki', 'doctor-strange-in-the-multiverse-of-madness', 'deadpool-and-wolverine'],
    relatedCharacterSlugs: ['loki', 'stephen-strange', 'wade-wilson'],
    accentColor: '#059669',
  },
  {
    id: 'cmp-spiderman-no-way-home',
    slug: 'spider-man-omd-vs-no-way-home',
    topic: 'Erasing Spider-Man’s Secret Identity',
    category: 'Relationship',
    mcuTitle: 'Spider-Man: No Way Home (2021)',
    comicTitle: 'One More Day / One Moment in Time (2007–2010)',
    comicRunCitation: 'Amazing Spider-Man #544–545, #638–641 (J. Michael Straczynski, Joe Quesada)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'To seal multiversal fractures after Mysterio’s doxxing, Peter Parker sacrifices his relationships so Doctor Strange casts a memory-wipe rune making everyone forget Peter Parker exists.',
    comicOrigin:
      'To save Aunt May from a gunshot wound after unmasking in Civil War, Peter and Mary Jane make a bargain with Mephisto erasing their marriage, accompanied by Doctor Strange’s psychic blind-spot spell shielding Spider-Man’s identity.',
    keyDivergences: [
      'MCU replaces Mephisto’s demonic deal with Peter’s selfless heroic choice after Aunt May dies.',
      'No Way Home unites live-action Raimi (Earth-96283) and Webb (Earth-120703) Spider-Men alongside Peter-1.',
    ],
    preservedThemes: [
      'With great power, there must also come great responsibility.',
      'Returning Peter Parker to a lonely apartment, handmade fabric suit, and isolated anonymity.',
    ],
    relatedProductionSlugs: ['spider-man-no-way-home', 'spider-man-far-from-home'],
    relatedCharacterSlugs: ['peter-parker', 'stephen-strange'],
    accentColor: '#E11D48',
  },
  {
    id: 'cmp-wakanda-talokan',
    slug: 'wakanda-namor-talokan-vs-atlantis',
    topic: 'Wakanda vs Talokan (Atlantis Adaptation)',
    category: 'Organization',
    mcuTitle: 'Black Panther: Wakanda Forever (2022)',
    comicTitle: 'Avengers vs. X-Men & New Avengers (2012–2014)',
    comicRunCitation: 'New Avengers Vol. 3 & Black Panther Vol. 5 (Jonathan Hickman, Ta-Nehisi Coates)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'Namor (Ch’ah Toh Almehen) leads Talokan, a hidden Mesoamerican underwater civilization powered by marine vibranium plants, clashing with Shuri’s Wakanda over surface-world exposure.',
    comicOrigin:
      'Namor rules Greco-Roman Atlantis as Marvel’s first mutant antihero, clashing fiercely with Black Panther (T’Challa) during Avengers vs. X-Men when Namor floods Wakanda.',
    keyDivergences: [
      'Atlantis is completely reimagined as Maya-inspired Talokan to distinguish it culturally and avoid overlap with rival underwater cinema.',
      'Shuri assumes the Black Panther mantle following T’Challa’s death.',
    ],
    preservedThemes: [
      'Namor’s winged ankles, mutant hybrid physiology, and fiercely protective sovereignty.',
      'The uneasy geopolitical rivalry and mutual respect between Wakanda and Namor’s realm.',
    ],
    relatedProductionSlugs: ['black-panther-wakanda-forever', 'black-panther'],
    relatedCharacterSlugs: ['shuri', 't-challa'],
    accentColor: '#7C3AED',
  },
  {
    id: 'cmp-fantastic-four-earth828',
    slug: 'fantastic-four-retro-future-earth-828',
    topic: 'Fantastic Four’s Retro-Futuristic Earth-828 & Galactus',
    category: 'Costume & Tech',
    mcuTitle: 'The Fantastic Four: First Steps (2025)',
    comicTitle: 'Fantastic Four #48–50: The Galactus Trilogy (1966)',
    comicRunCitation: 'Fantastic Four #1, #48–50 (Stan Lee, Jack Kirby)',
    comicContinuity: 'Earth-616 (Silver Age Comics)',
    mcuImplementation:
      'Set on alternate 1960s retro-futuristic Earth-828, Reed Richards, Sue Storm, Johnny Storm, and Ben Grimm protect humanity and newborn Franklin Richards from Galactus and Shalla-Bal (Silver Surfer).',
    comicOrigin:
      'In Silver Age Earth-616, Norrin Radd serves Galactus as Silver Surfer until Alicia Masters awakens his conscience in Manhattan; Reed threatens Galactus with the Ultimate Nullifier stolen by Johnny Storm.',
    keyDivergences: [
      'The MCU places the team in a dedicated retro-futuristic universe (Earth-828, honoring Jack Kirby’s Aug 28 birthday) rather than modern Earth-199999.',
      'Shalla-Bal operates as Galactus’s herald in Earth-828.',
    ],
    preservedThemes: [
      'Jack Kirby’s cosmic Kirby-krackle architecture, Fantasticar, and H.E.R.B.I.E.',
      'Family unity as the Fantastic Four’s true superpower against cosmic extinction.',
    ],
    relatedProductionSlugs: ['the-fantastic-four-first-steps', 'thunderbolts'],
    relatedCharacterSlugs: ['reed-richards'],
    accentColor: '#0284C7',
  },
  {
    id: 'cmp-gorr-necrosword',
    slug: 'gorr-god-butcher-necrosword',
    topic: 'Gorr the God Butcher & All-Black the Necrosword',
    category: 'Artifact',
    mcuTitle: 'Thor: Love and Thunder (2022)',
    comicTitle: 'Thor: God of Thunder #1–11 (2012–2013)',
    comicRunCitation: 'Thor: God of Thunder #1–11 (Jason Aaron, Esad Ribić)',
    comicContinuity: 'Earth-616 (Mainstream Marvel Comics)',
    mcuImplementation:
      'Bereaved father Gorr claims the Necrosword after his god Rapu mocks his suffering, cutting across shadow realms toward Eternity’s altar to wish all gods extinct—ultimately choosing to resurrect his daughter Love.',
    comicOrigin:
      'Gorr acquires All-Black (later revealed as Knull’s original symbiote) and wages a millennia-long torture campaign against gods across three eras—requiring Young Thor, Avenger Thor, and Old King Thor together at the Bomb of God.',
    keyDivergences: [
      'The MCU omits the three-timeline Thor battle and Knull symbiote mythology, pairing Thor with Jane Foster’s Mighty Thor.',
      'Gorr’s wish at Eternity becomes a moment of redemption reviving his daughter rather than a multi-millennium Godbomb plot.',
    ],
    preservedThemes: [
      'Gorr’s tragic opening in a barren desert after losing his family.',
      'The corrupting black-and-white visual signature of the Necrosword.',
    ],
    relatedProductionSlugs: ['thor-love-and-thunder'],
    relatedCharacterSlugs: ['thor'],
    accentColor: '#0EA5E9',
  },
];

export const INFINITY_STONE_ERAS: InfinityStoneEraSnapshot[] = [
  {
    eraId: 'genesis',
    eraLabel: 'Cosmic Genesis',
    yearRange: 'Before Creation',
    summary: 'Six singularities condensed into concentrated ingots after the Big Bang.',
    placements: [
      { stoneSlug: 'space-stone', stoneName: 'Space Stone', color: '#38BDF8', container: 'Uncontained Singularity', holder: 'Cosmic Entity Creation', location: 'Primordial Universe', confidence: 'Verified', note: 'Condensed at the dawn of creation.' },
      { stoneSlug: 'mind-stone', stoneName: 'Mind Stone', color: '#FACC15', container: 'Uncontained Singularity', holder: 'Cosmic Entity Creation', location: 'Primordial Universe', confidence: 'Verified', note: 'Forged alongside the six singularities.' },
      { stoneSlug: 'reality-stone', stoneName: 'Reality Stone', color: '#EF4444', container: 'Aether (Fluid Matter)', holder: 'Malekith (later)', location: 'Svartalfheim', confidence: 'Verified', note: 'Unique liquid/matter state predating Dark Elves.' },
      { stoneSlug: 'power-stone', stoneName: 'Power Stone', color: '#A855F7', container: 'Uncontained', holder: 'Celestials (Eson the Searcher)', location: 'Morag / Cosmic Span', confidence: 'Verified', note: 'Wielded by Eson the Searcher to judge planets.' },
      { stoneSlug: 'time-stone', stoneName: 'Time Stone', color: '#22C55E', container: 'Pre-Agamotto State', holder: 'Unconfirmed', location: 'Unknown', confidence: 'Approximate', note: 'Later housed inside the Eye of Agamotto.' },
      { stoneSlug: 'soul-stone', stoneName: 'Soul Stone', color: '#F97316', container: 'Uncontained', holder: 'Guarded on Vormir', location: 'Vormir', confidence: 'Verified', note: 'Demands the sacrifice of what one loves.' },
    ],
  },
  {
    eraId: 'ancient-midgard',
    eraLabel: 'Ancient & WWII',
    yearRange: '965 AD – 1945',
    summary: 'Asgard hides the Tesseract in Norway while Kamar-Taj guards the Time Stone.',
    placements: [
      { stoneSlug: 'space-stone', stoneName: 'Space Stone', color: '#38BDF8', container: 'Tesseract Cube', holder: 'Odin -> Tønsberg Monks -> Red Skull', location: 'Tønsberg, Norway -> Atlantic Ocean', confidence: 'Verified', note: 'Recovered by Howard Stark in 1945 after Red Skull vanishes to Vormir.' },
      { stoneSlug: 'mind-stone', stoneName: 'Mind Stone', color: '#FACC15', container: 'Chitauri Scepter (Unknown Origin)', holder: 'Unknown / Thanos later', location: 'Deep Space', confidence: 'Approximate', note: 'Exact pre-2012 whereabouts unrecorded.' },
      { stoneSlug: 'reality-stone', stoneName: 'Reality Stone', color: '#EF4444', container: 'Aether Stone Vault', holder: 'Bor (Asgard)', location: 'Interdimensional Column', confidence: 'Verified', note: 'Buried by Bor after defeating Malekith 5,000 years ago.' },
      { stoneSlug: 'power-stone', stoneName: 'Power Stone', color: '#A855F7', container: 'The Orb', holder: 'Sealed Vault', location: 'Morag (Submerged Temple)', confidence: 'Verified', note: 'Accessible only once every 300 years when seas recede.' },
      { stoneSlug: 'time-stone', stoneName: 'Time Stone', color: '#22C55E', container: 'Eye of Agamotto', holder: 'Masters of the Mystic Arts', location: 'Kamar-Taj, Nepal', confidence: 'Verified', note: 'Safeguarded for centuries by successive Sorcerers Supreme.' },
      { stoneSlug: 'soul-stone', stoneName: 'Soul Stone', color: '#F97316', container: 'None', holder: 'Red Skull (Stonekeeper from 1945)', location: 'Vormir', confidence: 'Verified', note: 'Johann Schmidt becomes eternal Stonekeeper after 1945.' },
    ],
  },
  {
    eraId: 'phase-1-2',
    eraLabel: 'Avenger Awakening',
    yearRange: '2012 – 2015',
    summary: 'Three stones emerge on Earth during the Battle of New York, Convergence, and Sokovia.',
    placements: [
      { stoneSlug: 'space-stone', stoneName: 'Space Stone', color: '#38BDF8', container: 'Tesseract', holder: 'S.H.I.E.L.D. -> Loki -> Heimdall / Odin’s Vault', location: 'Asgard', confidence: 'Verified', note: 'Returned to Asgard by Thor in 2012; taken by Loki in 2017.' },
      { stoneSlug: 'mind-stone', stoneName: 'Mind Stone', color: '#FACC15', container: 'Scepter -> Vision’s Forehead', holder: 'Loki -> Hydra -> Ultron -> Vision', location: 'Avengers Compound', confidence: 'Verified', note: 'Freed from Scepter by Ultron and fused into Vision (2015).' },
      { stoneSlug: 'reality-stone', stoneName: 'Reality Stone', color: '#EF4444', container: 'Aether Container', holder: 'Jane Foster -> Malekith -> Taneleer Tivan', location: 'Knowhere', confidence: 'Verified', note: 'Volstagg and Sif entrusted the Aether to the Collector in 2013.' },
      { stoneSlug: 'power-stone', stoneName: 'Power Stone', color: '#A855F7', container: 'The Orb / Nova Vault', holder: 'Peter Quill -> Ronan -> Nova Corps', location: 'Xandar', confidence: 'Verified', note: 'Protected inside Nova Corps headquarters after Battle of Xandar (2014).' },
      { stoneSlug: 'time-stone', stoneName: 'Time Stone', color: '#22C55E', container: 'Eye of Agamotto', holder: 'Ancient One -> Doctor Strange', location: 'Kamar-Taj / New York Sanctum', confidence: 'Verified', note: 'Ancient One guarded it in 2012 before Strange earned it in 2016.' },
      { stoneSlug: 'soul-stone', stoneName: 'Soul Stone', color: '#F97316', container: 'None', holder: 'Red Skull (Stonekeeper)', location: 'Vormir', confidence: 'Verified', note: 'Gamora secretly locates its map and burns it.' },
    ],
  },
  {
    eraId: 'infinity-war-2018',
    eraLabel: 'The Snap',
    yearRange: '2018',
    summary: 'Thanos claims all six stones in sequence, executes the Snap in Wakanda, and later destroys the stones.',
    placements: [
      { stoneSlug: 'space-stone', stoneName: 'Space Stone', color: '#38BDF8', container: 'Infinity Gauntlet', holder: 'Thanos (taken from Loki)', location: 'Statesman -> Titan -> Wakanda -> Garden', confidence: 'Verified', note: 'Second stone placed on the Gauntlet.' },
      { stoneSlug: 'mind-stone', stoneName: 'Mind Stone', color: '#FACC15', container: 'Infinity Gauntlet', holder: 'Thanos (ripped from Vision)', location: 'Wakanda -> Garden', confidence: 'Verified', note: 'Final stone claimed; destroyed on the Garden 23 days later.' },
      { stoneSlug: 'reality-stone', stoneName: 'Reality Stone', color: '#EF4444', container: 'Infinity Gauntlet', holder: 'Thanos (taken from Collector)', location: 'Knowhere -> Titan -> Garden', confidence: 'Verified', note: 'Third stone acquired; used to trap Guardians on Knowhere.' },
      { stoneSlug: 'power-stone', stoneName: 'Power Stone', color: '#A855F7', container: 'Infinity Gauntlet', holder: 'Thanos (decimated Xandar)', location: 'Xandar -> Garden', confidence: 'Verified', note: 'First stone acquired off-screen one week prior to Infinity War.' },
      { stoneSlug: 'time-stone', stoneName: 'Time Stone', color: '#22C55E', container: 'Infinity Gauntlet', holder: 'Thanos (surrendered by Strange)', location: 'Titan -> Wakanda -> Garden', confidence: 'Verified', note: 'Strange bargained it to spare Tony Stark as the 1-in-14,000,605 path.' },
      { stoneSlug: 'soul-stone', stoneName: 'Soul Stone', color: '#F97316', container: 'Infinity Gauntlet', holder: 'Thanos (sacrificed Gamora)', location: 'Vormir -> Garden', confidence: 'Verified', note: 'Fourth stone claimed at devastating personal cost.' },
    ],
  },
  {
    eraId: 'endgame-2023',
    eraLabel: 'Time Heist & Present',
    yearRange: '2023+',
    summary: 'Earth-199999’s stones remain reduced to atoms; Time Heist variants were returned to branches or rendered inert inside the TVA.',
    placements: [
      { stoneSlug: 'space-stone', stoneName: 'Space Stone', color: '#38BDF8', container: 'Reduced to Atoms (Sacred Timeline)', holder: 'Destroyed by Thanos (2018); 1970 branch returned; 2012 variant used by Loki', location: '1970 Camp Lehigh returned / TVA Drawer', confidence: 'Verified', note: 'Tesseract stolen by 2012 Loki was confiscated by the TVA where Infinity Stones act as paperweights.' },
      { stoneSlug: 'mind-stone', stoneName: 'Mind Stone', color: '#FACC15', container: 'Reduced to Atoms', holder: 'Borrowed 2012 -> Returned by Steve Rogers', location: '2012 Branch Returned', confidence: 'Verified', note: 'Nano Gauntlet snap undone by Bruce Banner.' },
      { stoneSlug: 'reality-stone', stoneName: 'Reality Stone', color: '#EF4444', container: 'Reduced to Atoms', holder: 'Borrowed 2013 -> Returned by Steve Rogers', location: '2013 Asgard Branch Returned', confidence: 'Verified', note: 'Extracted from Jane Foster by Rocket Raccoon.' },
      { stoneSlug: 'power-stone', stoneName: 'Power Stone', color: '#A855F7', container: 'Reduced to Atoms', holder: 'Borrowed 2014 -> Returned by Steve Rogers', location: '2014 Morag Branch Returned', confidence: 'Verified', note: '2014 Thanos’s army dusted by Tony Stark.' },
      { stoneSlug: 'time-stone', stoneName: 'Time Stone', color: '#22C55E', container: 'Reduced to Atoms', holder: 'Borrowed 2012 -> Returned by Steve Rogers', location: '2012 Sanctum Returned', confidence: 'Verified', note: 'Entrusted to Bruce Banner by the Ancient One.' },
      { stoneSlug: 'soul-stone', stoneName: 'Soul Stone', color: '#F97316', container: 'Reduced to Atoms', holder: 'Natasha Romanoff sacrificed (2014 branch) -> Returned by Steve Rogers', location: '2014 Vormir Branch Returned', confidence: 'Verified', note: 'The sacrifice exchange proved irreversible.' },
    ],
  },
];

export const TECH_EVOLUTION_TIMELINE: TechEvolutionItem[] = [
  {
    id: 'tech-mk1',
    family: 'Iron Man Armor',
    designation: 'Mark I — Cave Scrap Prototype',
    yearLabel: '2008 / 2010',
    productionSlug: 'iron-man',
    creator: 'Tony Stark & Ho Yinsen',
    keyBreakthroughs: ['Miniaturized palladium Arc Reactor', 'Hammered steel plate shielding', 'Flamethrowers and single-use flight thrusters'],
    status: 'Destroyed / Recovered by Obadiah Stane',
  },
  {
    id: 'tech-mk3',
    family: 'Iron Man Armor',
    designation: 'Mark III — Classic Gold-Titanium Alloy',
    yearLabel: '2010',
    productionSlug: 'iron-man',
    creator: 'Tony Stark & J.A.R.V.I.S.',
    keyBreakthroughs: ['High-altitude icing fix via Seraphim satellite alloy', 'Repulsor flight stabilization', 'Shoulder micro-munitions'],
    status: 'Retired in Hall of Armor',
  },
  {
    id: 'tech-mk7',
    family: 'Iron Man Armor',
    designation: 'Mark VII — Airborne Pod Deployment',
    yearLabel: '2012',
    productionSlug: 'the-avengers',
    creator: 'Tony Stark',
    keyBreakthroughs: ['Laser wrist-bracelet biometric homing lock', 'Expanded heavy missile payload for Chitauri Leviathans', 'Orbital survivability upgrade'],
    status: 'Battle-damaged in New York',
  },
  {
    id: 'tech-mk42',
    family: 'Iron Man Armor',
    designation: 'Mark XLII (42) — Prehensile Modular Suit',
    yearLabel: '2012 / 2013',
    productionSlug: 'iron-man-3',
    creator: 'Tony Stark',
    keyBreakthroughs: ['Subcutaneous microchip neural recall', 'Independent flight per armor piece'],
    status: 'Detonated via Clean Slate Protocol',
  },
  {
    id: 'tech-mk44',
    family: 'Iron Man Armor',
    designation: 'Mark XLIV (Hulkbuster / Veronica)',
    yearLabel: '2015',
    productionSlug: 'avengers-age-of-ultron',
    creator: 'Tony Stark & Bruce Banner',
    keyBreakthroughs: ['Orbital drop spare-parts satellite (Veronica)', 'Wrap-around exo-armor containment for Hulk-level strength'],
    status: 'Succeeded by Mark XLVIII in Infinity War',
  },
  {
    id: 'tech-mk50',
    family: 'Iron Man Armor',
    designation: 'Mark L (50) — Bleeding Edge Nanotechnology',
    yearLabel: '2018',
    productionSlug: 'avengers-infinity-war',
    creator: 'Tony Stark',
    keyBreakthroughs: ['Chest-mounted nanotech housing unit', 'Real-time morphing shields, blades, space thrusters, and wound sealing'],
    status: 'Severely depleted on Titan',
  },
  {
    id: 'tech-mk85',
    family: 'Iron Man Armor',
    designation: 'Mark LXXXV (85) — Ultimate Infinity Nanotech',
    yearLabel: '2023',
    productionSlug: 'avengers-endgame',
    creator: 'Tony Stark',
    keyBreakthroughs: ['Hard-light energy shield projection', 'Thor lightning absorption battery', 'Integrated Nano-Gauntlet stone transfer capability'],
    status: 'Retired with Tony Stark’s final sacrifice',
  },
  {
    id: 'tech-arc-new-element',
    family: 'Arc Reactor',
    designation: 'Vibranium-Derived Clean Core Element',
    yearLabel: '2011',
    productionSlug: 'iron-man-2',
    creator: 'Howard Stark (blueprint) & Tony Stark (synthesized)',
    keyBreakthroughs: ['Eliminated palladium toxicity', 'Higher clean energy density scaling Stark Tower and Avengers Compound'],
    status: 'Foundation of global clean Stark energy',
  },
  {
    id: 'tech-wakanda-kimoyo',
    family: 'Wakandan Vibranium',
    designation: 'Kimoyo Beads & Kinetic Nanotech Panther Habit',
    yearLabel: '2016–2025',
    productionSlug: 'black-panther',
    creator: 'Shuri & Wakandan Design Group',
    keyBreakthroughs: ['Kinetic energy absorption and shockwave redistribution', 'Holographic Kimoyo medical stabilization and remote piloting'],
    status: 'Active Wakandan Royal Guard standard',
  },
  {
    id: 'tech-pym-quantum-tunnel',
    family: 'Pym & Quantum',
    designation: 'Quantum Tunnel & GPS Time-Space Manifold',
    yearLabel: '2018–2023',
    productionSlug: 'avengers-endgame',
    creator: 'Hank Pym, Tony Stark & Bruce Banner',
    keyBreakthroughs: ['Pym Particle subatomic shrinkage', 'Inverted Möbius eigenvalue GPS allowing precise temporal branch navigation'],
    status: 'Maintained by Pym/Van Dyne family and Cassie Lang',
  },
  {
    id: 'tech-tva-tempad',
    family: 'TVA Temporal',
    designation: 'TVA TemPad & Ouroboros Temporal Loom',
    yearLabel: 'Outside Time',
    productionSlug: 'loki',
    creator: 'He Who Remains & Ouroboros (O.B.)',
    keyBreakthroughs: ['Extratemporal Timedoor projection across universes', 'Timeline Reset Charges and Time-Slipping aura harness'],
    status: 'Repurposed to monitor branching timelines post-Yggdrasil',
  },
];

export const CHARACTER_FAMILY_TREES: CharacterFamilyTree[] = [
  {
    id: 'fam-stark',
    lineageName: 'House of Stark',
    rootSlug: 'tony-stark',
    accentColor: '#C8102E',
    summary: 'Industrial visionaries whose technological breakthroughs shaped S.H.I.E.L.D. and the Avengers.',
    members: [
      { name: 'Howard Stark', relation: 'Father', generation: 1, note: 'Co-founder of S.H.I.E.L.D., Super Soldier engineer, synthesized Tesseract research.' },
      { name: 'Maria Stark', relation: 'Mother', generation: 1, note: 'Killed alongside Howard by the brainwashed Winter Soldier in 1991.' },
      { slug: 'tony-stark', name: 'Tony Stark (Iron Man)', relation: 'Progenitor / Avenger', generation: 2, note: 'Forged the Iron Man armor, Avengers initiative, and sacrificed himself using the Infinity Stones.' },
      { name: 'Pepper Potts (Rescue)', relation: 'Spouse', generation: 2, note: 'CEO of Stark Industries; fought beside Tony in Endgame wearing Mark XLIX.' },
      { name: 'Morgan Stark', relation: 'Daughter', generation: 3, note: 'Born during the five-year Blip; "I love you 3000."' },
    ],
  },
  {
    id: 'fam-odinson',
    lineageName: 'Royal House of Asgard',
    rootSlug: 'thor',
    accentColor: '#38BDF8',
    summary: 'Nine Realms royalty spanning Odin’s conquests, Loki’s adoption, and the God of Stories.',
    members: [
      { name: 'Bor Burison', relation: 'Grandfather', generation: 1, note: 'Ancient King of Asgard who sealed the Reality Stone (Aether).' },
      { name: 'Odin Borson & Frigga', relation: 'Parents', generation: 2, note: 'Rulers of Asgard who raised Thor and adopted Frost Giant infant Loki.' },
      { name: 'Hela Odinsdottir', relation: 'Half-Sister (Firstborn)', generation: 3, note: 'Goddess of Death imprisoned in Hel until Odin’s passing.' },
      { slug: 'thor', name: 'Thor Odinson', relation: 'Heir / God of Thunder', generation: 3, note: 'Protector of New Asgard and adoptive father of Love.' },
      { slug: 'loki', name: 'Loki Laufeyson', relation: 'Adoptive Brother / Variant', generation: 3, note: 'Biological son of Laufey; Sacred Timeline variant now sustains the Multiverse Tree.' },
      { name: 'Love', relation: 'Adoptive Daughter', generation: 4, note: 'Resurrected by Eternity at Gorr’s final wish; wields Stormbreaker beside Thor.' },
    ],
  },
  {
    id: 'fam-maximoff',
    lineageName: 'The Maximoff Lineage',
    rootSlug: 'wanda-maximoff',
    accentColor: '#DC2626',
    summary: 'Sokovian twins bound by Chaos Magic, synthetic evolution, and magical twins reborn across Westview.',
    members: [
      { name: 'Olek & Iryna Maximoff', relation: 'Parents', generation: 1, note: 'Killed during Stark-branded missile strikes in Sokovia.' },
      { slug: 'wanda-maximoff', name: 'Wanda Maximoff (Scarlet Witch)', relation: 'Matriarch', generation: 2, note: 'Prophesied wielder of Chaos Magic; constructed the Westview Hex.' },
      { name: 'Pietro Maximoff (Quicksilver)', relation: 'Twin Brother', generation: 2, note: 'Speedster enhanced by the Mind Stone; died shielding Clint Barton in Sokovia.' },
      { slug: 'vision', name: 'Vision (Hex & White Vision)', relation: 'Spouse / Synthezoid', generation: 2, note: 'Created from Mind Stone and J.A.R.V.I.S.; Hex Vision restored White Vision’s memories.' },
      { name: 'Billy Maximoff (Wiccan)', relation: 'Twin Son', generation: 3, note: 'Soul transferred into William Kaplan after the Hex collapsed; survived Agatha’s Road.' },
      { name: 'Tommy Maximoff (Speed)', relation: 'Twin Son', generation: 3, note: 'Reincarnated soul currently sought by Billy and Agatha Harkness.' },
    ],
  },
  {
    id: 'fam-wakanda',
    lineageName: 'Royal House of Wakanda',
    rootSlug: 't-challa',
    accentColor: '#7C3AED',
    summary: 'Successive protectors of the Golden City and bearers of the Heart-Shaped Herb.',
    members: [
      { name: 'T’Chaka & Ramonda', relation: 'King & Queen Mother', generation: 1, note: 'Guided Wakanda’s transition from isolationism onto the world stage.' },
      { slug: 't-challa', name: 'T’Challa (Black Panther)', relation: 'King / Avenger', generation: 2, note: 'Opened Wakanda’s outreach centers globally; passed away from an undisclosed illness.' },
      { slug: 'shuri', name: 'Shuri (Black Panther)', relation: 'Princess / Current Panther', generation: 2, note: 'Synthesized a new Heart-Shaped Herb and forged peace with Namor’s Talokan.' },
      { name: 'N’Jadaka (Erik Killmonger)', relation: 'Cousin', generation: 2, note: 'Son of Prince N’Jobu who briefly seized the Wakandan throne.' },
      { name: 'Toussaint (Prince T’Challa II)', relation: 'Son of T’Challa & Nakia', generation: 3, note: 'Raised in Haiti by Nakia away from immediate political pressure.' },
    ],
  },
  {
    id: 'fam-pym-lang',
    lineageName: 'Pym, Van Dyne & Lang Families',
    rootSlug: 'scott-lang',
    accentColor: '#F43F5E',
    summary: 'Pioneers of subatomic science and Quantum Realm exploration.',
    members: [
      { name: 'Hank Pym & Janet van Dyne', relation: 'Original Ant-Man & Wasp', generation: 1, note: 'Discovered Pym Particles and rescued Janet from 30 years inside the Quantum Realm.' },
      { slug: 'hope-van-dyne', name: 'Hope van Dyne (The Wasp)', relation: 'Daughter / Co-Leader', generation: 2, note: 'Founded the Pym Van Dyne Foundation applying subatomic tech to humanitarian goals.' },
      { slug: 'scott-lang', name: 'Scott Lang (Ant-Man)', relation: 'Successor / Partner', generation: 2, note: 'Escaped the Quantum Realm in 2023 to catalyze the Avengers’ Time Heist.' },
      { name: 'Cassie Lang (Stature)', relation: 'Daughter of Scott Lang', generation: 3, note: 'Built the subatomic Quantum Realm beacon with Hank Pym and Hope.' },
    ],
  },
];

export const MCU_NEWS_UPDATES: McuNewsItem[] = [
  {
    id: 'news-doomsday-cast',
    headline: 'Marvel Studios Confirms Principal Cast Assembly for Avengers: Doomsday',
    publishedDate: '2025-03-26',
    category: 'Official Announcement',
    reliabilityTier: 'Official',
    summary:
      'Marvel Studios revealed an ensemble bridging the Avengers, Wakanda, Thunderbolts*, Earth-828’s Fantastic Four, and Fox-era X-Men stars against Robert Downey Jr.’s Victor Von Doom.',
    sourceName: 'Marvel Studios Official Announcement',
    sourceUrl: 'https://www.marvel.com',
    relatedSlugs: ['avengers-doomsday', 'the-fantastic-four-first-steps', 'thunderbolts'],
    lastVerified: '2026-12-17',
  },
  {
    id: 'news-brand-new-day',
    headline: 'Spider-Man: Brand New Day Dated for Theatrical Release in July 2026',
    publishedDate: '2025-04-01',
    category: 'Official Announcement',
    reliabilityTier: 'Official',
    summary:
      'Directed by Destin Daniel Cretton and starring Tom Holland, the fourth MCU Spider-Man installment continues Peter Parker’s anonymous street-level chapter.',
    sourceName: 'Sony Pictures & Marvel Studios CinemaCon Presentation',
    sourceUrl: 'https://www.marvel.com',
    relatedSlugs: ['spider-man-brand-new-day', 'spider-man-no-way-home'],
    lastVerified: '2026-12-17',
  },
  {
    id: 'news-daredevil-s2',
    headline: 'Daredevil: Born Again Season 2 Continues Hell’s Kitchen Street Saga',
    publishedDate: '2025-05-14',
    category: 'Production Update',
    reliabilityTier: 'Official',
    summary:
      'Following Wilson Fisk’s mayoral crackdowns in Season 1, Charlie Cox returns for the next chapter of Marvel Television’s street-level series.',
    sourceName: 'Marvel Television Official Release',
    sourceUrl: 'https://www.marvel.com/tv-shows',
    relatedSlugs: ['daredevil-born-again', 'daredevil'],
    lastVerified: '2026-12-17',
  },
  {
    id: 'news-vision-series',
    headline: 'Untitled Vision Series In Active Development For Disney+ (2026 Window)',
    publishedDate: '2024-05-22',
    category: 'Credible Trade Report',
    reliabilityTier: 'Credible Reporting',
    summary:
      'Paul Bettany is reported to headline a WandaVision follow-up tracing White Vision’s journey after regaining his memories in Westview.',
    sourceName: 'Variety / The Hollywood Reporter',
    sourceUrl: 'https://variety.com',
    relatedSlugs: ['wandavision', 'vision'],
    lastVerified: '2026-12-17',
  },
  {
    id: 'news-blade-pause',
    headline: 'Marvel Studios Blade Adaptation Remains Without Locked Release Date',
    publishedDate: '2024-10-22',
    category: 'Production Update',
    reliabilityTier: 'Official',
    summary:
      'Removed from its prior November 2025 calendar slot while undergoing creative redevelopment; Mahershala Ali’s vocal cameo in Eternals remains his sole MCU debut.',
    sourceName: 'Marvel Studios Theatrical Schedule Update',
    sourceUrl: 'https://www.marvel.com',
    relatedSlugs: ['eternals'],
    lastVerified: '2026-12-17',
  },
];
