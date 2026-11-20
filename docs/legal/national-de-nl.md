# National layer: Germany and the Netherlands

Checked on 20 November 2026. Companion to `sources-verified.md` (EU level). Scope: a consumer-loan file summarised by an AI assistant for a loan officer, with a firewall in front of an external cloud LLM.

How the sources were read: German and Dutch statute text was downloaded today from the official consolidated-law sites and read as raw page text (not through a summariser). The German promulgated act was read from the Federal Law Gazette PDF. The Dutch bill status page (eerstekamer.nl) was read through a fetch tool that summarises, so its wording is relayed, not copied. Where a site refused the request it is listed under "Could not verify".

## Key findings

1. **Germany transposed the new Consumer Credit Directive on time; the Netherlands did not.** The German act is in force from today. The Dutch bill is still in the Senate, with no Staatsblad publication and no commencement date.
2. **In Germany the three Article 18 rules sit in three different acts.** The special-categories ban is in the Civil Code, the Banking Act and the Data Protection Act. The right to human intervention and the rejection notice are in the Data Protection Act (BDSG section 30), not in the Civil Code.
3. **BDSG section 31 no longer exists.** It was repealed today and replaced by a new section 37a "Scoring", the legislator's answer to the SCHUFA judgment. Any citation of section 31 is out of date.
4. **Section 37a is stricter than the directive.** A probability score may not be built from special categories, nor from name, age, sex, address, social-network data or bank-account in- and outflows. If the assistant ever outputs a likelihood-of-repayment number, this section applies.
5. **In the Netherlands, today, there is no national rule that bans special categories in a credit assessment or gives a right to human intervention.** Only the GDPR and the Dutch implementation act (UAVG) apply. The pending bill would add the ban as Wft article 4:34a.
6. **The Dutch bill contains a rule that fits the firewall exactly:** a lender may process special-category data only in order to strip it out of what the consumer supplied. It is not law yet.
7. **National identification numbers should be blocked, not pseudonymised like a name.** German tax ID: a private body may process it only for exchanges with the tax authorities or where a law expressly says so. Dutch BSN: only for purposes laid down by law. Neither country has a rule found here that allows it for a credit summary.
8. **The official English translations of the BGB and BDSG are years behind** (2021) and still show the old text. Do not cite them for these provisions.

## Where the two countries differ from the EU core and from each other

| Topic | EU core | Germany | Netherlands |
|---|---|---|---|
| CCD2 transposition on 20 Nov 2026 | Must apply from today (Art. 48) | In force today: Act of 12 May 2026, BGBl. 2026 I Nr. 139 | Not in force: bill 36924 pending in the Senate |
| Special categories in the creditworthiness check | Art. 18(3): must not be included | BGB s. 505b(2), KWG s. 18a(4), BDSG s. 30(5); also excludes social-network data | Nothing in force. Proposed Wft art. 4:34a, with an explicit "process only to remove" exception |
| Human intervention | Art. 18(8) | BDSG s. 30(6) | Nothing in force; not in the bill text as introduced |
| Information on rejection | Art. 18(9) | BGB s. 505a(1) third sentence; BDSG s. 30(7) | Nothing new in force found |
| Scoring rules beyond the GDPR | None (GDPR Art. 22 only) | BDSG s. 37a: closed list of banned inputs, right to a decision by a natural person | None. UAVG art. 40 exception does not cover profiling |
| National ID number | GDPR Art. 87 leaves it to Member States | AO s. 139b(2): tax authorities' purposes or express legal provision; "without consent" wording | UAVG art. 46: only to execute the law that prescribes it or purposes set by law; no consent route in the text |
| Criminal-offence data | GDPR Art. 10 | Not checked | UAVG art. 31-33; art. 33(2)(a) lets a controller use it to assess a request from the person |
| Bank outsourcing | DORA Art. 30 for ICT contracts | KWG s. 25b | Wft art. 3:18 |

## Could not verify

1. **Where the Netherlands will implement Art. 18(8) and 18(9).** The bill as introduced (Kamerstuk 36924 nr. 2) has no human-intervention text. It may be in a decree amending the Bgfo; none was found.
2. **The amended Dutch bill** (Senate document A, after the 6 October 2026 vote). Closed on 20 Nov 2026: read at https://www.eerstekamer.nl/behandeling/20261006/gewijzigd_voorstel_van_wet_2/document3/f=/vn1lmfe0iuo0.pdf. Article 4:34a is in it: no special categories or social-network data in the assessment (lid 1), processing only to remove them from what the consumer supplied (lid 2), consumer may inspect what was processed (lid 3). Not law.
3. **Whether a Dutch bank may use the BSN for a consumer-credit application.** No statute allowing it was found. The Dutch DPA page on the BSN refused the request (HTTP 403). The conclusion "not allowed" is an inference from UAVG art. 46.
4. **German explanatory memorandum** (BT-Drs. 21/1851). Download failed (TLS error). The mapping of German provisions to Art. 18(3), (8), (9) is my reading of the statutory text, not the legislator's own table.
5. **EGBGB changes** (Art. 247 and others). Known only from a secondary listing (buzer.de); text not read.
6. **Two later amendments to the BDSG.** The official site notes a change by Art. 3 of an Act of 3 July 2026 (BGBl. 2026 I Nr. 199) as "not yet fully processed", and buzer.de mentions Art. 10 of an Act of 22 October 2026 (BGBl. 2026 I Nr. 320). Closed on 20 Nov 2026: both were read in the Federal Law Gazette. Nr. 199 Art. 3 changes only BDSG § 62 Abs. 6 and § 70 Abs. 1 (https://www.recht.bund.de/bgbl/1/2026/199/VO.html). Nr. 320 does not amend the BDSG; its Art. 10 amends the transposing Act itself by deleting its Article 11 Nr. 2, a FinDAG change (https://www.recht.bund.de/bgbl/1/2026/320/VO.html). § 30 and § 37a are as enacted by BGBl. 2026 I Nr. 139 Art. 3.
7. **BaFin cloud guidance and MaRisk AT 9; DNB good practice on outsourcing.** Not read (dnb.nl returned 403).
8. **Dutch regulator publication.** The AFM and DNB report on AI exists (found by search) but neither PDF could be opened; no sentence is quoted from it.
9. **UAVG articles 23 to 29** and article 30 paragraph 3 onwards. Closed on 20 Nov 2026: articles 22 to 33 were read in full at https://wetten.overheid.nl/BWBR0040940/ (text in force from 1 September 2026). No exception names credit providers. Article 30 lid 3 onder b covers insurers and insurance intermediaries only. Article 23 onder c allows special-category data only as a supplement to lawful processing of criminal-law data. Article 23a is not yet in force.
10. **Currency of the English translation of the Fiscal Code** (it exists; not compared with the German text).

---

## Germany

### 1. Transposition of Directive (EU) 2023/2225

**The act**

- (a) Gesetz zur Umsetzung der Richtlinie (EU) 2023/2225 über Verbraucherkreditverträge und zur Regelung der Förderung klimaneutraler Mobilität, signed 12 May 2026, BGBl. 2026 I Nr. 139, published 18 May 2026. Article 16 is the commencement clause. Article 1 amends the BGB, Article 2 the EGBGB, Article 3 the BDSG, Article 9 the KWG.
- (b) Art. 16(1): "Dieses Gesetz tritt vorbehaltlich des Absatzes 2 am 20. November 2026 in Kraft." The act enters into force on 20 November 2026, apart from a few provisions that started the day after publication.
- (c) https://www.recht.bund.de/bgbl/1/2026/139/VO.html (metadata page and the "Regelungstext" PDF linked from it). Article-by-article listing: https://www.buzer.de/gesetz/17529/l.htm (secondary).
- (d) VERIFIED. Gazette page and PDF text read today. The consolidated BGB, BDSG and KWG on gesetze-im-internet.de already show the new wording, and the BDSG and KWG status lines cite this act.
- (e) No English version of the act found.

**Art. 18(3), no special categories**

- (a) BGB section 505b(2), second sentence. Mirrored for banks in KWG section 18a(4), second sentence, and for database data in BDSG section 30(5).
- (b) "Die Informationen dürfen bei Allgemein-Verbraucherdarlehen keine besonderen Kategorien personenbezogener Daten gemäß Artikel 9 Absatz 1 der Verordnung (EU) 2016/679 umfassen." For general consumer loans, the information used for the assessment must not include GDPR Article 9(1) special categories. Section 505b(3) adds that information must not be taken from social networks.
- (c) https://www.gesetze-im-internet.de/bgb/__505b.html ; https://www.gesetze-im-internet.de/kredwg/__18a.html ; https://www.gesetze-im-internet.de/bdsg_2018/__30.html
- (d) VERIFIED. Note the limit: the ban applies to "Allgemein-Verbraucherdarlehen" (general consumer loans), not to mortgage-type consumer loans.
- (e) https://www.gesetze-im-internet.de/englisch_bgb/ exists but states it covers amendments up to the Act of 10 August 2021. Its section 505b is the old text, without this sentence. Do not use it. No English KWG on that site (404).

**Art. 18(8), human intervention**

- (a) BDSG section 30(6).
- (b) "Beinhaltet im Fall von Allgemein-Verbraucherdarlehensverträgen die Kreditwürdigkeitsprüfung eine automatisierte Verarbeitung personenbezogener Daten, kann der Darlehensnehmer vom Darlehensgeber das Eingreifen einer Person verlangen." Where the assessment involves automated processing, the borrower can demand that a person steps in: an explanation of the assessment and its logic, the chance to state their view, and a review of the assessment and the decision. The lender must tell the borrower about these rights once the automated processing is finished.
- (c) https://www.gesetze-im-internet.de/bdsg_2018/__30.html
- (d) VERIFIED. The trigger is "involves automated processing", the same wide wording as the directive, not the "solely automated" test of GDPR Article 22. A full-text search of the BGB found no human-intervention clause there.
- (e) https://www.gesetze-im-internet.de/englisch_bdsg/ covers amendments only up to the Act of 23 June 2021; it has the old section 30. Outdated.

**Art. 18(9), information on rejection**

- (a) BGB section 505a(1), third sentence; BDSG section 30(7).
- (b) BGB: "Wenn der Darlehensgeber entscheidet, den Darlehensvertrag nicht abzuschließen, muss er dies dem Darlehensnehmer unverzüglich mitteilen". The lender must tell the borrower without delay and, where appropriate, refer them to debt-advice services. BDSG s. 30(7): on rejection, the lender must also say that the assessment relied on automated processing and tell the borrower about the right to review by a person and how to contest the decision.
- (c) https://www.gesetze-im-internet.de/bgb/__505a.html ; https://www.gesetze-im-internet.de/bdsg_2018/__30.html
- (d) VERIFIED.
- (e) As above: English translations outdated.

Other sections looked at: BGB s. 505c (property valuation, not relevant), s. 505d (sanctions for a faulty assessment: reduced interest, borrower may terminate), s. 505e (power to issue guidelines for mortgage-type loans). Section 505b(4) requires the lender to document the procedures and data the assessment relies on.

### 2. National data-protection rules

**BDSG section 31: repealed**

- (a) BDSG section 31, removed by Article 3 of the Act of 12 May 2026.
- (b) The official text now reads "§ 31 (weggefallen)". The section is gone.
- (c) https://www.gesetze-im-internet.de/bdsg_2018/__31.html ; Gazette text Art. 3 no. 1(a).
- (d) VERIFIED.
- (e) The English translation still prints the old section 31 ("Protection of commercial transactions in the case of scoring and credit reports"). Outdated.

**BDSG section 37a "Scoring": new**

- (a) BDSG section 37a(1), (2), (4), (5), inserted by the same Article 3.
- (b) Para 2 no. 1: "für die Erstellung folgende Daten nicht genutzt werden: a) besondere Kategorien personenbezogener Daten ... b) das Alter, das Geschlecht, der Name der betroffenen Person oder personenbezogene Daten aus der Nutzung sozialer Netzwerke, c) Informationen über Zahlungseingänge und -ausgänge auf und von Bankkonten und d) Anschriftendaten". Probability scores may be created or used only if these data were not used to build them. Para 5: the person has the right to contest, to state their view and to "Entscheidung einer natürlichen Person" (a decision by a natural person). Para 4: on request, the score creator must disclose the data used, the weighting of the most influential criteria and the recipients.
- (c) https://www.gesetze-im-internet.de/bdsg_2018/__37a.html
- (d) VERIFIED as to today's text. Not checked: whether the later acts listed under "Could not verify" no. 6 touched it. A cross-read against buzer.de showed the same wording in paragraphs 1 and 5.
- (e) Not in the English translation.

**BDSG section 37: automated individual decisions**

- (a) BDSG section 37(1), (2).
- (b) The extra exception to GDPR Article 22 applies only "wenn die Entscheidung im Rahmen der Leistungserbringung nach einem Versicherungsvertrag ergeht". It covers insurance claims only and gives nothing to a lender.
- (c) https://www.gesetze-im-internet.de/bdsg_2018/__37.html
- (d) VERIFIED.
- (e) English translation exists (outdated overall; this section not compared).

**BDSG section 22: special categories**

- (a) BDSG section 22(1) no. 1 (a)-(d) for private bodies; section 22(2) safeguards.
- (b) The permitted cases for private bodies are social security rights, health care, public health and "aus Gründen eines erheblichen öffentlichen Interesses zwingend erforderlich". None covers a credit assessment. Para 2 lists safeguards, among them "Pseudonymisierung personenbezogener Daten" and "Verschlüsselung personenbezogener Daten".
- (c) https://www.gesetze-im-internet.de/bdsg_2018/__22.html
- (d) VERIFIED. That no ground fits lending is my reading of the list.
- (e) English translation exists; not compared.

### 3. Tax identification number

- (a) Abgabenordnung (AO) section 139b(2), second sentence, no. 1.
- (b) "Andere öffentliche oder nicht-öffentliche Stellen dürfen ohne Einwilligung der betroffenen Person die Identifikationsnummer nur verarbeiten, soweit dies für Datenübermittlungen zwischen ihnen und den Finanzbehörden erforderlich ist oder eine Rechtsvorschrift die Verarbeitung der Identifikationsnummer ausdrücklich erlaubt oder anordnet". Without the person's consent, a private body may process the tax ID only for data exchange with the tax authorities or where a law expressly allows or orders it. No. 2 also forbids organising files by the number except for those exchanges.
- (c) https://www.gesetze-im-internet.de/ao_1977/__139b.html
- (d) VERIFIED.
- (e) https://www.gesetze-im-internet.de/englisch_ao/ exists (page responds); not compared with the German text.

Firewall consequence (analysis): a bank holds the tax ID lawfully for tax reporting, but a loan summary sent to a cloud LLM is not a "data transmission with the tax authorities". Treat the number as blocked, stricter than a name.

### 4. Outsourcing and cloud

- (a) Kreditwesengesetz (KWG) section 25b(1)-(3).
- (b) "Das Institut bleibt bei einer Auslagerung für die Einhaltung der vom Institut zu beachtenden gesetzlichen Bestimmungen verantwortlich." The bank stays responsible; it must keep an outsourcing register, have a written agreement with instruction and termination rights, and keep BaFin's audit rights intact, also for providers outside the EEA.
- (c) https://www.gesetze-im-internet.de/kredwg/__25b.html
- (d) VERIFIED. BaFin cloud guidance and MaRisk AT 9: UNVERIFIED (not read).
- (e) None on gesetze-im-internet.de.

DORA: Regulation (EU) 2022/2554 applies to credit institutions (Art. 2(1)(a)) from 17 January 2025 (Art. 64). Article 30 "Key contractual provisions" sets what a contract with an ICT third-party provider must contain. VERIFIED on the Publications Office copy, http://publications.europa.eu/resource/celex/32022R2554 (EUR-Lex itself returned an empty HTTP 202).

### 5. Regulator publication

- Title: Orientierungshilfe "Künstliche Intelligenz und Datenschutz", Version 1.0. Publisher: Datenschutzkonferenz (DSK), the conference of the federal and state data protection authorities. Date: 6 May 2024.
- Link: https://www.datenschutzkonferenz-online.de/media/oh/20240506_DSK_Orientierungshilfe_KI_und_Datenschutz.pdf
- Most relevant sentence (section "Keine automatisierte Letztentscheidung"): "Eine lediglich formelle Beteiligung eines Menschen im Entscheidungsprozess ist nicht ausreichend." A merely formal human sign-off is not enough; the person deciding needs real room to decide.
- Also relevant, paraphrased (margin no. 49): removing names and addresses from the input is normally not enough to avoid entering personal data, because the person can often be identified from context.
- VERIFIED (PDF read today). It is general guidance on AI applications such as LLMs, not specific to credit.

---

## Netherlands

### 1. Transposition of Directive (EU) 2023/2225

**Status: late**

- (a) Bill 36924, "Implementatiewet herziene richtlijn consumentenkrediet". It amends the Wet op het financieel toezicht (Wft), Book 7 of the Civil Code, the Wet handhaving consumentenbescherming and the Overgangswet nieuw Burgerlijk Wetboek.
- (b) Steps shown on the Senate page: submitted 1 April 2026; adopted by the House of Representatives on 6 October 2026; Senate finance committee report 3 November 2026, the committee is waiting for the government's reply. No Senate vote, no Staatsblad number. Bill Article V: "Deze wet treedt in werking op een bij koninklijk besluit te bepalen tijdstip". Commencement is left to a royal decree.
- (c) https://www.eerstekamer.nl/wetsvoorstel/36924_implementatiewet_herziene (status) ; https://zoek.officielebekendmakingen.nl/kst-36924-2.html (bill as introduced).
- (d) VERIFIED that the act is not in force on 20 November 2026: the status page shows no adoption, and the consolidated Wft (version in force since 29 September 2026), Bgfo (since 30 October 2026) and Civil Code Book 7 (since 8 October 2026) do not contain the new rules. The Book 7 title still reads "Bepalingen ter uitvoering van richtlijn nr. 2008/48/EG". The status page was read through a summarising fetch tool.
- (e) No English version found.

Consequence (analysis): a directive does not bind a private lender directly. Until the Dutch act starts, Article 18(3), (8) and (9) cannot be cited as Dutch law against a bank; the GDPR and the UAVG still apply. A demo that claims "compliant with Dutch CCD2 law" would be wrong today.

**Rules in force today**

- (a) Wft article 4:34(1)-(2); Besluit Gedragstoezicht financiële ondernemingen Wft (Bgfo) articles 113, 114, 115.
- (b) Wft 4:34(1): the lender "wint ... informatie in over diens financiële positie en beoordeelt ... of het aangaan van de overeenkomst ... verantwoord is". The lender must gather information on the consumer's financial position and assess whether the credit is responsible. Bgfo 113: no credit above EUR 1000 without sufficient recorded information. Bgfo 114: above EUR 250 the lender must consult the credit register. Bgfo 115: the lender must lay down and apply its assessment criteria.
- (c) https://wetten.overheid.nl/BWBR0020368/ (Wft) ; https://wetten.overheid.nl/BWBR0020421/ (Bgfo) ; https://wetten.overheid.nl/BWBR0005290/ (Civil Code Book 7).
- (d) VERIFIED. None of these mentions special categories or human intervention. The only "menselijke tussenkomst" in the Bgfo is article 77d, about online tools in distance selling, not the credit assessment.
- (e) No official English translation found on wetten.overheid.nl (not searched exhaustively).

**Art. 18(3) in the bill**

- (a) Proposed Wft article 4:34a(1)-(3) (bill as introduced, Article I, part L).
- (b) "Een aanbieder van krediet, niet zijnde hypothecair krediet, betrekt bij de beoordeling ... geen bijzondere categorieën van persoonsgegevens of persoonsgegevens die via digitale sociale netwerken zijn verkregen." A non-mortgage lender must not use special categories or social-network data in the assessment. Para 2 allows processing special categories only where it serves to remove them from the information the consumer supplied and is necessary to reach the assessment; para 3 gives the consumer access to what was processed that way. The bill also adds to 4:34(1): "De beoordeling mag niet uitsluitend gebaseerd zijn op de kredietgeschiedenis van de consument."
- (c) https://zoek.officielebekendmakingen.nl/kst-36924-2.html
- (d) VERIFIED as a proposal only. Not law. The version amended in the House was not read.
- (e) None.

**Art. 18(8) and 18(9)**

- UNVERIFIED. The bill as introduced contains no "menselijke tussenkomst" clause. The only automated-processing clause found is a duty to tell the consumer when an offer was personalised by automated processing (Book 7 amendment). Where human intervention and the rejection notice will be implemented was not established.

### 2. National data-protection rules (UAVG, version in force since 1 September 2026)

Source for all: https://wetten.overheid.nl/BWBR0040940/ . No official English translation found.

**Articles 22 to 30, special categories**

- (a) UAVG article 22(1)-(2); article 30(1)-(2).
- (b) Art. 22(1) repeats the ban: processing of the listed data is "verboden". Art. 22(2)(a) lifts it where "de betrokkene uitdrukkelijke toestemming heeft gegeven". Art. 30 lifts the health-data ban for named actors only: administrative bodies, pension funds, employers, schools, probation and child-protection bodies. No lender is named in the paragraphs read.
- (d) VERIFIED for articles 22 and 30(1)-(2). Articles 23 to 29 and 30(3) onwards: not read.

**Articles 31 to 33, criminal-offence data**

- (a) UAVG articles 31, 32, 33(2)(a).
- (b) Art. 31: such data may be processed "alleen ... voor zover dit krachtens de artikelen 32 en 33 is toegestaan". Art. 33(2)(a) allows a controller to process it for its own purposes "ter beoordeling van een verzoek van betrokkene om een beslissing over hem te nemen of aan hem een prestatie te leveren", that is, to assess a request by the person for a decision or a service.
- (d) VERIFIED. Analysis: this could cover a bank looking at fraud history for a loan request. It is a ground for the bank's own processing, not a licence to send the data to a cloud LLM. Keep it local.

**Article 40, automated decisions**

- (a) UAVG article 40(1)-(3).
- (b) GDPR Article 22(1) does not apply where the automated decision, "anders dan op basis van profilering", is necessary for a legal obligation or a task in the public interest. Para 3: for private controllers the safeguards are met if "het recht op menselijke tussenkomst", the right to state a view and the right to contest are secured.
- (d) VERIFIED. The exception excludes profiling, so it does not cover credit scoring. A lender falls back on GDPR Article 22(2).

**Article 46, national identification number**

- (a) UAVG article 46.
- (b) "Een nummer dat ter identificatie van een persoon bij wet is voorgeschreven, wordt bij de verwerking van persoonsgegevens slechts gebruikt ter uitvoering van de desbetreffende wet dan wel voor doeleinden bij de wet bepaald." A number prescribed by law to identify a person may be used only to carry out that law or for purposes laid down by law.
- (d) VERIFIED. As read today the article is this single sentence.

### 3. BSN in a loan file

- (a) UAVG article 46 (above); Wet algemene bepalingen burgerservicenummer (Wabb) article 1 (definition of "gebruiker") and article 10; Algemene wet inzake rijksbelastingen (AWR) article 47b.
- (b) Wabb art. 1: a non-government user is one "voor zover deze werkzaamheden verricht waarbij het gebruik ... van het burgerservicenummer bij of krachtens de wet is voorgeschreven". A private party is a BSN user only for work where a law prescribes the BSN. Wabb art. 10: government bodies may use it for their tasks. AWR art. 47b: the customer must give the BSN to the party obliged to report tax data. That is the legal footing for a bank holding a BSN at all, and it is tied to tax reporting.
- (c) https://wetten.overheid.nl/BWBR0022428/ (Wabb, version in force since 11 November 2025) ; https://wetten.overheid.nl/BWBR0002320/ (AWR, since 1 October 2026).
- (d) VERIFIED for the three provisions. UNVERIFIED: whether any statute allows the BSN in a consumer-credit assessment. None was found, and the regulator's page could not be opened.
- (e) No official English translation found.

Firewall consequence (analysis): the Dutch rule has no consent route in its text, so it is stricter than the German one. Block the BSN outright. A name can be pseudonymised; a BSN in a prompt to an external model has no legal purpose to rely on.

### 4. Outsourcing and cloud

- (a) Wft article 3:18(1)-(3).
- (b) "Indien een financiële onderneming ... werkzaamheden uitbesteedt aan een derde, draagt de financiële onderneming er zorg voor dat deze derde de ... van toepassing zijnde regels naleeft." A financial firm that outsources must make sure the third party complies with the rules that apply to the firm; further rules on outsourcing risk are set by decree.
- (c) https://wetten.overheid.nl/BWBR0020368/
- (d) VERIFIED. DNB good practice on outsourcing: UNVERIFIED (dnb.nl returned 403).
- (e) None found.

DORA applies as in Germany: Article 2(1)(a), Article 30, applicable since 17 January 2025.

### 5. Regulator publication

- Title: "The impact of AI on the financial sector and supervision", joint report of AFM and DNB, 2024 (the DNB news page gives 9 April 2024 according to the search result).
- Links: https://www.afm.nl/~/profmedia/files/rapporten/2024/ai-rapport-en.pdf ; https://www.dnb.nl/media/gepbbikm/ai.pdf ; news page https://www.dnb.nl/en/sector-news/supervision-2024/afm-and-dnb-publish-report-on-the-impact-of-ai-on-the-financial-sector-and-supervision/
- UNVERIFIED. Existence and title come from a web search; the AFM download failed (TLS error) and dnb.nl refused the request. No sentence is quoted. Open it in a browser before citing it.
- Autoriteit Persoonsgegevens: site refused the request (403); nothing verified.
