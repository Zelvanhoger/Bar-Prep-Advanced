// data-outlines.js — Outlines condensés des 7 matières MBE
window.BARBRI_OUTLINES = [
  {
    id: "torts",
    name: "Torts",
    weight: "~14%",
    color: "#B23A48",
    tagline: "La matière la plus intuitive. Penser comme un jury raisonnable.",
    sections: [
      {
        title: "I. Intentional Torts (7 torts classiques)",
        items: [
          { rule: "Battery", details: "Acte volontaire causant un contact nocif ou offensif avec autrui. Pas besoin d'intention de nuire — seulement intention du contact." },
          { rule: "Assault", details: "Acte volontaire créant chez la victime une apprehension raisonnable et imminente d'un contact nocif. Mots seuls ≠ assault sauf si associés à une menace." },
          { rule: "False Imprisonment", details: "Acte volontaire restreignant la victime dans une zone limitée, sans moyen raisonnable de s'échapper. La victime doit en être consciente OU subir un dommage." },
          { rule: "IIED (Intentional Infliction Emotional Distress)", details: "Conduite extreme & outrageous + intention/recklessness + détresse émotionnelle sévère. Standard très élevé." },
          { rule: "Trespass to Land", details: "Entrée volontaire sur la propriété d'autrui. Pas besoin de dommage — la violation suffit." },
          { rule: "Trespass to Chattels", details: "Interférence intentionnelle avec un bien meuble + dommage léger. Si interférence majeure → conversion." },
          { rule: "Conversion", details: "Interférence si substantielle qu'elle justifie payer la valeur entière. Remède : valeur de marché du bien." }
        ]
      },
      {
        title: "II. Defenses to Intentional Torts",
        items: [
          { rule: "Consent", details: "Express ou implied. Limité par sa portée — dépasser la portée = pas de consent." },
          { rule: "Self-defense / Defense of Others", details: "Force raisonnable. Force mortelle seulement si menace mortelle. Pas de retrait obligatoire chez soi (majority rule)." },
          { rule: "Defense of Property", details: "Force raisonnable mais JAMAIS de force mortelle pour protéger un bien (sauf si la personne est aussi en danger)." },
          { rule: "Necessity", details: "Public necessity = complete defense. Private necessity = défense partielle, doit payer le dommage actuel." }
        ]
      },
      {
        title: "III. Negligence — 4 éléments essentiels",
        items: [
          { rule: "1. Duty", details: "Obligation de soin envers les personnes foreseeable. Standard : reasonable person under circumstances. Pro = standard professionnel." },
          { rule: "2. Breach", details: "Failure de respecter le duty. Tests : Hand formula (B<PL), res ipsa loquitur (event normalement n'arrive pas sans negligence)." },
          { rule: "3. Causation", details: "Actual cause (but-for OU substantial factor) + Proximate cause (foreseeability). Eggshell plaintiff rule : prends ta victime telle qu'elle est." },
          { rule: "4. Damages", details: "Dommage actuel requis (pas comme intentional torts). Compensatoires : medical, lost wages, pain & suffering. Punitive si malice/reckless." }
        ]
      },
      {
        title: "IV. Special Negligence Rules",
        items: [
          { rule: "Negligence per se", details: "Violation d'une statute établit breach automatiquement si : (1) victime dans la classe protégée + (2) blessure du type que la statute visait à prévenir." },
          { rule: "Attractive Nuisance", details: "Owner liable envers enfants trespassers si condition dangereuse artificielle, owner sait que les enfants probable y vont, enfants trop jeunes pour comprendre." },
          { rule: "NIED (Negligent Infliction)", details: "Zone of danger rule OU bystander rule (close family member, témoin direct, distress sévère)." }
        ]
      },
      {
        title: "V. Defenses to Negligence",
        items: [
          { rule: "Contributory Negligence (minorité)", details: "Bar total au recovery du plaintiff. Sauf last clear chance doctrine." },
          { rule: "Comparative Negligence (majorité)", details: "Pure : recovery réduit par % de fault. Modified : si plaintiff > 50 % (ou 51%) → no recovery." },
          { rule: "Assumption of Risk", details: "Express (signed waiver) ou implied. Knowledge + voluntary acceptance." }
        ]
      },
      {
        title: "VI. Strict Liability",
        items: [
          { rule: "Abnormally Dangerous Activities", details: "6 facteurs Restatement. Ex : explosifs, animaux sauvages, wild bestiality." },
          { rule: "Animals", details: "Wild animals : strict liability. Domestic : seulement si owner KNEW dangereux propensities." }
        ]
      },
      {
        title: "VII. Products Liability — 5 théories",
        items: [
          { rule: "Strict products liability", details: "Vendeur commercial + produit defective when sold + cause damages. Defects : manufacturing, design, warning." },
          { rule: "Negligence", details: "Standard duty/breach/causation/damages dans le contexte produit." },
          { rule: "Breach of warranty", details: "Express, implied merchantability, implied fitness for particular purpose." },
          { rule: "Misrepresentation", details: "Material fact + reliance + damages." }
        ]
      },
      {
        title: "VIII. Defamation, Privacy, Misrepresentation",
        items: [
          { rule: "Defamation", details: "(1) Defamatory statement of fact, (2) of and concerning plaintiff, (3) publication to 3rd party, (4) damages. Public figure : actual malice required (NYT v Sullivan)." },
          { rule: "4 Privacy Torts", details: "Intrusion, appropriation, false light, public disclosure of private facts." },
          { rule: "Fraud", details: "Misrep + scienter + intent to induce + reliance + damages." }
        ]
      }
    ],
    tips: [
      "Toujours identifier le tort exact avant d'analyser. Battery ≠ Assault, IIED a un standard très haut.",
      "Pour negligence, écris les 4 éléments à chaque fois, même brièvement.",
      "Le plus testé : negligence (causation + damages) et products liability."
    ]
  },
  {
    id: "contracts",
    name: "Contracts & Sales",
    weight: "~14%",
    color: "#1F3A5F",
    tagline: "Première question toujours : UCC Art. 2 ou Common Law ?",
    sections: [
      {
        title: "I. Identifier le bon corps de règles",
        items: [
          { rule: "UCC Art. 2", details: "Sale of GOODS (biens meubles tangibles). Mixed contracts : predominant purpose test." },
          { rule: "Common Law", details: "Services, real estate, employment, intangibles." },
          { rule: "Merchant rules (UCC)", details: "Standards plus élevés si les deux parties sont merchants. Firm offer, battle of forms, additional terms." }
        ]
      },
      {
        title: "II. Formation",
        items: [
          { rule: "Offer", details: "Manifestation d'intent + termes définis + communiqué. Advertisements = invitations sauf si très spécifiques (Lefkowitz)." },
          { rule: "Acceptance", details: "Common law : mirror image rule. UCC : peut accepter avec termes différents (Battle of Forms § 2-207)." },
          { rule: "Consideration", details: "Bargained-for exchange + legal value. Past consideration = pas valid. Promissory estoppel = substitut." },
          { rule: "Mailbox Rule", details: "Acceptance effective à l'envoi (sauf rejet d'abord, alors revocation effective au receipt)." }
        ]
      },
      {
        title: "III. Defenses to Formation",
        items: [
          { rule: "Statute of Frauds (MYLEGS)", details: "Marriage, Year (>1an), Land, Executor, Goods $500+, Suretyship. Writing requis." },
          { rule: "Mistake", details: "Mutual mistake of material fact = rescindable. Unilateral mistake : généralement non, sauf l'autre partie connaissait." },
          { rule: "Misrepresentation / Fraud", details: "Material misrep + reliance = rescission. Fraud in factum vs fraud in inducement." },
          { rule: "Duress / Undue Influence", details: "Pressure illégitime privant de libre choix." },
          { rule: "Unconscionability", details: "Procedural + substantive. Test au moment de la formation." },
          { rule: "Illegality", details: "Contrat illégal = void. Sauf si parties innocent ou divisible." }
        ]
      },
      {
        title: "IV. Parol Evidence Rule",
        items: [
          { rule: "Règle générale", details: "Pas de evidence d'agreements oraux PRÉCÉDENTS le writing si écrit est integration finale." },
          { rule: "Exceptions", details: "Ambiguity, fraud/duress/mistake, condition precedent, supplemental terms si writing pas complete (UCC § 2-202)." }
        ]
      },
      {
        title: "V. Performance, Breach, Remedies",
        items: [
          { rule: "Common Law — Substantial Performance", details: "Performance imparfaite mais essentielle = droit au prix, moins damages." },
          { rule: "UCC — Perfect Tender", details: "Le vendeur doit livrer exactement ce qui a été commandé. Buyer peut rejeter pour any non-conformity (sauf installment contracts)." },
          { rule: "Anticipatory Repudiation", details: "Répudiation claire avant performance = breach immédiat. L'autre partie peut suer maintenant ou attendre." },
          { rule: "Damages — Expectation", details: "Place le plaintiff dans la position s'il y avait performance. Direct + consequential (Hadley v Baxendale : foreseeable)." },
          { rule: "Specific Performance", details: "Disponible pour unique goods + real estate. Pas pour personal services." },
          { rule: "Mitigation", details: "Plaintiff doit raisonnablement minimiser ses damages." }
        ]
      },
      {
        title: "VI. Third-Party Issues",
        items: [
          { rule: "Third-Party Beneficiaries", details: "Intended (peut suer) vs incidental (ne peut pas). Vested quand : sait du contrat + relies / brings suit." },
          { rule: "Assignment / Delegation", details: "Assignment des rights (sauf si personal). Delegation des duties (mais delegator reste liable)." }
        ]
      }
    ],
    tips: [
      "Toujours commencer par la classification UCC vs common law.",
      "Mémorise MYLEGS pour Statute of Frauds.",
      "Damages : start with expectation, then ask if reliance or restitution alternative."
    ]
  },
  {
    id: "crim",
    name: "Criminal Law & Procedure",
    weight: "~14%",
    color: "#7C3A2E",
    tagline: "Crim Law = éléments. Crim Pro = 4e/5e/6e Amendements.",
    sections: [
      {
        title: "I. Homicide (la plus testée)",
        items: [
          { rule: "First Degree Murder", details: "Premeditation + deliberation + specific intent to kill. Ou felony murder pour certains felonies (BARRK : Burglary, Arson, Rape, Robbery, Kidnapping)." },
          { rule: "Second Degree Murder", details: "Default murder. Malice aforethought (intent to kill, intent to do serious bodily harm, depraved heart, felony murder)." },
          { rule: "Voluntary Manslaughter", details: "Intentional killing sous adequate provocation + heat of passion + pas de cooling off period." },
          { rule: "Involuntary Manslaughter", details: "Killing par criminal negligence OU misdemeanor manslaughter." }
        ]
      },
      {
        title: "II. Inchoate Crimes",
        items: [
          { rule: "Attempt", details: "Specific intent to commit crime + substantial step (majority). Mere preparation insuffisant." },
          { rule: "Solicitation", details: "Inciting another to commit crime. Complete à l'acte de soliciting." },
          { rule: "Conspiracy", details: "Agreement + intent + overt act (majority). Pinkerton rule : co-conspirators liable for foreseeable crimes." }
        ]
      },
      {
        title: "III. Crimes contre les personnes & biens",
        items: [
          { rule: "Battery / Assault (criminel)", details: "Battery : unlawful application of force. Assault : attempted battery OU intentional creation of apprehension." },
          { rule: "Larceny", details: "Trespassory taking + carrying away + personal property of another + intent to permanently deprive AT THE TIME." },
          { rule: "Embezzlement", details: "Conversion d'un bien lawfully obtained (custody légitime au départ)." },
          { rule: "False Pretenses", details: "Obtenir TITLE par false representation of material fact + intent to defraud." },
          { rule: "Robbery", details: "Larceny + from person/presence + by force or threat." },
          { rule: "Burglary (common law)", details: "Breaking + entering + dwelling + of another + at night + intent to commit felony inside." }
        ]
      },
      {
        title: "IV. Defenses",
        items: [
          { rule: "Insanity", details: "M'Naghten (right/wrong), MPC (substantial capacity), Irresistible Impulse, Durham." },
          { rule: "Intoxication", details: "Voluntary : negate specific intent only. Involuntary : full defense." },
          { rule: "Self-defense", details: "Force raisonnable. Force mortelle si menace mortelle imminente. Pas de retrait obligatoire (majority chez soi)." },
          { rule: "Necessity / Duress", details: "Necessity : choix entre 2 maux. Duress : menace imminente de mort/serious bodily harm." }
        ]
      },
      {
        title: "V. 4e Amendement — Search & Seizure",
        items: [
          { rule: "État action + REP", details: "Government action + reasonable expectation of privacy (Katz). Pas de REP : open fields, garbage curbside, aerial." },
          { rule: "Warrant requirement", details: "Probable cause + neutral magistrate + particularity. Exceptions ci-dessous." },
          { rule: "Exceptions au warrant", details: "Search incident to lawful arrest (SILA), automobile exception, plain view, consent, stop & frisk (Terry), hot pursuit, exigent circumstances, inventory, special needs." },
          { rule: "Exclusionary Rule", details: "Fruit of the poisonous tree. Exceptions : independent source, inevitable discovery, attenuation, good faith." }
        ]
      },
      {
        title: "VI. 5e Amendement — Self-Incrimination + Miranda",
        items: [
          { rule: "Miranda requirements", details: "Custody + interrogation by govt agent → warnings obligatoires. Waiver doit être knowing/intelligent/voluntary." },
          { rule: "Invocation des droits", details: "Right to remain silent : doit être unequivocal (Berghuis). Right to counsel : invoque, tout interrogation cesse." },
          { rule: "Exception public safety", details: "Quarles : urgent public safety dispense des Miranda warnings." }
        ]
      },
      {
        title: "VII. 6e Amendement — Right to Counsel",
        items: [
          { rule: "Attachment", details: "S'attache au formal charging (indictment, arraignment). Spécifique à l'offense." },
          { rule: "Confrontation Clause", details: "Témoins testimoniaux doivent être confrontables. Crawford rule." },
          { rule: "Right to jury trial", details: "Si offense > 6 mois. Unanimous verdict requis dans criminal cases fédéraux et état (Ramos)." }
        ]
      }
    ],
    tips: [
      "Larceny vs Embezzlement vs False Pretenses : c'est la POSSESSION (vs custody vs title) qui change.",
      "Pour 4e A : toujours analyser (1) REP, (2) warrant?, (3) si non-warrant, quelle exception.",
      "Miranda : custody + interrogation. Routine traffic stop ≠ custody."
    ]
  },
  {
    id: "evidence",
    name: "Evidence",
    weight: "~14%",
    color: "#3E7C47",
    tagline: "Hearsay et ses exceptions. Apprends les numéros FRE par cœur.",
    sections: [
      {
        title: "I. Relevance (FRE 401, 402, 403)",
        items: [
          { rule: "FRE 401 — Relevance", details: "Any tendency to make a fact more or less probable + fact of consequence." },
          { rule: "FRE 403 — Balancing", details: "Even relevant : excluded si probative value substantially outweighed by unfair prejudice, confusion, waste of time." },
          { rule: "FRE 404(a) — Character", details: "Character pas admissible pour prouver action in conformity (sauf D peut ouvrir la porte, P peut alors rebut)." },
          { rule: "FRE 404(b) — Other Acts", details: "Other crimes/wrongs : pas admissible pour propensity. MAIS admissible pour MIMIC : Motive, Intent, Mistake (absence), Identity, Common scheme." }
        ]
      },
      {
        title: "II. Hearsay — FRE 801",
        items: [
          { rule: "Définition", details: "Out-of-court statement offered to prove truth of matter asserted." },
          { rule: "Non-hearsay (statements 801(d))", details: "Prior inconsistent statement under oath, prior consistent (rebut), prior identification, OPPOSING PARTY admission." },
          { rule: "Stratégie", details: "Toujours demander : est-ce offered pour la truth ? Si non (ex : effect on listener, notice, state of mind) → pas hearsay." }
        ]
      },
      {
        title: "III. Exceptions Hearsay — Declarant Available (FRE 803)",
        items: [
          { rule: "803(1) Present Sense Impression", details: "Statement describing event made WHILE perceiving ou immediately after." },
          { rule: "803(2) Excited Utterance", details: "Statement relating startling event under stress of excitement. Plus de latitude temporelle que PSI." },
          { rule: "803(3) Then-Existing State of Mind", details: "Statement de current mental, emotional, physical condition. Pas memory de past." },
          { rule: "803(4) Medical Diagnosis", details: "Statement made for medical diagnosis/treatment. Inclut cause si pertinente au traitement." },
          { rule: "803(5) Recorded Recollection", details: "Witness a oublié, le record était fait/adopté quand frais. Lu en evidence mais pas marqué exhibit." },
          { rule: "803(6) Business Records", details: "Record of regularly conducted activity, made at/near time, by someone with knowledge, kept in regular course." },
          { rule: "803(8) Public Records", details: "Activities of office, observations sous duty (sauf police observations in criminal cases against D), investigations factual findings (civil only)." }
        ]
      },
      {
        title: "IV. Exceptions Hearsay — Declarant Unavailable (FRE 804)",
        items: [
          { rule: "804(b)(1) Former Testimony", details: "Testimony in prior proceeding + partie avait opportunity & motive to develop." },
          { rule: "804(b)(2) Dying Declaration", details: "Statement made under belief of imminent death + concerne la cause. Homicide ou civil only." },
          { rule: "804(b)(3) Statement Against Interest", details: "Statement contrary to declarant's pecuniary/penal/civil interest. Si criminal contre D : corroboration requise." },
          { rule: "804(b)(6) Forfeiture by Wrongdoing", details: "Si partie a wrongfully caused declarant's unavailability." }
        ]
      },
      {
        title: "V. Confrontation Clause (criminal cases)",
        items: [
          { rule: "Crawford rule", details: "Testimonial statements admissibles seulement si : (1) declarant unavailable + (2) prior opportunity to cross-examine." },
          { rule: "Testimonial vs non-testimonial", details: "Testimonial : police interrogation, prelim hearing, grand jury. Non-testimonial : excited utterances, business records, casual statements." }
        ]
      },
      {
        title: "VI. Impeachment",
        items: [
          { rule: "Méthodes", details: "Bias, prior inconsistent statement, prior convictions (FRE 609), bad acts (FRE 608(b)), reputation/opinion truthfulness." },
          { rule: "FRE 609 — Prior Convictions", details: "Felony/crime impliquant dishonesty : automatique. Witness non-D : balancing. D : reverse balancing. >10 ans : rarely admissible." }
        ]
      },
      {
        title: "VII. Privileges",
        items: [
          { rule: "Attorney-Client", details: "Communication + in confidence + for legal advice. Survit la mort. Exception : crime/fraud." },
          { rule: "Spousal", details: "Spousal testimonial (criminal, held by witness spouse) + marital communications (both spouses, survives divorce)." },
          { rule: "5th A privilege", details: "Self-incrimination. Pas pour corp, pas pour records pre-existing (sauf testimonial act of production)." }
        ]
      }
    ],
    tips: [
      "Diagramme hearsay : (1) statement ? (2) by declarant ? (3) out of court ? (4) offered for truth ?",
      "Si non-hearsay : effect on listener, state of mind, verbal acts, prior identification.",
      "Crawford = uniquement en criminal. Civil cases ignorent ça."
    ]
  },
  {
    id: "property",
    name: "Real Property",
    weight: "~14%",
    color: "#704B17",
    tagline: "La plus dense. RAP et recording acts piègent tout le monde.",
    sections: [
      {
        title: "I. Present Estates & Future Interests",
        items: [
          { rule: "Fee Simple Absolute", details: "« To A and his heirs ». Plus grand estate. Pas de future interest." },
          { rule: "Fee Simple Determinable", details: "« To A so long as / while / until ». Auto-reverts. Future interest = Possibility of Reverter (grantor)." },
          { rule: "Fee Simple Subject to Condition Subsequent", details: "« To A, but if / provided that... ». Grantor doit reclaim. Future interest = Right of Re-entry." },
          { rule: "Life Estate", details: "« To A for life ». Future interest : Reversion (grantor) ou Remainder (3rd party)." },
          { rule: "Remainders", details: "Vested (identified person, no condition) vs Contingent (unascertained person OR condition precedent)." }
        ]
      },
      {
        title: "II. Rule Against Perpetuities (RAP)",
        items: [
          { rule: "Règle classique", details: "Interest must vest, if at all, within 21 years after some life in being at creation." },
          { rule: "Approche pratique", details: "(1) Identify the interest. (2) Identify lives in being. (3) Ask : peut-il y avoir VESTING > 21 ans après leur mort ? Si oui → violation." },
          { rule: "Affected", details: "Contingent remainders, executory interests, vested remainders subject to open. PAS affected : reversion, possibility of reverter, right of re-entry, vested remainders." }
        ]
      },
      {
        title: "III. Concurrent Estates",
        items: [
          { rule: "Joint Tenancy", details: "4 unities : Time, Title, Interest, Possession. Right of survivorship. Unilatérale severance possible." },
          { rule: "Tenancy in Common", details: "Pas de survivorship. Inheritable. Each tenant has undivided right to possess whole." },
          { rule: "Tenancy by Entirety", details: "Only spouses (où reconnu). Pas de unilateral severance. Survivorship." }
        ]
      },
      {
        title: "IV. Landlord-Tenant",
        items: [
          { rule: "Types of Tenancies", details: "Term of years, periodic, at will, at sufferance." },
          { rule: "Tenant Duties", details: "Pay rent, avoid waste, return premises." },
          { rule: "Landlord Duties", details: "Deliver possession, implied warranty of habitability (residential), implied covenant of quiet enjoyment." },
          { rule: "Constructive Eviction", details: "LL substantially interferes + T notice + LL fails to act + T quitte premises within reasonable time." }
        ]
      },
      {
        title: "V. Easements",
        items: [
          { rule: "Création", details: "Express (writing), implied (prior use, necessity), prescription (like AP : OCEAN), estoppel." },
          { rule: "Appurtenant vs In Gross", details: "Appurtenant : benefits a specific parcel (dominant), passes with land. In gross : personal (utility companies)." },
          { rule: "Termination", details: "Release, merger, abandonment, prescription, end of necessity, estoppel, destruction, condemnation." }
        ]
      },
      {
        title: "VI. Covenants & Equitable Servitudes",
        items: [
          { rule: "Real Covenants", details: "Pour MONEY damages. WITHN : Writing, Intent, Touch & concern, Horizontal & Vertical privity, Notice." },
          { rule: "Equitable Servitudes", details: "Pour INJUNCTION. WITN : Writing (or implied from common scheme), Intent, Touch & concern, Notice." }
        ]
      },
      {
        title: "VII. Adverse Possession (OCEAN)",
        items: [
          { rule: "Éléments", details: "Open & notorious + Continuous + Exclusive + Actual + Notorious (hostile / under claim of right). Pour le statutory period." }
        ]
      },
      {
        title: "VIII. Recording Acts (le plus piégeant)",
        items: [
          { rule: "Race", details: "First to record wins. Minorité d'États (NC, LA)." },
          { rule: "Notice", details: "Subsequent BFP wins even if doesn't record first. La clé : BFP au moment de l'achat." },
          { rule: "Race-Notice", details: "Subsequent BFP wins only if records FIRST. Majorité d'États." },
          { rule: "BFP (Bona Fide Purchaser)", details: "Purchaser for value + without notice (actual, constructive, inquiry)." }
        ]
      },
      {
        title: "IX. Mortgages",
        items: [
          { rule: "Théories", details: "Lien theory (majority), title theory, intermediate." },
          { rule: "Transferts", details: "Buyer 'subject to' = pas personal liability. Buyer 'assumes' = personal liability." },
          { rule: "Foreclosure", details: "Senior mortgage forecloses → wipes out juniors (mais ils gardent claim contre debtor)." }
        ]
      }
    ],
    tips: [
      "Future interests : dessine un diagramme pour chaque hypo. C'est la seule façon.",
      "RAP : commence toujours par identifier les lives in being.",
      "Recording acts : (1) classify l'acte (race/notice/race-notice), (2) check si chaque taker est BFP."
    ]
  },
  {
    id: "conlaw",
    name: "Constitutional Law",
    weight: "~14%",
    color: "#2E5A88",
    tagline: "Standing, separation of powers, scrutiny levels. Apprends les standards.",
    sections: [
      {
        title: "I. Judicial Power & Justiciability",
        items: [
          { rule: "Standing", details: "(1) Injury in fact (concrete, particularized), (2) Causation (traceable to D), (3) Redressability." },
          { rule: "Ripeness", details: "Pas trop tôt — actual harm or immediate threat." },
          { rule: "Mootness", details: "Pas trop tard — live controversy. Exceptions : capable of repetition, voluntary cessation." },
          { rule: "Political Question", details: "Textually committed à autre branch OR pas de judicially manageable standards." }
        ]
      },
      {
        title: "II. Federal Powers",
        items: [
          { rule: "Commerce Clause", details: "Congress peut réguler : (1) channels, (2) instrumentalities, (3) activities substantially affecting interstate commerce (aggregation OK pour economic)." },
          { rule: "Taxing & Spending", details: "Conditional spending OK si : general welfare, unambiguous conditions, related to federal interest, no independent constitutional bar, no coercion (NFIB v Sebelius)." },
          { rule: "Necessary & Proper", details: "Pas un pouvoir indépendant — augmente les autres pouvoirs enumerated." },
          { rule: "10e Amendement", details: "Anti-commandeering : Feds peuvent pas forcer states à passer/enforce lois (Printz). Mais peuvent inciter (conditional funding)." }
        ]
      },
      {
        title: "III. Separation of Powers",
        items: [
          { rule: "Executive Power", details: "President : commander in chief, treaties (Senate 2/3), executive agreements, appointments, pardons (fed only)." },
          { rule: "Youngstown Framework", details: "(1) Acting with Congress authorization = max power. (2) Silence = zone of twilight. (3) Against Congress will = lowest ebb." },
          { rule: "Legislative Vetoes", details: "Unconstitutional (Chadha) — viole bicameralism + presentment." },
          { rule: "Impoundment", details: "President pas le droit de refuser de spend money already appropriated par Congress." }
        ]
      },
      {
        title: "IV. Dormant Commerce Clause",
        items: [
          { rule: "Règle", details: "States ne peuvent pas discriminate contre OR unduly burden interstate commerce." },
          { rule: "Discriminatory laws", details: "Strict scrutiny : state doit prouver important interest + no less restrictive alternative." },
          { rule: "Facially neutral mais burdens commerce", details: "Pike balancing : burden vs local benefit." },
          { rule: "Exceptions", details: "Market participant doctrine, Congressional consent, traditional state functions." }
        ]
      },
      {
        title: "V. Privileges & Immunities (Art IV § 2)",
        items: [
          { rule: "Règle", details: "Citizens of one state = same fundamental rights as residents in another state (employment, civil rights, access to courts)." },
          { rule: "Application", details: "Test : substantial reason + closely tailored. Corporations & non-citizens pas protégés." }
        ]
      },
      {
        title: "VI. Due Process & Equal Protection — Scrutiny Levels",
        items: [
          { rule: "Strict Scrutiny", details: "Suspect classifications (race, alienage, national origin) + fundamental rights. Test : compelling state interest + narrowly tailored + least restrictive means. Govt rarely wins." },
          { rule: "Intermediate Scrutiny", details: "Quasi-suspect (gender, illegitimacy). Test : important interest + substantially related." },
          { rule: "Rational Basis", details: "Everything else (age, wealth, etc.). Test : legitimate interest + rationally related. Govt almost always wins." }
        ]
      },
      {
        title: "VII. First Amendment — Speech",
        items: [
          { rule: "Content-based regulation", details: "Strict scrutiny." },
          { rule: "Content-neutral regulation", details: "Intermediate : important interest + narrowly tailored + alternative channels." },
          { rule: "Unprotected speech", details: "Incitement (Brandenburg), true threats, fighting words, obscenity (Miller), defamation, child porn." },
          { rule: "Commercial speech", details: "Intermediate scrutiny (Central Hudson)." },
          { rule: "Symbolic speech", details: "Govt may regulate si important interest + unrelated to suppression + narrowly tailored (O'Brien)." }
        ]
      },
      {
        title: "VIII. First Amendment — Religion",
        items: [
          { rule: "Free Exercise", details: "Neutral laws of general applicability OK même si burden religion (Smith). Mais : strict scrutiny if targets religion." },
          { rule: "Establishment Clause", details: "Lemon test (largely replaced) → historical practices + endorsement test. Kennedy v Bremerton : historical analysis dominant maintenant." }
        ]
      }
    ],
    tips: [
      "Question : qui agit (Congress, President, State) ? Quel pouvoir ? Quel droit affecté ?",
      "Toujours identifier le niveau de scrutiny applicable AVANT d'analyser.",
      "Standing en premier — pas de standing, pas de case."
    ]
  },
  {
    id: "civpro",
    name: "Civil Procedure",
    weight: "~14%",
    color: "#5C2E6B",
    tagline: "SMJ, PJ, Erie, joinder. Beaucoup de tests mécaniques.",
    sections: [
      {
        title: "I. Subject Matter Jurisdiction",
        items: [
          { rule: "Federal Question", details: "28 USC § 1331 : claim arising under federal law. Well-pleaded complaint rule — federal issue doit être dans le complaint." },
          { rule: "Diversity Jurisdiction", details: "§ 1332 : complete diversity (pas same state) + amount in controversy > $75,000." },
          { rule: "Supplemental Jurisdiction", details: "§ 1367 : common nucleus of operative fact. Limites pour diversity (§ 1367(b))." },
          { rule: "Removal", details: "§ 1441 : D peut remove dans federal court si fed court would have had original jurisdiction. 30 jours. Pas de removal in diversity si D est citoyen du forum." }
        ]
      },
      {
        title: "II. Personal Jurisdiction",
        items: [
          { rule: "Traditional Bases", details: "Présence in state (when served), domicile, consent." },
          { rule: "Long-arm + Constitutional", details: "État a long-arm + constitutional minimum contacts (International Shoe) + fair play & substantial justice." },
          { rule: "Specific vs General", details: "Specific : claim arises from contacts. General : at home (domicile, état d'incorporation, principal place of business pour corp)." },
          { rule: "Stream of Commerce", details: "Asahi divide → maintenant Nicastro : intentional targeting d'État requis." }
        ]
      },
      {
        title: "III. Venue & Transfer",
        items: [
          { rule: "Venue (§ 1391)", details: "(1) Any D resides if all D in same state, OR (2) substantial part of events, OR (3) catch-all si nothing else applies." },
          { rule: "Transfer (§ 1404)", details: "To any district where could have been brought, for convenience/justice." },
          { rule: "Forum Non Conveniens", details: "Common law dismissal si forum plus adequate ailleurs." }
        ]
      },
      {
        title: "IV. Erie Doctrine",
        items: [
          { rule: "Règle", details: "Federal court in diversity : federal procedure + state substantive law." },
          { rule: "Hanna Test", details: "Si Federal Rule on point : Rule wins (sauf si exceeds Rules Enabling Act)." },
          { rule: "Byrd Balancing", details: "Si no federal rule : (1) outcome determinative ? (2) state interest ? (3) federal interest ? Balance." }
        ]
      },
      {
        title: "V. Pleadings",
        items: [
          { rule: "Complaint — Rule 8(a)", details: "Short & plain statement + jurisdictional ground + relief demanded. Twombly/Iqbal : plausibility standard." },
          { rule: "Rule 12 Motions", details: "12(b)(1) SMJ, 12(b)(2) PJ, 12(b)(3) venue, 12(b)(6) failure to state claim, 12(b)(7) failure to join indispensable party." },
          { rule: "Answer", details: "Admit/deny + affirmative defenses. Waivable defenses (12(b)(2)-(5)) doivent être raised dans answer OR pre-answer motion." }
        ]
      },
      {
        title: "VI. Joinder",
        items: [
          { rule: "Rule 18 — Joinder of Claims", details: "Any claim against opposing party. Permissive." },
          { rule: "Rule 19 — Required Parties", details: "(1) Court can't accord complete relief without them, OR (2) protect their interests. Si indispensable & can't be joined → dismiss." },
          { rule: "Rule 20 — Permissive Joinder", details: "Same transaction/occurrence + common question of law/fact." },
          { rule: "Rule 14 — Impleader", details: "D may bring 3rd party who may be liable to D for all/part of claim against D (indemnity)." },
          { rule: "Rule 24 — Intervention", details: "Of right (interest impaired + not adequately represented) OR permissive." },
          { rule: "Rule 23 — Class Actions", details: "Numerosity + commonality + typicality + adequacy. Plus 23(b)(1)/(2)/(3) requirements." }
        ]
      },
      {
        title: "VII. Discovery",
        items: [
          { rule: "Scope (Rule 26(b))", details: "Anything nonprivileged + relevant + proportional to needs of case." },
          { rule: "Work Product", details: "Prepared in anticipation of litigation. Substantial need exception." },
          { rule: "Privilege", details: "Attorney-client, etc. Can be waived." }
        ]
      },
      {
        title: "VIII. Summary Judgment & Trial",
        items: [
          { rule: "Rule 56 — Summary Judgment", details: "No genuine dispute of material fact + entitled to judgment as matter of law. View evidence in light most favorable to non-movant." },
          { rule: "Rule 50 — JMOL", details: "After party has been fully heard. Reasonable jury could not find for that party." },
          { rule: "Rule 59 — New Trial", details: "Verdict against weight of evidence, excessive damages, error of law, etc." }
        ]
      },
      {
        title: "IX. Preclusion",
        items: [
          { rule: "Claim Preclusion (Res Judicata)", details: "(1) Same parties, (2) same claim (same transaction), (3) final judgment on merits, (4) court of competent jurisdiction." },
          { rule: "Issue Preclusion (Collateral Estoppel)", details: "(1) Same issue, (2) actually litigated, (3) determined by valid final judgment, (4) essential to judgment." }
        ]
      }
    ],
    tips: [
      "Toujours commencer : SMJ → PJ → Venue. Si une de ces 3 échoue, le case est out.",
      "Erie : (1) federal rule on point ? (2) si oui, Hanna. (3) Si non, Byrd balancing.",
      "12(b) motions : (2)(3)(4)(5) waivables → assert ensemble ou perdues."
    ]
  },
  {
    id: "ba",
    name: "Business Associations",
    weight: "MEE",
    color: "#A88936",
    tagline: "Pas au MBE. Mais très probable au MEE — agency, partnership, corp, LLC.",
    sections: [
      {
        title: "I. Agency",
        items: [
          { rule: "Formation", details: "Consent du principal + consent de l'agent + acting on principal's behalf + sous son contrôle. Pas de writing requis (sauf equal dignities rule)." },
          { rule: "Actual authority", details: "Express (donnée par P) ou implied (raisonnablement nécessaire pour exécuter l'express)." },
          { rule: "Apparent authority", details: "P représente à un tiers que A a autorité, le tiers s'y fie raisonnablement. P lié même sans actual authority." },
          { rule: "Ratification", details: "P approuve un acte non autorisé après coup. Conditions : P avait capacité au moment de l'acte + connaissance des faits matériels + ratifie le tout (pas par parts)." },
          { rule: "Fiduciary duties de l'agent", details: "Loyalty (pas de self-dealing, pas de competing), care, obedience, accounting. Breach → disgorgement + damages." },
          { rule: "Responsabilité du principal pour torts de l'agent", details: "Respondeat superior : employer liable pour torts dans le scope of employment. Independent contractors : généralement non, sauf inherently dangerous activity ou non-delegable duty." }
        ]
      },
      {
        title: "II. Partnership (General Partnership / UPA)",
        items: [
          { rule: "Formation", details: "2+ personnes co-owning a business for profit. Pas de writing requis. Test : sharing of profits = presumption of partnership." },
          { rule: "Partners = agents", details: "Chaque partner est agent de la partnership pour acts in ordinary course of business. Apparent authority forte." },
          { rule: "Fiduciary duties", details: "Loyalty (pas de self-dealing, pas d'usurping partnership opportunities, pas de competing) + care (gross negligence standard) + good faith." },
          { rule: "Liability", details: "JOINT AND SEVERAL pour tous obligations. Personal assets at risk. Incoming partner liable seulement avec partnership assets pour pre-existing debts." },
          { rule: "Dissociation vs Dissolution", details: "Dissociation = un partner quitte (partnership peut continuer). Dissolution = wind-up complet. RUPA permet buy-out sans dissolution." },
          { rule: "Profits & losses", details: "Default : equal shares (peu importe contribution). Modifiable par agreement." }
        ]
      },
      {
        title: "III. LLP & LLC",
        items: [
          { rule: "LLP (Limited Liability Partnership)", details: "Partnership + écran de responsabilité pour partners (pas liable pour partner co-partners' negligence ou contracts of partnership)." },
          { rule: "LLC — Formation", details: "Articles of Organization filed + operating agreement (recommandé mais pas requis). Members = owners." },
          { rule: "LLC — Gouvernance", details: "Member-managed (par défaut) OU manager-managed. Operating agreement domine." },
          { rule: "LLC — Limited liability", details: "Members not personally liable pour LLC debts. Mais piercing possible (fraud, alter ego, undercapitalization)." },
          { rule: "LLC — Fiduciary duties", details: "Managers (manager-managed) ou members (member-managed) doivent loyalty + care à la LLC. Operating agreement peut limiter (mais pas éliminer)." }
        ]
      },
      {
        title: "IV. Corporations — Formation & Structure",
        items: [
          { rule: "Formation", details: "Articles of Incorporation filed avec State + payment fees. De jure si tout OK ; de facto si bonne foi + colorable attempt + acting as corp." },
          { rule: "Promoters", details: "Pre-incorporation contracts : promoter personally liable jusqu'à novation par la corp (acceptance + release du promoter)." },
          { rule: "Piercing the corporate veil", details: "Court ignore corporate form si : (1) alter ego/instrumentality, (2) undercapitalization, (3) fraud/inequitable conduct. Plus facile pour torts que contracts." },
          { rule: "Ultra vires", details: "Acts beyond corporate purpose. Modern : limited remedy — shareholders peuvent enjoin, state peut dissolve, corp peut suer officers/directors." }
        ]
      },
      {
        title: "V. Corporations — Shareholders",
        items: [
          { rule: "Voting", details: "1 share = 1 vote par défaut. Quorum : majority of outstanding shares present. Action : majority of votes cast (sauf elections : plurality)." },
          { rule: "Voting agreements & trusts", details: "Pooling agreements (valides, enforceable). Voting trusts (10 ans max, file with corp)." },
          { rule: "Cumulative voting", details: "Pour board elections, si autorisé. Formule : (shares × directors) / (directors + 1) + 1 = shares nécessaires pour élire 1 director." },
          { rule: "Derivative suit", details: "Shareholder sues on behalf of corp pour wrong à la corp. Conditions : (1) standing au moment de l'acte, (2) demand on board (sauf futile), (3) fair representation." },
          { rule: "Direct suit", details: "Shareholder sues pour wrong à elle directement (pas à la corp). Ex : denial of voting rights, refus de paiement de dividende déclaré." },
          { rule: "Inspection rights", details: "Shareholder peut inspecter books & records si proper purpose related to interest as shareholder. Demande écrite + 5 business days notice." }
        ]
      },
      {
        title: "VI. Corporations — Directors & Officers",
        items: [
          { rule: "Business Judgment Rule", details: "Présomption : directors acted (1) en bonne foi, (2) avec care, (3) honestly believed in best interest. Renversable si breach of duty démontré." },
          { rule: "Duty of Care", details: "Reasonable director under similar circumstances. Be informed before deciding. Gross negligence standard (modern)." },
          { rule: "Duty of Loyalty", details: "No self-dealing without disclosure + approval. Conflict transactions : safe harbor if (a) disclosed + approved by disinterested directors, (b) disclosed + approved by shareholders, (c) fair to corp." },
          { rule: "Corporate opportunity doctrine", details: "Director/officer ne peut pas prendre une opportunity qui appartient à la corp sans la lui offrir d'abord. Test : line of business + interest/expectancy." },
          { rule: "Indemnification", details: "Mandatory si director wholly successful. Permissive si acted in good faith + reasonable belief in corp's best interest. Jamais pour deliberate wrongdoing." }
        ]
      },
      {
        title: "VII. Corporations — Fundamental Changes",
        items: [
          { rule: "Mergers, sale of all assets, dissolution", details: "Require : (1) board resolution, (2) shareholder approval (majority de outstanding shares typiquement), (3) filing." },
          { rule: "Dissenters/appraisal rights", details: "Shareholder qui dissent peut demander fair value of shares en cash. Disponible pour : merger, sale of all assets, certains amendments. Strict procedure required." },
          { rule: "Short-form merger", details: "Parent owning 90%+ peut absorber subsidiary sans shareholder vote." }
        ]
      },
      {
        title: "VIII. Securities — 10b-5 & 16(b) (highly-tested)",
        items: [
          { rule: "Rule 10b-5", details: "Anti-fraud. Éléments : (1) misrep/omission of material fact, (2) scienter (intent or recklessness), (3) in connection with purchase/sale, (4) reliance, (5) damages, (6) interstate commerce/national exchange." },
          { rule: "Insider trading", details: "Trading on material non-public information by insider OR tippee (qui sait que tipper a breached duty + tipper benefited). Misappropriation theory aussi." },
          { rule: "Section 16(b)", details: "Short-swing profits. Officer/director/10%+ shareholder doit disgorge profits sur achat+vente (ou vente+achat) dans 6 mois. Strict liability — pas besoin de scienter." }
        ]
      }
    ],
    tips: [
      "Au MEE, la question signale souvent : 'corporation' / 'partnership' / 'LLC' → identifie le bon corps de règles d'abord.",
      "BJR est ton ami : présomption de validité, charge renversée seulement avec preuve.",
      "10b-5 et 16(b) reviennent souvent. Mémorise les éléments par cœur."
    ]
  },
  {
    id: "mee_only",
    name: "MEE-only (survol)",
    weight: "MPT",
    color: "#6B6459",
    tagline: "Retirées du MEE en juillet 2026. Peuvent apparaître au MPT avec ressources fournies — connais juste l'essentiel.",
    sections: [
      {
        title: "I. Conflict of Laws",
        items: [
          { rule: "Tort — approches", details: "(1) Place of injury (1st Restatement, traditional). (2) Most significant relationship (2nd Restatement, majority modern). (3) Governmental interest analysis." },
          { rule: "Contract — approches", details: "(1) Place of contracting (1st). (2) Most significant relationship (2nd, majority). Choice of law clause généralement enforced sauf no relationship + violates public policy." },
          { rule: "Domicile", details: "Physical presence + intent to remain indefinitely. Une seule à la fois. Change par moving + new intent." },
          { rule: "Full Faith & Credit", details: "Final judgment of one state must be recognized par les autres, sauf : no SMJ/PJ ou fraud." }
        ]
      },
      {
        title: "II. Family Law",
        items: [
          { rule: "Marriage — formation", details: "License + ceremony (most states). Common law marriage : reconnue dans ~10 états (cohabitation + intent + holding out)." },
          { rule: "Divorce — grounds", details: "No-fault (irreconcilable differences) disponible partout. Fault grounds (adultery, cruelty, desertion) encore disponibles dans certains états." },
          { rule: "Property division", details: "Community property states (~9) : marital property split 50/50. Equitable distribution states (majority) : just division (pas forcément égal)." },
          { rule: "Alimony", details: "Need + ability to pay. Types : permanent, rehabilitative, lump sum. Modifiable si circumstances changent (sauf lump sum)." },
          { rule: "Child custody — best interests", details: "Multi-factor. Considérations : health, environment, child's preferences (age-dependent), parents' fitness, history of abuse." },
          { rule: "Child support — guidelines", details: "Income shares model (majority) ou percentage of income. Modifiable si substantial change of circumstances." }
        ]
      },
      {
        title: "III. Trusts & Estates",
        items: [
          { rule: "Will — formalities", details: "Writing + testator's signature + 2 witnesses (most states). Holographic will (handwritten, signed) reconnu dans ~25 états sans witnesses." },
          { rule: "Revocation", details: "By subsequent writing (express ou inconsistent) OU physical act (burning, tearing) with intent." },
          { rule: "Intestate succession", details: "No will → state statute. Spouse + descendants prioritaires. Per stirpes vs per capita selon état." },
          { rule: "Trust — éléments", details: "(1) Settlor with intent, (2) ascertainable beneficiaries, (3) trust property (res), (4) trustee (court will appoint if missing), (5) legal purpose." },
          { rule: "Trustee duties", details: "Loyalty + care + impartiality + segregation of trust assets + accounting. No self-dealing." },
          { rule: "RAP for trusts", details: "Future interests must vest within 21 ans + life in being. Modern trend : abolished or modified by USRAP (90 years wait-and-see)." }
        ]
      },
      {
        title: "IV. Secured Transactions (UCC Art. 9)",
        items: [
          { rule: "Attachment — 3 éléments", details: "(1) Value given by secured party, (2) debtor has rights in collateral, (3) security agreement (signed by debtor OR creditor in possession/control)." },
          { rule: "Perfection — méthodes", details: "(1) Filing financing statement (UCC-1) — most general. (2) Possession (for goods, instruments). (3) Control (for deposit accounts, investment property). (4) Automatic (PMSI in consumer goods)." },
          { rule: "PMSI (Purchase Money Security Interest)", details: "Seller financing the goods purchased. Super-priority : perfect within 20 days of debtor's possession → priority over earlier-filed SI." },
          { rule: "Priority — règles", details: "Perfected > unperfected. Among perfected : first to file/perfect wins (whichever first). PMSI special rules." },
          { rule: "Default & remedies", details: "Secured party may repossess (sans breach of peace) + sell (commercially reasonable). Notice à debtor required. Deficiency permitted (sauf consumer goods sous certaines conditions)." }
        ]
      }
    ],
    tips: [
      "Ces 4 matières sont retirées du MEE pour juillet 2026 mais peuvent apparaître au MPT — avec sources fournies.",
      "Ne consacre pas plus de 4 h à chacune. Survole les concepts de base, c'est tout.",
      "Au MPT, suis UNIQUEMENT les sources du dossier — ne cite jamais une règle vue ici sans qu'elle apparaisse dans le file/library."
    ]
  }
];
