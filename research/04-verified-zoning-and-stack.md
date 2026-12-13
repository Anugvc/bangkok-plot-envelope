# 04 — Verified zoning layer, data and stack

Verification of notes 01 and 03 (12–13 Dec 2026; seven adversarial verifiers and a critic). **G** = the 2013 plan's Gazette text (`<private>/sources/gazette-2556-bma-plan/mr56-bma.txt`); **E** = its errata (130/91ก p.65). Building Control Act (BCA) points are flagged for the BCA agent.

## 1. Verdict summary

### 1a. Zoning note (01)

| # | Claim | Verdict | Correction / note | Evidence |
|---|---|---|---|---|
| 1 | 2013 plan in force | CONFIRMED | In force as amended by **ข้อบัญญัติ กทม. 2569** (from 14 Mar 2026) | [TPA62] ม.111; [BB69] |
| 2 | Gazette 130/41ก (16 May 2013); errata 130/91ก (9 Oct 2013) | CONFIRMED | — | G p.1; E |
| 3 | 2558 s.14 ended the 5-year limit; 2019 transitional clause unread | CONFIRMED | Operative rule is now TPA 2562 ม.111 | [A4]; [TPA62] |
| 4 | No amendment found | REFUTED | 2569 amendment: factory items, new ข้อ 33/1 (state medical uses), annex 76(1)/90; FAR, OSR, gates, ข้อ 36–37, 51–57 unchanged | [BB69] |
| 5 | Revision 4: posted 10 Aug–9 Nov 2026; stage 11/18; ~5,000 petitions; in force late 2027 | CONFIRMED | "If nothing changes"; court suit filed 5 Jun 2026 | [P90]; [N1]; [TS1]; [TPBS] |
| 6 | FAR/OSR definitions; OSR add-ons; ย.10 needs 32% open | CONFIRMED | Open land = max(OSR × GFA, BCA floor); 50% base ambiguous | G ข้อ 4, 8–32 |
| 7 | FAR/OSR for all 26 zones; colours; 12 m cap only in ย.1, ย.2, ก.1–5 | CONFIRMED | — | G ข้อ 7–32; [BMAT]; [ASA] |
| 8 | ย.5/ย.6 "low-income exempt" | CORRECTED | Only BMA, NHA or CODI low-income projects are exempt | G ข้อ 12–13; [ASA] |
| 9 | Other condo gates | CONFIRMED | "เกิน" = strictly over; "ROW ≥ X" = full ข้อ 36 test | G ข้อ 14–22 |
| 10 | Floor-area exclusions unknown | CORRECTED | MR 33 ข้อ 1 reading (R3); per-building vs site gate UNCONFIRMED | [MR33]; [ADB] |
| 11 | ข้อ 37 measured from platform edge | CONFIRMED | — | G p.73; [BMAH] p.23 |
| 12 | ข้อ 37: part vs whole plot; unopened stations | UNCONFIRMED | BMA illustration: only the part inside counts. Orange Line East: late 2027 at earliest | [BMAH]; [TS2] |
| 13 | ข้อ 36 tier numbers | CONFIRMED | — | G pp.72–73 |
| 14 | ข้อ 36: "ends"; distance tested on whole plot; through-road wording ambiguous | CORRECTED | ด้านที่ ๑/๒ = roads joined at each end; D limits where the use sits; frontage summable | [BMAH] pp.21–22; [PP26] |
| 15 | ก/ข widenings count at planned ROW | CONFIRMED | ก/ข only, never ค–ช | G ข้อ 36, 44 |
| 16 | ล.2 strip 2 m; ล.3 strip 3/6 m | CONFIRMED | ล.2 road list is in the open-space annex (E); not on disk | G ข้อ 40; E |
| 17 | "Station centre" is draft wording | CORRECTED | 2006 plan's method; draft uses the station boundary | [PT13]; [D4] |
| 18 | ข้อ 52 has three kinds | CORRECTED | Two kinds: below-market low-income housing; rehousing within 5 km | G ข้อ 52 |
| 19 | ข้อ 53; ข้อ 54 (with FAR/OSR exemption); ข้อ 57; +20% relative to base; bonus raises OSR | CONFIRMED | — | G pp.77–79; [TU25] |
| 20 | ข้อ 55 formula | CORRECTED | 0 below 1 m³ per 50 m² | G ข้อ 55 |
| 21 | ข้อ 56 levels | CONFIRMED | Add the envelope condition | G ข้อ 56 |
| 22 | A pure condo is not an อาคารสาธารณะ | CONFIRMED | Definition is in MR 4 and MR 55. Mixed-use still open | [MR4]; [MR55]; [TU15] |
| 23 | MapServer/1 = subzones; /2 = BDCTL (UTM 47N); host blocked; no licence | CONFIRMED | /2 release date unverified; 4 attributes wrong | [WB1] |
| 24 | Point query returns nothing; cityplangis downloads | CORRECTED / UNCONFIRMED | Repo contradicts itself; cityplangis times out | [SKY] |
| 25 | Fallback: trace a subzone by hand | REFUTED | Whole-city polygons are on disk | §3 |
| 26 | ย.7 at On Nut; Soi On Nut 46 is ย.7 | CORRECTED | Station area is พ.3-33/31/32. ย.7 is ย.7-20/21 toward Bang Chak. Soi 46 spans ย.4-37 and ย.7-22 | point-in-polygon |
| 27 | Sukhumvit 39 = ย.10-4; Ekkamai = ย.10-8 | CONFIRMED / CORRECTED | Upper Ekkamai is ย.9-19 | same |
| 28 | Ramkhamhaeng = พ.3 | CORRECTED | Only some stretches; university frontage is ส.-41 | same |
| 29 | Draft codes; draft OSR denominator | CONFIRMED / UNCONFIRMED | Draft only | draft tables |
| 30 | JLL listing is another province | UNCONFIRMED | Matches no Bangkok value | [BMAT] |
| 31 | ย.7 2,000 m² example | CONFIRMED | Assumes the gate applies to the whole site | G ข้อ 14 |

### 1b. Data and stack note (03)

| # | Claim | Verdict | Correction / note | Evidence |
|---|---|---|---|---|
| 32 | Heights tagged on 0.4–22% of buildings | CORRECTED | Nana–Asok 59%; On Nut 9%; south of On Nut 0–1% | OSM samples |
| 33 | Overpass unusable | CORRECTED | maps.mail.ru mirror works | data README |
| 34 | Overture facts; 37.7 MB extract | CONFIRMED | 39.8 MB with all zooms; URLs expire ~17–20 Jan 2027 | [OVC] |
| 35 | December release "breaking"; Microsoft data CDLA-P-2.0 | CORRECTED | Release is only reserved; Overture lists ODbL | [OVC]; [OVA] |
| 36 | No Google 3D Tiles in Thailand | CONFIRMED | Not tested with a key | [GCOV] |
| 37 | Package versions and sizes | CONFIRMED | maplibre-gl-three is heavy; adapter untested on v6 | npm |
| 38 | manifold-3d 4.0.0 uses Clipper2 | CORRECTED | New 2D engine; silent API changes | [MAN4] |
| 39 | turf.area is fine; Mercator overstates 6.0% | CORRECTED | turf.area +0.37%; Mercator +6.6% | computation |
| 40 | Metre scaling; capsules; plate(z) | CONFIRMED | Spherical metre is 0.13–0.50% off. Use a half-plane and storey tops | source; tests |
| 41 | OpenFreeMap terms | CONFIRMED | Bulk collection is banned | [OFM] |
| 42 | Protomaps planet ~120 GB | CORRECTED | ~140 GB; Bangkok extract 12.1 MB | builds.json |
| 43 | Hosting; build tools | CONFIRMED | Range requests verified; use go-pmtiles | docs |
| 44 | No dataset gives legal ROW | CORRECTED | BMA road-register copy does | [PPR] |
| 45 | Revision 4 expected mid-2027 | CORRECTED | Late 2027 | [N1] |

## 2. Rules for the engine (zoning layer)

**Verifier conflicts, resolved**

- ข้อ 36 "ด้าน" and depth: BMA's reading (handbook pp.21–22, render checked; [PP26]) beats the geometry verifier's "directions along the road"; guidance, not a ruling.
- ข้อ 37 portion: follow the BMA illustration on p.23.
- ข้อ 54 exemption: stated in G p.78.
- BCA open-space floor: MR 55 ข้อ 33, MR 33 ข้อ 6 and BMA 2544 ข้อ 52(1) all set one. Flagged; take the maximum.
- Planned-ROW land: excluded by default.

**R0 Plan in force.** The 2013 กฎกระทรวง as amended in 2569 applies until a revision-4 ข้อบัญญัติ is gazetted (TPA 2562 ม.33, 111). Show a dated banner.
- Reject codes above ย.10 or พ.5 as draft.
- ทหาร*/ขาว* → "plan does not apply" (ข้อ 3).
- ส. → "private condo not permitted" (ข้อ 33).
- Never show FAR 0.

**R1 Zone lookup.** Look up the zone in metres, after normalising Thai digits.
- Several zones: show each share and evaluate per part, labelled "draft rule, not 2013 law". Never PASS.
- No zone: show an "unverified" dropdown.
- Within 2 m of a zone boundary: warn.

**R2 Parameters.** Take FAR and OSR from G by zone code (ข้อ 12–22), never from layer attributes.

| Zone | ย.5 | ย.6 | ย.7 | ย.8 | ย.9 | ย.10 | พ.1 | พ.2 | พ.3 | พ.4 | พ.5 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| FAR | 4 | 4.5 | 5 | 6 | 7 | 8 | 5 | 6 | 7 | 8 | 10 |
| OSR % | 7.5 | 6.5 | 6 | 5 | 4.5 | 4 | 6 | 5 | 4.5 | 4 | 3 |

**R3 GFA.** Count all floors of all buildings (ข้อ 4), using "พื้นที่อาคาร" as defined in MR 33 ข้อ 1.
- Basements, parking and balconies count.
- Uncovered roof decks, roof stair housing and ข้อ 54 parking do not.
- Label it an interpretation; "exclude parking" toggle, off by default.

**R4 Site area.** The submitted contiguous parcels (MR 33 ข้อ 1), measured in a local WGS84 plane or in UTM 47N.
- Setbacks and ล.2/ล.3 strips stay in.
- Existing road reserve is clipped out (ข้อ 35).
- Planned ROW (ข้อ 45) is no-build and excluded by default (toggle).

**R5 FAR.**
- Check GFA ≤ FAR × site × (1 + b), where b = min(0.20, Σ bonuses) (ข้อ 57).
- BCA caps FAR at 10 for high-rise or extra-large buildings (MR 33 ข้อ 5). This binds only in พ.5 with a bonus.

**R6 Open space.** Uncovered ground per MR 55 "ที่ว่าง": outdoor parking and structures ≤ 1.20 m count; podium roofs and ground under overhangs do not.

The required amount is the largest of the following; show which one binds.
- OSR × GFA, including bonus GFA and excluding ข้อ 54 parking.
- 30% of the land for residential buildings (BMA 2544 ข้อ 52(1)).
- 30% of the land for high-rise or extra-large residential buildings (MR 33 ข้อ 6).
- 30% of the building's largest floor (MR 55 ข้อ 33).

**R7 Permeable area.** At least 50% of the required open space is permeable planted ground [PT13]; a strict toggle uses the open space provided. Paving never counts.

**R8 Subdivision.** If the plot was split from a developed lot, FAR and OSR apply to the original lot.

**R9 Use mapping.**
- Condo or apartment → อาคารอยู่อาศัยรวม.
- Hotel-licensed serviced apartment → โรงแรม, gated by room count.

**R10 Condo gate.**
- condoGFA = residential floor area on the whole site, bonus included. A "per building" toggle is available (§6).
- On failure, cap condoGFA at the highest tier that passes.

| Zone | ≤ 5,000 m² | 5,000–10,000 | > 10,000 | ข้อ |
|---|---|---|---|---|
| ย.5, ย.6 | free | free | road30, station500, or BMA/NHA/CODI low-income | 12–13 (๑๑) |
| ย.7 | free | free | road30 or station500 | 14 (๑๑) |
| พ.1 | free | prohibited | prohibited | 18 (๙) |
| พ.2, พ.3 | free | road16 or station500 | road30 or station500 | 19–20 (๙) |
| ย.8–ย.10, พ.4, พ.5 | free | free | free | — |

Mixed-use gates in ย.7 (ข้อ 14), measured in พื้นที่ประกอบการ, each also met by station500:
- commerce > 5,000: road16; > 10,000: road30;
- office > 1,000: road16; > 10,000: prohibited;
- hotel > 50 rooms: road16.

For ย.10 and พ.3 see ข้อ 17 (๘)–(๑๐) and ข้อ 20 (๘), (๑๐)–(๑๑).

**R11 Road test (ข้อ 36 with E).** Applies to conditional uses only.

| Class X | Frontage F | E2 | Depth D |
|---|---|---|---|
| 10 m | 12 m | 8 m | 200 m |
| 12 m | 12 m | 8 m | 200 m |
| 16 m | 16 m | 12 m | 300 m |
| 30 m | 30 m | 16 m | 500 m |

Pass only if all hold:
- (a) The road is public, with legal ROW ≥ X measured boundary to boundary.
- (b) The plot abuts the road and takes its access from it.
- (c) Plot-boundary segments within 0.5 m of the ROW line sum to ≥ F. BMA accepted 43.147 + 21.606 m [PP26].
- (d) The user confirms the road continues at ROW ≥ X to a public road ≥ X at one end and ≥ E2 at the other.
- (e) The conditional mass is clipped to plot ∩ buffer(ROW edge, D).

Only ก/ข widenings count (at 12 m and 16 m). Warn when ROW is within 0.5 m of a class edge.

**R12 Station test (ข้อ 37), labelled "BMA illustration".** The buffer is the union of 500 m offsets of platform polygons. Never measure from station points or entrances.
- Results: conditional-use footprint inside → PASS; straddling → "not satisfied — clip?"; plot outside → FAIL.
- Count electric lines in revenue service. ARL and SRT Red are assumed to count; diesel halts never do.
- Under-construction stations: toggle, off by default; show both verdicts.
- Within ±10 m of the line: "near threshold".
- Point-only station: PASS if the farthest footprint point is ≤ 490 m; FAIL if the nearest plot point is > 500 m + half the platform length; otherwise UNCERTAIN.

**R13 Overlays.** Open-space rules prevail over zone rules (ข้อ 34).
- ล.2 (ข้อ 40(1), E): a 2 m no-build strip, except fences, booths, name signs and entrances. Toggle per frontage, ON by default for arterials.
- ล.3 (ข้อ 40(2)): 3 m from waterways under 10 m wide, 6 m from wider ones.
- No basements under either strip by default.
- Planned ROW and canal projects are no-build (ข้อ 45–47).
- ล.5 sites of 5 rai or more need retention of at least 5% (ข้อ 42).

**R14 Bonuses (pure condo).**

| ข้อ | Bonus | Note |
|---|---|---|
| 52 | min(0.2 × base GFA, 4 × qualifying area) | Two-kind reading |
| 55 | 0 if V < land/50 m³; else min(0.20, 0.05 × V ÷ (land/50)) | Linear scaling is an interpretation |
| 56 | 5 / 10 / 15 / 20% by certified level | Envelope condition applies |

ข้อ 53/54 apply only to อาคารสาธารณะ: show "not eligible" for a condo and "conditional" for mixed use. Parking under ข้อ 54 is outside FAR and OSR. Bonus GFA counts toward OSR and the condo gates.

## 3. Data

**Zone polygons.** `<private>/data/github-skymavan-bangkok-feasibility/bkk_plan_2556.geojson`.

| Aspect | Detail |
|---|---|
| Source | Third-party copy of BMA MapServer/1 (native EPSG:32647) [WB1], fetched 2026-12-03 by [SKY] @805ad708 |
| Contents | 607 features, EPSG:4326, 3.9 MB, coordinates rounded to ±0.6 m |
| Fields | `zone`, `subzone`, `far`, `osr_pct`, `colour_th`, `category_th` |
| Checks | Subzone counts match G ข้อ 7 except **พ.1-3 (missing)**; no overlaps; an independent fetch (`…/github-jayeshrajani-plotpilot/zones-nearby.geojson`) agrees within 0.75 m |
| Attribute errors | ศ.2 OSR 75 (should be 7.5); พ.3-16 8/4 (should be 7/4.5); ย.9-4 6/5 (should be 7/4.5). FAR 0 on ส., ทหาร* and ขาว* means "not applicable" |
| Licence | None found. Ship only a credited demo clip |
| Not fetched | ล.2/ล.3 lines (/8), ล.1/4/5/6 areas (/7), planned roads (/4–5) [WB8], annex road lists |

**Stations.**
- BMA points (`bkk_stations.geojson`): 211; all 17 Orange Line stations are "กำลังก่อสร้าง" (under construction).
- OSM platforms: `<private>/data/stations-osm-overpass/bkk_rail_platforms_stations.geojson`, ODbL.
- Platform polygons within 150 m, by line: BTS Green 38/47, Silom 11/13, ARL 6/8, Gold 3/3, Blue 19/38, Pink 1/33, Purple 1/16, Red 1/13, Yellow 0/23, Orange 0/17.
- BTS polygons are bulk-drawn 150 m rectangles. Allow ±10 m.

**Roads.** ROW comes from the ROAD_BMA register (ROAD_WIDTH), via PlotPilot `roads.geojson`.
- ถนนสุขุมวิท: 30, 30 and 31 m on one merged line from Phloen Chit to Bang Chak. Use the minimum, 30 m.
- ซอยสุขุมวิท 4: 10 m. ซอยสมาหาร: 4 m.
- No data for On Nut sois or Ramkhamhaeng: estimate from OSM lanes, marked "confirm".

**Buildings.**
- Overture snapshot: 39.8 MB, 0.58 m quantisation, heights from OSM only.
- BMA building copy (PlotPilot `buildings.geojson`): 5,239 footprints, 5,026 with storey counts, Nana–Asok only.
- Hide OpenFreeMap's merged buildings.

**At risk:** the PlotPilot roads and buildings, the BMA handbook, and the 2569, MR 4, MR 55 and TPA 2562 scans exist only in `<scratch>/` (`crit/dl-gh/`, `verify/xcheck/bma2/`, `verify/dl/`). Copy them into `<private>`.

**Stack.** Pin exact versions.

| Item | Pin | Notes |
|---|---|---|
| maplibre-gl | 6.22.0 | `import * as maplibregl`; custom layer uses `defaultProjectionData.mainMatrix` + `renderer.resetState()`; Mercator only |
| three | 0.187.0 | ~195 KB gz; hand-written layer, not maplibre-gl-three |
| terra-draw + adapter | 1.40.0 + 1.5.0 | snapping; provisional/commit validation |
| clipper2-ts | 3.0.0 | 2D engine; metres × 1000 |
| manifold-3d | 3.5.5 or 4.0.0, deliberately | 225 KB wasm |
| pmtiles, Vite | 4.5.0, 8.4.2 | — |
| Measurement | local WGS84 plane / UTM 47N | never turf.area or Web Mercator |
| Snapshot | go-pmtiles v1.31.2 | before ~17 Jan 2027: `pmtiles extract https://overturemaps-extras-us-west-2.s3.amazonaws.com/tiles/2026-11-18.0/buildings.pmtiles bkk-buildings.pmtiles --bbox=100.50,13.68,100.64,13.80` |
| Basemap | OpenFreeMap | fallback: 12.1 MB Protomaps extract |
| Hosting | GitHub Pages | 1 GB; files < 100 MiB; Range works. Not Netlify free (credit cap) or Vercel Hobby (non-commercial) |

## 4. Zone and demo-site options

| | A. ย.7: Sukhumvit Rd, On Nut → Bang Chak | B. พ.3: BTS On Nut | C. ย.10: Nana-south |
|---|---|---|---|
| Site | ย.7-21 (ย.7-20 opposite); no verified vacant plot: hypothetical 2,400 m² preset | พ.3-33. Real outlines: Aspire Onnut Station (way/1040752908, 4,735 m²) or Intanin (way/1040752907, 9,173 m²) | ย.10-6 brownfield, Soi Sukhumvit 8 (way/1305948713, 3,368 m²; 15% in พ.5-4) |
| FAR / OSR | 5 / 6% | 7 / 4.5% | 8 / 4% |
| GFA, base → +20% | 12,000 → 14,400 m² | 33,145 → 39,774 m² | ~22,900 → 27,480 m² (ย.10 part) |
| Open land (share of plot) | 30% → 36% | 31.5% → 37.8% | 32% → 38.4% |
| Condo gate | > 10,000 m² needs road30 or station500; otherwise capped at 10,000 | Two tiers | None |
| ROW | Sukhumvit ≥ 30 m (exactly on the tier edge); sois unknown | Sukhumvit ≥ 30 m; Soi 48/4 unknown | Nearby in the register: Soi Sukhumvit 4 10 m, ซอยสมาหาร 4 m. Soi 8 ROW unknown (8 m carriageway) |
| Platform distance | Sample point on Sukhumvit: 433 m to Bang Chak platform (506 m to station point); subzone ~150–900 m from On Nut | 181–271 m | 205–285 m (irrelevant) |
| 3D data | Weak: 0–1% of buildings have heights | Fair: 9% tagged, 8 towers | Best: BMA storeys for 500 of 512 buildings |
| What visibly binds | Gate flips across the 500 m line and between Sukhumvit and soi plots; bonus pushes past 10,000 | Station passes here; needs a second preset ~500 m out | FAR/OSR/bonus only; BCA soi rules dominate |
| Risks | Hypothetical plot; estimated heights; ROW exactly 30 m | May already be built; more branches | Split zone; no gate to show |

GFA = FAR × area (G). Platform distances are the verifiers' OSM measurements.

**Recommendation: option A (ย.7).**
- It keeps the first pass's zone choice and fixes the location.
- Its single gate binds at ordinary plot sizes.
- The 500 m line crosses the subzone, so testers can watch the verdict flip.
- The 433 m vs 506 m case shows ข้อ 37 being applied literally.
- Sukhumvit's ROW comes from BMA's own register.
- It has the fewest branches to get wrong.

Option B shares the scene and the engine, so it is a cheap second zone. Choose B if a real plot outline matters more, or C if 3D context matters most.

**Rejected sites.**
- ย.6-34 Plum 97/1 (557–678 m): the real permit may contradict the whole-site default.
- Ramkhamhaeng พ.3-15: split zone, unopened station, sparse 3D data.
- Soi On Nut 46: zone is ambiguous.

## 5. What the first pass got wrong or missed

| # | Error or omission | Caught by (source) |
|---|---|---|
| 1 | Missed the 2026 amendment | Legal-status (Gazette 143/66ง) |
| 2 | Cited the repealed 2558 s.14 instead of TPA 2562 ม.111 | Legal-status (Gazette 136/71ก) |
| 3 | Overstated the ย.5/ย.6 low-income exemption | Both zone-rules verifiers (G, ASA) |
| 4 | Misread ข้อ 52 kinds; missed the ข้อ 55 threshold and ข้อ 56 envelope | Legal-status (G) |
| 5 | Placed the อาคารสาธารณะ definition in the Act | Legal-status (MR 4/55 scans) |
| 6 | Misread ข้อ 36; missed the errata scope and the ก/ข limit | Geometry (G, E); independent and critic (BMA handbook, Prachachat) |
| 7 | Called "station centre" draft wording | Independent (Posttoday 2013); geometry (draft) |
| 8 | Missed ข้อ 3, 33/1, 35, 42, 43, 45 and the mixed-use gates | Primary, geometry, legal-status, critic |
| 9 | Missed the BCA links (FAR cap, open-space floor, area definitions) | Legal-status, primary, critic |
| 10 | Missed the per-building vs whole-site gate question | Primary, critic |
| 11 | Took demo-site zones from listings; they were wrong | Demo-sites, zone-GIS (point-in-polygon) |
| 12 | Called zone polygons, Overpass and ROW data unavailable; missed layer errors and the BMA building copy | Zone-GIS, demo-sites, critic |
| 13 | Stack: manifold 4.0.0, area errors, MapLibre matrices, Protomaps size, Overture release and licence, OpenFreeMap ToS | Stack verifier |
| 14 | Note 03 dated revision 4 mid-2027 | Legal-status |

## 6. Remaining uncertainties

| Uncertainty | Tool handling |
|---|---|
| Gate per building or whole site; residential area only in mixed use? Plum 97/1 (two 8-storey blocks, built; GFA unverified) hints at per-building practice | Whole-site default; toggle; show both verdicts |
| ข้อ 37: part vs whole plot; unopened stations; ARL and Red | R12 defaults, labelled; toggles |
| Soi ROW; Sukhumvit 30 vs 31 m | "Confirm with district office" (as BMA did [PP26]); tier-edge warning; measure tool |
| ข้อ 36 end-road widths | User confirmation, worded per BMA |
| Which BCA open-space floor applies | Take the maximum and label it (BCA agent) |
| FAR via BCA definitions | Default on; parking toggle |
| ล.2 list, planned ROW, ล.3 maps | R13 toggles; fetch BMA layers 4/5/7/8 from an unblocked network |
| Plots straddling zones | Keep presets inside one zone; evaluate per part; no PASS |
| Layer errors; no licence | Use Gazette values; conflict banner; credited clip |
| Bonus edge cases (mixed-use ข้อ 53/54; ข้อ 52 reading; ข้อ 55 linearity; TGBI levels) | R14; label interpretations |
| 50% permeable base | Default to required open space; strict toggle |
| Platform accuracy; no Yellow, Pink or Orange polygons | Near-threshold band; station-point fallback |
| Amendments after Mar 2026 (Gazette site returns 403) | Dated banner |

[G]: https://download.asa.or.th/03media/04law/cpa/mr56-bma.pdf "2013 plan + errata (ASA mirror of Gazette)"
[BB69]: https://download.asa.or.th/03media/04law/cpa/bb69-bma.pdf "ข้อบัญญัติ กทม. 2569, Gazette 143/66ง"
[TPA62]: http://web.archive.org/web/20231206152459/https://www.ratchakitcha.soc.go.th/DATA/PDF/2562/A/071/T_0027.PDF
[A4]: https://reic.or.th/Upload/58_33965_1540186042_47552.PDF
[P90]: https://plan4bangkok.com/process/
[N1]: https://www.nationthailand.com/business/property/40073336
[TS1]: https://www.thansettakij.com/real-estate/673416
[TS2]: https://www.thansettakij.com/economy/669396
[TPBS]: https://www.thaipbs.or.th/news/content/506739
[MR33]: https://download.asa.or.th/03media/04law/cba/mr/mr35-33-upd69.pdf
[MR4]: https://download.asa.or.th/03media/04law/cba/mr/mr26-04.pdf
[MR55]: https://download.asa.or.th/03media/04law/cba/mr/mr43-55.pdf
[BMAH]: http://3d-cpd.bangkok.go.th/bmaall/BangkokMasterPlan.pdf "BMA handbook (Wayback 2026-04-11)"
[BMAT]: https://web.archive.org/web/20241215131039/https://webportal.bangkok.go.th/public/user_files_editor/354/aboutcpud/2556/1/06_cpd56.pdf
[ASA]: https://download.asa.or.th/03media/04law/cpa/BMA_LandUse_2556.pdf
[PT13]: https://www.posttoday.com/politics/225562
[PP26]: https://www.prachachat.net/real-estate/news-2036184
[TU15]: <scratch>/verify/xcheck/tu/thesis.pdf "Thammasat 2015 thesis"
[TU25]: https://so09.tci-thaijo.org/index.php/PMR/article/download/7652/4584/41399
[ADB]: https://www.adb.org/sites/default/files/publication/28935/parking-policy-asia.pdf
[D4]: https://drive.google.com/file/d/1TUHldvRIL8-BdzsExLCSg7rRtSFopKLl/view
[WB1]: https://web.archive.org/web/20220909084646/https://cpudgiapp.bangkok.go.th/arcgis/rest/services/GI_Platform/BMAGI_Planing/MapServer/1
[WB8]: https://web.archive.org/web/20220831135527/https://cpudgiapp.bangkok.go.th/arcgis/rest/services/GI_Platform/BMAGI_Planing/MapServer/8
[SKY]: https://github.com/skymavan/bangkok-feasibility
[PPR]: https://github.com/jayeshrajani/PlotPilot/tree/0660a3c8fe8bf662a46cce94ed211fe70604dd89/public/data
[OVC]: https://docs.overturemaps.org/release-calendar/
[OVA]: https://docs.overturemaps.org/attribution/
[GCOV]: https://developers.google.com/maps/coverage
[OFM]: https://openfreemap.org
[MAN4]: https://github.com/elalish/manifold/releases/tag/v4.0.0
