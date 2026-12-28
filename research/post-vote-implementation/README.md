# Post-vote implementation: Baltimore ballot measures, 2016-2024

Research cutoff: 2026-12-27. Chapter 5: From the Stoop Up. This is a research-staging package, not a published chapter or an active dataset. It follows the existing research/ convention. Public registries, ballot facts, chapter visibility and roadmap checkboxes are unchanged.

## Evidence and integration

bond_evidence.csv contains 50 financial observations. Each source_id resolves to an exact URL in sources.csv; source_locator identifies the relevant table or section. sources.csv uses the seven-column data/sources.csv schema. It is a package registry, not a replacement for the public or existing research registry. Reuse existing public IDs b24-archives, b24-harbor-opinion and wypr-2024-11-06-e. Before public integration, deduplicate URLs against both registries, including existing research-city-cip, research-city-financials and research-dhcd-ahtf.

All non-authorization observations remain unattributed to an election cohort. Blank fields are not zero. Do not sum subset, category and total rows. School appropriations are subsets of annual GO budgets. Capital Projects Fund expenditures include non-GO sources and legacy projects; they are accounting expenditures, not necessarily cash payments. Authorized-but-unissued balances are legal borrowing capacity, not unspent cash. Restricted fund balance and contractual commitments are separate measures. No implementation ratio is supported.

This package preserves all 50 observations from the research handoff in a compact schema; common interpretation notes are recorded here. It does not activate data/datasets.csv. Before activation, stage immutable raw inputs locally in data/raw/, write a reproducible prep script, register the dataset and sources, reconcile figures, and load through read_dataset(). Python CSV/source-link checks were performed during preparation. Rscript and Quarto were unavailable; repository R checks, regression tests, render, site checks and CI were not run.

## A. Bond authorization vs. implementation

### Approved ceilings

Amounts are millions of dollars. All A-D questions passed. Totals are arithmetic sums, not issuance or spending. Sources: impl-election-2016, impl-election-2018, impl-election-2020, impl-election-2022 and b24-archives, Bond Issues A-D.

| Election | Housing | School | Community/economic development | Facilities/infrastructure | Total |
|---|---:|---:|---:|---:|---:|
| 2016 | 6 | 34 | 45 | 45 | 130 |
| 2018 | 10 | 38 | 47 | 65 | 160 |
| 2020 | 12 | 38 | 38 | 72 | 160 |
| 2022 | 14 | 38 | 36 | 72 | 160 |
| 2024 | 20 | 55 | 50 | 125 | 250 |

Combined authorization: $860 million. Earlier D titles were Recreation & Parks & Public Facilities. The Archives mislabels 2020 C Affordable Housing Loan although its operative text concerns community/economic development. Preserve this anomaly. Do not overwrite certified repository vote counts with older 2024 Archives totals.

### Appropriations and issuance

The FY2025 adopted summary reports $80 million GO capital budgets in each FY2022-FY2025. FY2026 adopted GO funding is $125 million, including $27.5 million for school facilities. FY2023 school GO funding is reported as $19 million; that passage was inspected through search text only, not a retrieved full PDF. Sources: impl-budget-fy25, Capital Funds; impl-budget-fy26, Capital Funds and GO sections; impl-budget-fy23, school discussion.

Budget books associate the 2020 vote with FY2022-23, the 2022 vote with FY2024-25 and the 2024 vote with FY2026-27. These relationships do not allocate actual bond proceeds. Only a CIP's first year is adopted. The FY2027 amount in the FY2026 book is therefore recorded as planned. Planning separately reports later FY2027 adoption; its adopted dollar tables were not extracted. Source: impl-cip-resources, report guide and FY2027 section.

The FY2019 CAFR reports Series 2019-A $64,855,000 and 2019-B $21,145,000 issued May 21, 2019, but gives an inconsistent combined $85,000,000. Preserve individual figures without silently correcting the aggregate. No election-cohort attribution is established. Source: impl-cafr-fy19, Fixed Rate General Obligation Bonds.

The FY2024 governmental GO roll-forward reports a dash in New Debt Issued, recorded as zero for that table only. It does not establish no capital spending or no other borrowing. Finance's offering index lists relevant GO statements, but an offering index is not final closing evidence. Sources: impl-acfr-fy24; impl-official-statements; impl-finance-reports.

### Expenditures and balances

Authorized but unissued totals were $435,539,000 at June 30, 2019 and $561,536,000 at June 30, 2024. The CSV preserves selected purpose categories. These span authorization vintages; legacy categories do not map cleanly to ballot A-D. The 2024 balance predates that year's vote. Sources: impl-cafr-fy19 and impl-acfr-fy24, GO debt summaries.

FY2024 Capital Projects Fund expenditures were $184,926,000 and restricted fund balance $48,593,000. Governmental capital commitments were $30,865,000. Historical fund expenditures are also preserved. These are not referendum-specific GO spending or unspent-proceeds totals. Source: impl-acfr-fy24, fund statistics and commitments disclosure.

## B. Major Charter amendments: post-vote status

### Children and Youth Fund: 2016 E

Article I section 13 requires an annual appropriation of at least $0.03 per $100 taxable assessed value, protects carryover and limits replacement of the FY2017 baseline. FY2024 and FY2025 budget amounts were $14,225,000 and $15,152,000, not verified grants paid. Sources: impl-youth-charter; impl-budget-fy25.

Code names BCYF Inc. fiscal agent and identifies the 2020 transition through Ordinance 20-363. Current provisions cite Ordinance 26-114 and require quarterly grantee fiscal reporting, annual Board/Finance reports, and needs assessments and Comptroller performance audits beginning FY2027 and every three years thereafter. Requirements are not proof of completion. Sources: impl-youth-agent; impl-youth-reporting.

Brew's November 20, 2025 account attributes about $75 million spent since 2020 to the IG review, not a reconciled grantee-payment total. Missing audit submissions are not proof audits never occurred. The OIG index lists November 19, 2025 preliminary review and November 18, 2026 follow-up; underlying later findings/responses were not retrieved. Sources: impl-youth-brew; impl-youth-oig-index.

### Affordable Housing Trust Fund: 2016 J

The Charter fund is separate from housing GO authorization. Ordinance 18-215 dedicates yield-excise-tax proceeds up to $16 million and half above that threshold, subject to annual appropriation; this is not guaranteed receipts or spending. Sources: impl-housing-charter; impl-housing-tax.

DHCD's FY2026 CLT table lists Eagles Nest $600,000 and Harlem Park $480,000, pending BOE approval. These are not verified payments or GO-cohort allocations. Annual reports are indexed but underlying schedules were not extracted. Sources: impl-housing-nofa; impl-housing-reports.

### Water-system protection: 2018 E

The vote established inalienability and franchise restrictions, not a construction appropriation. Current Charter text contains later amendments; isolate 2018 using the election wording. Sources: impl-election-2018; impl-water-charter.

The regional task force voted recommendations January 25, 2024 concerning standalone departments, advisory arrangements and further study. A later work group investigates regional-authority viability. Neither establishes an executed system transfer, nor causation by the 2018 amendment. Sources: impl-water-taskforce; impl-water-workgroup.

### Police local control: 2022 H and 2024 E

City legal notes identify an initial transfer effective January 1, 2023 under 2021 Chapter 133, followed by removal of remaining restrictions through 2024 Chapter 947 and voter ratification, operative January 1, 2025. WYPR explains the two-stage process. Expanded local legislative authority is not proof of completed policy reform or changed spending. Sources: impl-police-code; wypr-2024-11-06-e.

The Code notes call 24-310 an ordinance while the originating repository record calls it a resolution. Verify the signed instrument before publication.

### Harborplace: 2024 F

The amendment changes park-use restrictions, not GO borrowing authority or a construction contract. The January 28, 2025 opinion explains the October 10, 2024 reversal permitting certification; it was not a new post-vote project approval. Sources: b24-archives; b24-harbor-opinion.

The City reports BOE approval of agreement terms December 2, 2026 after a November 19 announcement: PILOT, community benefits, ground lease and profit sharing. Its summary gives a 99-year lease at $50,000 annually and $10 million developer community-fund commitment. These are reported terms, not verified expenditures/deposits. Work in 2027 and first-phase completion in 2031 are conditional projections. Executed agreements, minutes and closing records were not reviewed. Source: impl-harbor-agreement.

### Reinvestment and Reparations Fund: 2024 G

Article I section 20 creates a nonlapsing account receiving State disbursements and possible appropriations, with no fixed amount or proof of payments. The commission predates the vote; its page lists members, meetings and an October 2026 report. Sources: impl-reparations-charter; impl-reparations-code; impl-reparations-commission.

The Attorney General site hosts February 6 and April 29, 2026 opinion requests and the City's position on state-law changes. This is not an AG opinion or judicial ruling. Code notes name Ordinance 23-249 effective August 17, 2023; the City's packet names 23-259 dated July 17, 2023. Obtain signed legislation rather than harmonizing the conflict. Source: impl-reparations-opinion-requests and impl-reparations-code.

State guidance says plans and first annual reports were due October 1, 2026; it requires receipts, carryover, expenditures and recipients. It does not prove Baltimore compliance or disbursements. Source: impl-reparations-state-guidance.

### Budget governance: 2020 F

Voters expanded Council budget-reallocation powers within stated constraints. Planning identifies FY2024 as the first year Council could both reduce and add general-fund capital projects. This changes appropriation procedure, not proof of extra GO borrowing or completed work. Sources: impl-election-2020, F; impl-cip-resources, FY2024.

## Missing records and MPIA targets

Retrieve publicly listed documents before treating them as MPIA-only. Failed extraction is not absence of a record. No requests were sent.

- Finance/Treasury: authority ledger by election and ordinance, cancellations, each bond/note issue, par/premium/costs, refunding allocation and remaining authority.
- Finance/Accounting: project/CIP, fund, loan, series and fiscal-year ledger; corrections, transfers, reimbursements; source-coded payments and balances.
- Planning/BBMR: adopted first-year CIP and Ordinances of Estimates, supplemental appropriations, transfers/deappropriations and loan-project crosswalks.
- Comptroller/Audits: capital, proceeds, housing and school audit schedules and follow-up reconciliations.
- Finance/agencies: separate unspent-proceeds, cash/investment, encumbrance, unencumbered appropriation and commitment schedules.
- Youth fund: executed fiscal-agent agreement/amendments, Finance transfer/balance reports, paid-versus-awarded grants, independent audits and later OIG synopsis/responses.
- Housing fund: receipts by source, executed BOE awards, draws, encumbrances and uncommitted balance.
- Water: any final regional legislation, executed asset/franchise instruments and transaction-specific legal analysis.
- Police: subsequent local ordinances, agency rules and appropriations exercising new authority.
- Harborplace: approved minutes, executed agreements/amendments, financial closing, public-infrastructure appropriations/payments, permits and community deposits.
- Reparations: filed plan, hearings, state response, annual report, ledger, allocation votes, BOE approvals and recipient payments.

The record supports legal/institutional milestones and separately labeled financial observations. It does not yet support an election-to-project spending reconciliation or completion rate.
