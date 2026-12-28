# Supplemental dataset research and coordination handoff

Research date: 2026-12-27. Scope: all five book chapters and the civic reference tools. This is discovery metadata, not completed data ingestion.

## Integration and verification

The 23 planned dataset rows from this research handoff have been integrated into `data/datasets.csv` (the duplicate `research/datasets.csv` staging copy was removed to prevent drift); all remain `planned` with blank snapshot dates. `research/sources.csv` contains 21 proposed additions in the exact `data/sources.csv` schema—do not overwrite the existing public source registry with this additions-only file.

Read ../AGENTS.md and ../ROADMAP.md before integration. The prior research inspected those files and both registries plus data/chapters.csv; follow-up inspected current main and scripts/check.R. Python checks of draft CSV structure and source relationships passed. R checks, regression tests, Quarto build, rendered-site checks and CI were not run. No raw inputs, processed datasets, prep scripts, maps or chapter findings were produced.

Evidence levels matter: six SBE CSV bodies were retrieved by the browser but not locally staged, fully counted, reconciled or independently certified. Richmond repository metadata established exact files but not successful large-payload retrieval. GIS metadata/schema verification is not complete export verification. Indexed-only pages and failed binaries remain unverified. A source locator is not an anonymous bulk download; the strict direct-download objective remains unmet for flagged entries. Manual export is a fallback, not proof automation is impossible. No records requests were sent.

Richmond digitized spatial/transcription data have CC BY-NC terms; original government scans may be public domain. NHGIS generally requires permission for redistribution. Do not apply the repo CC BY 4.0 default to restricted upstream data or derived extracts without resolving terms. For other sources no explicit standardized reuse license was verified; public access alone was not treated as a license. BNIA welcomes reuse but its precise standard license was not established. Terms: https://dsl.richmond.edu/panorama/redlining/data ; https://github.com/americanpanorama/Renewing_Inequality_Data ; https://www.nhgis.org/citation-and-use-nhgis-data .

## Collection and join-key guide

Publisher/service locators are in sources.csv. Unless an exact file URL appears below, a stable direct download was not verified. Preserve original files and metadata on acquisition.

### Chapter 1

- holc_baltimore_1937: 1937 HOLC polygons; publisher page indexed but page/binary retrieval failed. Shapefile access documented at https://pmc.ncbi.nlm.nih.gov/articles/PMC8769359/ ; reverify through Richmond. Preserve original area ID/grade; polygons extend beyond City limits. Use documented intersections/weights for modern geography. Spatial terms CC BY-NC; government scans public domain. Area ground-rent observations are not parcel tenure records.
- ground_rent_registry: current property-level HTML and linked registration/redemption documents; no bulk file or historical tenure panel verified. Request authorized SDAT Baltimore City extract or MPIA. Preserve character account IDs and distinguish registered/redeemed/unknown. Missing registration is not proof of fee-simple tenure. Property-search scraping prohibited: https://sdat.dat.maryland.gov/realproperty/pages/default.aspx . Historical coverage and bulk reuse terms unresolved.

### Chapter 2

- urban_renewal_historic: academic transcriptions of federal 1955-1966 reports plus digitized historical boundaries, not complete original municipal ledgers. CC BY-NC 2.0. Exact publisher-repository downloads identified at commit 5a50293c427cf25fecde85eda11919968c1e450a; large payload retrieval failed:
  - GeoJSON: https://raw.githubusercontent.com/americanpanorama/Renewing_Inequality_Data/5a50293c427cf25fecde85eda11919968c1e450a/Data/ur_projects.geojson
  - CSV: https://raw.githubusercontent.com/americanpanorama/Renewing_Inequality_Data/5a50293c427cf25fecde85eda11919968c1e450a/Data/non_spatial_data.csv
  - Codebook CSV: https://raw.githubusercontent.com/americanpanorama/Renewing_Inequality_Data/5a50293c427cf25fecde85eda11919968c1e450a/Data/codebook.csv
  Inspect actual keys, filter Baltimore Maryland, retain project/report/category IDs. Successive displacement estimates may be cumulative: do not sum them. Counts concern families, omit single adults and may be estimates. Visualization timing is modeled, not observed annual displacement. Boundaries are incomplete historical snapshots. Some codebook family categories label units people; resolve against original reports before analysis.
- urban_renewal_current: maintained polygon layer; metadata/schema retrieved and GeoJSON supported, full export unverified. Preserve URPcode/Name/GlobalID/URL; native EPSG:2248. Current overlays are not historical clearance footprints. Context: https://www.baltimorecity.gov/planning/our-work/plans/urban-renewal .
- route40_displacement: official BRG48 finding aid, not household CSV. Exact corridor years/reproduction terms unresolved. Request Franklin-Mulberry/I-170 acquisition maps, parcel schedules and household/business relocation records. Preserve series/box/folder/page, historical address/date and contemporaneous block/lot. Do not substitute urban-renewal estimates for highway displacement.
- census_tracts_1950_1980: NHGIS account-based extract; CSV tables and matching GIS products, no anonymous fixed extract URL. Request 1950/1960/1970/1980 Baltimore City tract population/race and housing occupancy/tenure/vacancy/rent/value/condition where available; availability of every variable/year unverified. Preserve GISJOIN/year/table IDs/universes/codebooks/vintage. Repeated tract labels do not imply stable geography. Separate original counts and harmonized estimates. Free registration required: https://www.nhgis.org/frequently-asked-questions-faq . Redistribution permission generally required.

### Chapter 3

- tif_disclosures: official index verifies reports ending June 2023/2024/2025; government report/PDF tables, no consolidated CSV. Manual download and checked extraction. Join district/bond series/fiscal year; separate authorization/issuance/outstanding principal/increment/debt service. Earlier or closed districts may require Finance request. Active reports are not all historical proposals.
- pilot_disclosures: official financial-report archive but no comprehensive development-project PILOT register/payment CSV verified. Request Finance/BDC agreement register, amendments, covered parcels, scheduled/received payments, expiration and ordinances. Join agreement ID/parcel/year. Separate nonprofit institutional agreements. Exact years/format unresolved.
- vacant_building_notices: table https://data.baltimorecity.gov/datasets/baltimore::vacant-building-notices/explore and layer https://baltegis.baltimorecity.gov/mapping/rest/services/Housing/DHCD_Open_Baltimore_Datasets/FeatureServer/1 . Table/schema retrieved; GeoJSON supported; full export unverified. Current open snapshot, not complete history. Keys NoticeNum/character BLOCKLOT; preserve DateNotice/DateCancel/DateAbate. Info Updated is refresh metadata. Inspect date encoding/timezone and validate complete pagination or ID batches.
- tax_sale_properties: indexed official table only; full fetch/export/year range unverified. Manual export fallback. Preserve TAX_SALE_YEAR/BIDDING_NUMBER/BLOCK/LOT/PROPERTY_ADDRESS and snapshot date. Designation is not completed sale/foreclosure/title transfer. Withdrawals/redemptions/outcomes may need other records.
- receivership_records: service lists open layer 4 and settled layer 5; open schema inspected, settled schema/full exports unverified. Open layer supports GeoJSON. Preserve ID_RS_Web/BLOCKLOT/status and DateFiled/ReceiverAppointed/DateAuction/SoldAtAuction where available. Acquire both statuses; one parcel may have multiple cases. Service max record count 2000; verify complete paging/ID batches. Filing-year range unresolved.
- vital_signs_longitudinal: advertised 2010-2023 ZIP and 2000-2010 historical Excel ZIP; exact files not retrieved. Manual publisher download; 2024 data marked coming soon. Preserve CSA ID/indicator/year or window/release/source/unit/denominator/missingness. Excel print formatting needs explicit headers/footnotes and overlapping 2010-release handling. Coverage/definitions vary; ACS windows are not single-year point estimates. Historical page: https://bniajfi.org/vital_signs/data_downloads/ .

### Chapter 4

- boe_record_index: official minutes 2009-2021 and dashboard 2022-2026; no complete CSV. Manual collection/export or request. Database documentation https://www.baltimorecity.gov/comptroller/our-work/board-of-estimates-database mentions December 2020 and separately a 2022 start; earlier coverage unresolved. Key meeting date/SB number where available; retain item/page/agency/amount/document/action/date. Agenda proposal is not approval/payment.
- council_legislation: official Legistar description verified; start date/bulk CSV/Baltimore API endpoint unverified. Manual collection or verify documented API before automation. Preserve bill/internal ID/version/action/date/ordinance or resolution/sponsors/votes/attachments. Join ballots through actual referring legislation, not titles. Distinguish adoption/signature/ratification/effect.
- charter_amendments: official HTML section histories, no standalone CSV. Edition derives from 1994 revision; later changes cited at sections. Earlier history needs referenced 1949 edition and revision records with Legislative Reference. Key article/section to existing identifiers; preserve event/originating enactment/ratification/effect/citation. Enactment citation alone does not prove successful ballot amendment.

### Chapter 5

#### precinct_election_returns

Six general-election question CSV bodies retrieved on 2026-12-27; no local staging or full reconciliation:

| Year | Direct CSV URL |
| --- | --- |
| 2016 | https://elections.maryland.gov/elections/archive/2016/election_data/Baltimore_City_Questions_Precinct_2016.csv |
| 2018 | https://elections.maryland.gov/elections/archive/2018/election_data/Baltimore_City_Questions_Precinct_2018.csv |
| 2020 | https://elections.maryland.gov/elections/archive/2020/election_data/Baltimore_City_Questions_Precinct_2020.csv |
| 2022 | https://elections.maryland.gov/elections/archive/2022/election_data/GG22_AllPrecinctsQuestions.csv |
| 2024 | https://elections.maryland.gov/elections/archive/2024/election_data/PG24_03QuestionbyPrecinctsResults.csv |
| 2026 | https://elections.maryland.gov/elections/2026/election_data/GG26_03QuestionbyPrecinctsResults.csv |

2022 is statewide: filter County == 03 as character. SBE 03 is not Census GEOID 24510. Preserve leading zeros; earlier files split district/precinct and later combine them. Key cycle/county/precinct/question scope/question/response/voting method; join local questions to cycle_id/letter through checked crosswalk. Statewide numbers and local letters differ in scope.

Pre-2020 general precinct results cover election day only; early/mail/provisional votes are county-level and must not be assigned invented locations. The 2020 primary has no precinct returns; 2020 general covers all methods despite vote-center operation. Instructions: https://elections.maryland.gov/elections/using_election_data_instructions.html and https://elections.maryland.gov/elections/archive/2020/election_data/ .

2020 total columns blank in retrieved rows: sum documented components once. Later CSVs separate for/against columns for early/election night/mail 1/provisional/mail 2. Missing is not automatically zero. Question participation is not turnout. Candidate and registration/turnout files are separate prerequisites; do not sum multi-seat candidate votes to derive turnout. Reconcile all questions/methods against final official city totals and establish certification provenance rather than trusting filename/Winner.

#### Other results and stewardship datasets

- precinct_boundaries: https://mdgeodata.md.gov/imap/rest/services/Boundaries/MD_ElectionBoundaries/FeatureServer/2 is Maryland Precincts 2026 with metadata update 2026-07-13; GeoJSON capable, full export unverified. Catalog https://data-maryland.opendata.arcgis.com/datasets/maryland::maryland-election-boundaries-precincts-2022/about says 2022 but links to this updated layer. Request authenticated 2016-2024 vintages and 2020-to-2022 split/merge/renumbering crosswalk from MDP/City BOE. Congressional/legislative districts changed in 2022; exact precinct changes unverified. Preserve COUNTY/VTD/label/source and aggregation dates/vintage/CRS. No current-geometry substitution or polling-place points as precinct polygons.
- csa_boundaries_crosswalks: boundary/crosswalk portal inspected; exact files/formats not retrieved. No CSA geometry change 2010-2020; seven names changed spring 2022. Earlier 2000-to-2010 geometry differs. Poppleton tract merger did not change CSA outline. Use stable IDs/name aliases and census-vintage crosswalks. Precinct-to-CSA weights are modeled, not observed subprecinct votes.
- cip_authorizations: archive FY2008 onward; multiple XLS links not individually retrieved. Inspected page includes adopted FY2027 and FY2028 requests. Download specifically adopted/final tables. Key project/fund/fiscal year funded/program cycle/budget stage. Requests/recommendations/appropriations/projections differ. First year forms capital basis of Ordinance of Estimates: https://www.baltimorecity.gov/planning/our-work/capital-improvement-program/process . Maps omit citywide/unlocated projects.
- capital_spending: annual reports public; no full CIP-to-ledger bridge verified. Request ledger with project/fund/year/transaction, bond proceeds allocation/series, adjustments/encumbrances, legacy/current project-ID crosswalk. Model voter authorization -> ordinance -> issuance/allocation -> appropriation -> actual expenditure separately. Similar titles/year are insufficient; neither CIP nor ACFR totals prove a particular ballot's delivery. Years/format unresolved.
- clt_registry: current statewide HTML and linked registrations; Act dates to 2010, no bulk CSV verified. Manually review registrations for Baltimore City entities. Preserve organization ID/legal name/document/address/retrieval date. SDAT disclaims accuracy/completeness. Registration is not active operation/ownership/completed units.
- clt_awards: official FY26 homeownership/operating HTML tables; FY27 notices also present. Extract round/year/organization/project/application/amount/units/income restriction/neighborhood/source date/status. Some explicitly pending BOE approval; not disbursements or a full inventory.
- cdc_directory: official searchable HTML Community Development Corp category, no direct CSV. Manual extraction or bulk request. Preserve ID/category/name/last update/service area; deduplicate/check activity. Broader directory includes other organizations and may be stale; keep contacts limited to civic-reference needs.

## Main coordination LLM handoff prompt

Work in andersoneverett/marblestoops. Read AGENTS.md, ROADMAP.md, research/README.md, research/datasets.csv, research/sources.csv, data/chapters.csv, current public registries, supplemental loaders in R/publication.R, and scripts/check.R/tests. Inspect current main; preserve concurrent changes. Follow direct-to-main workflow with any required write approval; no branch or PR.

This package stages 23 planned dataset rows and 21 source additions under research/. Public registries are unchanged. First integrate proposed rows into data/datasets.csv and data/sources.csv after checking schemas/IDs/URLs against current main; preserve existing sources and never overwrite the public source registry with the additions-only file. Keep status planned and snapshot dates blank until acquisition. Entries include gaps and unverified downloads, not 23 completed or uniformly direct-download datasets. Do not mark ingestion roadmap tasks complete.

Respect existing roadmap sequence. When precinct ingestion is reached, begin with the six exact SBE question CSVs above, not maps or published ballot edits. Stage immutable originals locally in gitignored data/raw/, record acquisition/provenance, write scripts/prep_<slug>.R, produce CSV/RDS, validate/reconcile, then activate the registry row and use read_dataset(). Acquire candidate/turnout inputs separately. Preserve character IDs/question scopes/voting methods. Heavy GIS prep stays local; avoid unneeded dependencies.

Keep blockers explicit: authenticated historical precinct boundaries; SDAT authorized bulk ground-rent access; historical tenure/Route 40 records; development-project PILOT register/payments; capital ledger/bond crosswalk; license clearance for Richmond/NHGIS derivatives. Do not invent endpoints, scrape SDAT, conflate metadata and complete exports, apply 2026 geometry to historical votes, or infer spending from approval. No requests were sent; draft for user review if needed. Resolve upstream restrictions before publishing under repo CC BY 4.0.

Run Rscript scripts/check.R, Rscript scripts/test_publication.R, Rscript build.R, and Rscript scripts/check_site.R docs /marblestoops/ as applicable; link checks and CI inspection where appropriate. Research-pass Python CSV checks are not R/build/CI passes. Report files/commit, acquisition/reconciliation evidence, observed checks and remaining blockers. Preserve current ballot facts/official wording, permanent URLs, chapter visibility and schemas unless a separately justified task requires change.
