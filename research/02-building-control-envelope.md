# 02 — Building Control rules that shape a Bangkok condo envelope

Research date: 12 Dec 2026. Scope: Building Control Act B.E. 2522 (BCA), its ministerial regulations (MR / กฎกระทรวง), and the Bangkok Building Control Ordinance B.E. 2544 (BMA-44). Zoning (FAR, OSR, uses) is in `01-bangkok-zoning-plan.md`.

## Sources and trust

| Tag | Instrument | Text used |
|---|---|---|
| [MR33] | MR No. 33 (2535): high-rise and extra-large buildings. Amended by MR 42, MR 50 (2540) and MR 69 (2564) | Council of State consolidation [2] and ASA "upd69" [3]. They agree on ข้อ 1–6 |
| [MR55] | MR No. 55 (2543), RG 117/75ก. Amended by MR 58, 61, 66 and 68 (RG 137/98ก, 3 Dec 2563) | Transcriptions [4][5]. MR 66, 68 and 69 read as scanned Royal Gazette (RG) pages [6] |
| [BMA44] | ข้อบัญญัติกรุงเทพมหานคร เรื่อง ควบคุมอาคาร พ.ศ. 2544, RG 118/พิเศษ 75ง | Association of Siamese Architects (ASA) transcription [7]. No amendment found; the 2566 repeal ordinance [8] cancelled only old zone ordinances |
| [MR7] | MR No. 7 (2517): parking | ASA consolidation [9] |

- krisdika.go.th and ratchakitcha refused connections, so this text comes from professional transcriptions rather than Gazette scans. Two independent copies give the same numbers.
- **How the layers combine:**
  - BCA s.9–10: a local ordinance may add detail to an MR, so both apply. The engine takes the stricter value.
  - BCA s.12: the town-planning law prevails over both where they conflict.

## 1. Categories and thresholds

| Category | Definition | Height measured |
|---|---|---|
| **อาคารสูง** (high-rise, HR) | Occupiable building **≥ 23.00 m** (BCA s.4; MR33 ข้อ 1; BMA44 ข้อ 5(110)) | Site ground level → **roof-deck floor** (พื้นดาดฟ้า). Gable or hip roof → top of the top-storey wall |
| **อาคารขนาดใหญ่พิเศษ** (extra-large, XL) | Area **≥ 10,000 m²**, all floors or any one floor of one building (MR33 ข้อ 1) | — |
| **อาคารขนาดใหญ่** (large, L) | Area **> 2,000 m²**, or **≥ 15 m** high with > 1,000 m² (MR55 ข้อ 1; BMA44 ข้อ 5(101)) | Ground → roof deck |
| **อาคารอยู่อาศัยรวม** | Multi-family building (MR55, BMA44). A condominium (อาคารชุด) is this building type | — |

- **HR or XL triggers all of MR33:** frontage gate, 6 m clearance on every side, fire ring road, FAR ≤ 10, open space ≥ 30% of the plot. Basements may not be dwellings (ข้อ 7).
- **L** is named in BMA44's road-setback rule. It also sets parking at 1 space per 120 m².
- **The low-rise product:** a roof deck just under 23 m (the typical "8-storey low-rise") stays outside MR33.

## 2. Road and frontage requirements

**MR33 ข้อ 2 (as amended by MR 50)**, for HR or XL only:

| Total floor area | Plot needs | Public road เขตทาง (right of way, ROW) | Continuity |
|---|---|---|---|
| **≤ 30,000 m²** | One side **≥ 12.00 m** on it | **≥ 10.00 m** | That width all the way to a junction with another public road of ROW ≥ 10 m |
| **> 30,000 m²** | One side **≥ 12.00 m** on it | **≥ 18.00 m** | That width all the way to a junction with another public road of ROW ≥ 18 m |

- **Access strip:** the frontage land must be **≥ 12 m wide continuously to the building** and kept open for fire trucks.
- **Ashton Asoke** (Supreme Administrative Court อส.188/2566, 19 Jul 2023): access over Mass Rapid Transit Authority (MRTA) land, under a permission that could be revoked, did not count as frontage. The permit was revoked [10].
- **Pending change:** the cabinet approved a draft MR33 amendment in principle in 2023 (fire safety, "เขตทาง", land-locked plots). The land-locked part was **postponed** in Jan 2024 [11], and ASA lists no later amendment. **UNCONFIRMED** for late 2026.

**Low-rise access (BMA44 ข้อ 52(6), 53).** Buildings over 2 storeys or 8 m (dwellings of ≤ 3 storeys excepted) must meet one of:
- **(a) On the road:** the road-facing building line is **> 1/8 of the building's external perimeter** and **≤ 20 m** from the road.
- **(b) Off the road:** a front open space **6 m deep (12 m above 3 storeys)**, continuous for **≥ 1/6 of the building perimeter**, linked to the road by an internal road **≥ 6 m** wide (**≥ 5 m** headroom where it passes under the building).

**CONFLICT:** English summaries cite a "frontage ≥ 1/6 of the plot perimeter". The national rule is a fixed 12 m; the 1/6 and 1/8 fractions are BMA44's and apply to the **building** perimeter. The pre-1997 MR33 text was not checked (scanned only).

## 3. Height versus road width (the 2:1 plane)

**MR55 ข้อ 44:** at any point, height ≤ **2 × the horizontal distance from that point, measured perpendicular to the far-side boundary of the nearest public road** (แนวเขตด้านตรงข้ามของถนนสาธารณะที่อยู่ใกล้อาคารนั้นที่สุด). BMA44 ข้อ 49 is the same.

| Point | Rule |
|---|---|
| Height measured | From road level (or ground level) to the **highest part of the building**. Gable or hip roof: top of the top-storey wall. BMA44 ข้อ 5(7) uses road level |
| Rooftop structures | "Other structures deemed buildings" on the roof are not counted (MR 68) |
| Two unequal parallel roads (ข้อ 45) | Roads ≤ 60 m apart and building ≤ 60 m wide along the wider road → use the **wider** road |
| Corner of two unequal roads (ข้อ 46) | Use the **wider** road; building ≤ 60 m long on the narrower road |
| Very wide road (BMA44 ข้อ 49 ¶2) | Building within 100 m of a road ≥ 80 m wide, with access ≥ 12 m → use that road |
| Road width | เขตทาง = full width between land lines, including footpaths and ditches (BMA44 ข้อ 5(4)) |
| Far-side line | The opposite edge of that right of way, not the kerb |

- **CONFLICT:** summaries mention a "> 60 m road" rule; none exists. The 60 m figures are road spacing and building length.
- **Geometry:** a plane rising at 2:1 from height 0 on the far-side line. Height allowed at the plot's road edge = 2 × ROW.
- **Two different heights:** the 2:1 rule uses the highest point; the HR test uses the roof deck.

## 4. Setbacks from the road

MR55 ข้อ 41 and BMA44 ข้อ 50. Any building near a road < 6 m wide must be ≥ 3 m from the road centreline. For buildings over 2 storeys or 8 m, and (BMA) large buildings:

| ROW width W | Building line (แนวอาคาร: outermost wall, column or stair; MR 68) at least |
|---|---|
| < 10 m | **6 m from the centreline**, i.e. 6 − W/2 from the boundary |
| 10–20 m | **W/10 from the boundary** |
| > 20 m | **2 m from the boundary** |

- BMA exempts dwellings of ≤ 3 storeys or ≤ 10 m with ≤ 1,000 m². Nothing may project into the 3 m-from-centreline zone except a fence ≤ 2 m high.
- **HR or XL (MR33 ข้อ 4):** every part of the building, above or below ground, must be **≥ 6.00 m from any public road or other owner's land**. Foundations are excepted.

## 5. Side and rear boundaries

| Rule | Condition | Distance from boundary |
|---|---|---|
| MR55 ข้อ 50 | Wall with openings, or a balcony; building **≤ 9 m** | **2 m** |
| MR55 ข้อ 50 | Same; **9–23 m** | **3 m** |
| MR55 ข้อ 50 | Blank wall (ผนังทึบ) | 0.5 m, or at the boundary if ≤ 15 m with the neighbour's written consent |
| BMA44 ข้อ 54 | Openings on storeys 1–2 or ≤ 9 m | 2 m |
| BMA44 ข้อ 54 | Openings on storey 3+ or > 9 m | 3 m |
| BMA44 ข้อ 55 | Clear space all round, building ≤ 15 m | **1 m** |
| BMA44 ข้อ 55 | Clear space all round, building > 15 m | **2 m** |
| **MR33 ข้อ 4 (HR/XL)** | Every road or neighbour edge | **6 m**, above and below ground |

- **MR33 ข้อ 3 (HR/XL):** an uncovered road with a traffic surface **≥ 6.00 m** wide **around the building** (โดยรอบอาคาร).
  - It may lie in road-side no-build strips. Measure from any road-widening line.
- **MR 69:** a fire-truck bay ≥ 3 × 10 m (not under a skybridge), next to the external fire-service water inlet. An ambulance bay ≥ 2.4 × 7 m, ≤ 60 m walk from the fire lift or escape exit.
- **CONFLICT:** for blank walls, MR55 allows 0.5 m; BMA44 requires 1–2 m. In Bangkok, use BMA.

## 6. Open space (ที่ว่าง)

**Definition:** area with no roof or structure over it, including pools, outdoor parking, and structures ≤ 1.20 m high with nothing above them. Area under a skybridge also counts (MR 66).

| Source | Applies to | Minimum open space |
|---|---|---|
| MR55 ข้อ 33 | Residential buildings and อาคารอยู่อาศัยรวม | **30% of the largest floor** |
| BMA44 ข้อ 52(1) | Residential, Bangkok | **30% of land area** |
| MR33 ข้อ 6 | Residential or mixed-use HR/XL | **30% of the plot** |

- **CONFLICT on the basis:** in Bangkok the land-area basis binds, so site coverage ≤ 70%.
- **With the zoning plan:** the rules stack. Required open area = max(0.30 × plot, 0.30 × largest floor, OSR × GFA). The plan prevails if its definition is stricter (BCA s.12).

## 7. Waterways

MR55 ข้อ 42; BMA44 has no separate clause.

| Water body | Setback from its boundary (เขตแหล่งน้ำ) |
|---|---|
| < 10 m wide | **3 m** |
| ≥ 10 m wide (including the Chao Phraya) | **6 m** |
| Lake, บึง or sea | **12 m** |

- Exempt: bridges, piers, fences, drains, signs, and open parking.
- Area-specific riverside regulations (e.g. Bang Sue/Dusit, 2017) add limits. These are **UNCONFIRMED**.

## 8. Other envelope limits

- **Height overlays:**

| Area | Rule | Status |
|---|---|---|
| Monument area, Hiran Ruchi / Bang Yi Ruea (MR 2563) | **17 m** within 200 m of the centre; **27 m** in the next 100 m [12] | Verified |
| Wat Arun view zones | 16 / 24 / 40 / 70 m tiers | **UNCONFIRMED** |
| Rattanakosin (ordinances from 2528) | 16 m, or 12 m in parts | **UNCONFIRMED** |
| Victory Monument; Chao Phraya banks (MRs 2563) | Colour and material controls only | Verified |

- **Airports:** under the Air Navigation Act B.E. 2497 s.58–59, building in a declared safety zone needs permission from the Civil Aviation Authority of Thailand (CAAT).
  - I could not retrieve the Bangkok surfaces.
  - Placeholder (ICAO Annex 14, not Thai text): 45 m inner horizontal surface within about 4 km; approach slope 2%; transitional slope 14.3%.
  - **UNCONFIRMED.**
- **EIA** (summary table [13], secondary):
  - Item 31: an อาคารอยู่อาศัยรวม with **≥ 80 units or ≥ 4,000 m² usable area** needs an EIA at the permit stage.
  - Item 27.1: any HR or XL building on a listed riverbank also needs one.
  - A 2025 amendment of item 27 is **UNCONFIRMED**.
- **Parking** (MR7, BMA44): units ≥ 60 m² need 1 space per unit. A large building needs the greater of that and 1 space per 120 m².
- **Unit size:** each unit ≥ 20 m² (MR55 ข้อ 19).

## 9. Floor area and storey heights

- **พื้นที่อาคาร (floor area)** (MR33 ข้อ 1 as amended by MR 50; BMA44 ข้อ 5(62)):
  - Every occupiable floor, measured to the outer edge of beams or walls.
  - **Balconies and verandas count.**
  - Excluded: the roof deck and stairs above the roof (MR33), and skybridges (MR 66).
  - Basements and parking are **not excluded**.
- **FAR cap:** MR33 ข้อ 5 limits FAR to **≤ 10** (all buildings on the plot) for HR or XL.
  - **CONFLICT:** the plan allows 10 + 20% bonus in some zones, and BCA s.12 favours the plan. **UNCONFIRMED.**
- **Storey heights:**
  - The legal minimum floor-to-floor is **2.60 m** for residential rooms (MR55 ข้อ 22 measures floor to floor).
  - Industry practice (secondary): typical floors 2.8–3.2 m (≈ 2.9 m in 8-storey low-rise); lobby 4–6 m; parking 2.7–3.2 m; rooftop plant 3–6 m.

## Rule set for the engine

**Inputs**
- Plot polygon. Each edge is typed road{ROW W, optional widening line}, waterway{width} or neighbour.
- Design values: deck height H_deck, top height H_top, GFA, largest floor, units.
- Compute two envelopes: **low-rise** (H_deck < 23 m and GFA < 10,000 m²) and **high-rise**.

1. **Category.**
   - HR = H_deck ≥ 23.
   - XL = any one building's area ≥ 10,000 m².
   - L = area > 2,000, or (H_deck ≥ 15 and area > 1,000).
   - Source: BCA s.4; MR33 ข้อ 1; MR55 ข้อ 1.
2. **HR/XL frontage gate.**
   - Pass only if a public-road edge segment is ≥ 12 m long and the road has ROW ≥ 10 m (GFA ≤ 30,000) or ≥ 18 m (GFA > 30,000).
   - The user must confirm the road keeps that width to a junction with an equally wide road.
   - The plot must contain a clear corridor ≥ 12 m wide from that segment to the footprint.
   - Fail → offer only the low-rise envelope. Source: MR33 ข้อ 2.
3. **HR/XL inset.** Inset every road and neighbour edge by **6.00 m**, at all levels including basements and balconies. Source: MR33 ข้อ 4.
4. **HR/XL fire ring.**
   - The band between the footprint and the inset holds an uncovered roadway ≥ 6 m wide, with no podium or canopy over it.
   - Place a fire-truck bay ≥ 3 × 10 m beside the fire-service water inlet, and an ambulance bay ≥ 2.4 × 7 m ≤ 60 m walk from the fire lift or exit.
   - Source: MR33 ข้อ 3, ข้อ 29/1.
5. **Road setback** (buildings > 2 storeys or > 8 m, or L). Inset each road edge by s(W):
   - W < 10: s = max(0, 6 − W/2);
   - 10 ≤ W ≤ 20: s = W/10;
   - W > 20: s = 2.
   - Measure from the widening line if one exists. For HR/XL, s = max(s, 6). Source: MR55 ข้อ 41; BMA44 ข้อ 50.
6. **2:1 plane.**
   - Reference road = the nearest public road.
     - Corner with an unequal road → the wider road; façade on the narrower road ≤ 60 m (ข้อ 46).
     - Two unequal parallel roads ≤ 60 m apart, façade on the wider road ≤ 60 m → the wider road (ข้อ 45).
     - Within 100 m of a road ≥ 80 m wide, with access ≥ 12 m → that road (BMA44 ข้อ 49).
   - F = the reference road's plot-side boundary, offset outward by W.
   - Constraint: for every point p of the building, H_top(p) ≤ 2·dist(p, F). Rooftop "structures deemed buildings" are excluded.
   - Source: MR55 ข้อ 44, MR 68.
7. **Side and rear, low-rise** (neighbour edges).
   - Façades with openings or balconies: inset 2 m if H ≤ 9, else 3 m. Source: MR55 ข้อ 50; BMA44 ข้อ 54.
   - Blank façades: inset 1 m if H ≤ 15, else 2 m. Source: BMA44 ข้อ 55.
   - Default: assume openings.
8. **Waterways.** Inset waterway edges 3 m (< 10 m wide), 6 m (≥ 10 m) or 12 m (lake). For HR/XL, at least 6 m. Source: MR55 ข้อ 42.
9. **Open space check.** Uncovered area ≥ max(0.30 × plot, 0.30 × largest floor, OSR × GFA). Source: BMA44 ข้อ 52; MR55 ข้อ 33; MR33 ข้อ 6; file 01.
10. **FAR check.**
    - HR/XL: Σ GFA ÷ plot ≤ 10. GFA includes balconies, basements and parking; it excludes the roof deck, stairs above the roof and skybridges.
    - Also apply the zoning FAR, with a warning if a bonus takes FAR past 10.
    - Source: MR33 ข้อ 5.
11. **Low-rise frontage check** (more than 3 storeys). Pass if either:
    - (a) a façade ≤ 20 m from the road is longer than perimeter/8; or
    - (b) a front open space 12 m deep, running ≥ perimeter/6, linked by a drive ≥ 6 m wide (≥ 5 m headroom if under the building).
    - Source: BMA44 ข้อ 52(6), 53.
12. **Overlays.** H_top ≤ the minimum height cap of any overlay polygon the plot falls in: airport (UNCONFIRMED), monuments (e.g. 17 / 27 m), Rattanakosin (UNCONFIRMED).
13. **Flags (not geometry).**
    - EIA if units ≥ 80, usable area ≥ 4,000 m², or HR/XL on a listed riverbank.
    - Parking = max(units ≥ 60 m² × 1, ⌈GFA/120⌉ if L).
    - Unit area ≥ 20 m².
14. **Storeys from height.**
    - n = 1 + ⌊(H_deck − 4.5) / h_typ⌋, with h_typ = 3.0 by default (must be ≥ 2.60).
    - Low-rise preset: H_deck ≤ 22.9 m. H_top = H_deck + 4 m rooftop allowance.
15. **Envelope** = (plot ∩ insets from R3/R5/R7/R8) extruded, cut by the R6 plane and the R12 caps. Then run R9–R11 as pass/fail.

### References
[1] BCA consolidated: http://download.asa.or.th/03media/04law/cba/cba22-upd60.pdf
[2] https://lawplayer.com/th/act/pythainlp_8663640b2f6f8998
[3] http://download.asa.or.th/03media/04law/cba/mr/mr35-33-upd69.pdf
[4] https://data.yotathai.org/legacy/uploads/2/8/0/3/28039899/กฎกระทรวงฉบับที่_55_พรบ.ควบคุมอาคาร_update.pdf
[5] http://download.asa.or.th/03media/04law/cba/mr/mr43-55-upd68(bm).pdf
[6] http://download.asa.or.th/03media/04law/cba/mr/mr63-68.pdf (also mr64-69.pdf, mr59-66.pdf)
[7] http://download.asa.or.th/03media/04law/cba/bb/bb44-03.pdf
[8] http://download.asa.or.th/03media/04law/cba/bb/bb66.pdf
[9] http://download.asa.or.th/03media/04law/cba/mr/mr17-07-upd64.pdf
[10] https://www.isranews.org/article/isranews-news/120570-Supreme-Administrative-Court-Ashton-Asoke-adjudication-news.html
[11] https://www.thansettakij.com/real-estate/587238
[12] http://download.asa.or.th/03media/04law/cba/mr/mr63-66i.pdf
[13] https://download.asa.or.th/03media/04law/eqa/eia-sum.pdf
