# 01 — Bangkok Comprehensive Plan (ผังเมืองรวมกรุงเทพมหานคร): zoning layer

Researched 12 Dec 2026. **Primary** means Royal Gazette (ราชกิจจานุเบกษา) text or BMA's own pages. Everything else is labelled *secondary*. Clause numbers (ข้อ) refer to the 2013 regulation [G].

## 1. Plan in force on 12 Dec 2026: the 2013 plan

**The 2013 plan is in force: กฎกระทรวงให้ใช้บังคับผังเมืองรวมกรุงเทพมหานคร พ.ศ. 2556.** It was published in Royal Gazette vol. 130, part 41 ก, on 16 May 2013 and corrected by an errata notice (แก้คำผิด) in vol. 130, part 91 ก, on 9 Oct 2013 [G].
- ข้อ 1 originally limited the plan to five years. The Town Planning Act (No. 4) B.E. 2558, s.14, removed that limit: plans already in force "ให้คงใช้บังคับต่อไปได้จนกว่าจะมี" (stay in force until a new one is issued) [A4]. The 2019 Town Planning Act's transitional clause was not read in the primary text: **UNCONFIRMED**, but every source still treats the 2013 plan as in force.
- I found no amending regulation to the 2013 plan.
- **4th revision (ปรับปรุงครั้งที่ 4): not enacted.**
  - BMA ran the 90-day public posting (ปิดประกาศ 90 วัน) from 10 Aug to 9 Nov 2026 [P90].
  - Nation, 10 Nov 2026: the plan is at stage 11 of 18, about 5,000 petitions were filed, and it is "expected to take effect towards the end of 2027" [N1] (*secondary*).
  - I found no Royal Gazette notice.
  - Conflicting dates: Wikipedia says mid-2027 and puts the 90-day posting in June 2026 [W]. BMA's own page says August; I trust BMA.
- **Decision for the tool: encode the 2013 plan.** Note that the draft renumbers the zones (§8).

## 2. Zone table (2013 plan) [G] (ข้อ 7–33)

Definitions in ข้อ 4 [G]:
- **FAR (อัตราส่วนพื้นที่อาคารรวมต่อพื้นที่ดิน)** = "อัตราส่วนพื้นที่อาคารรวมทุกชั้นของอาคารทุกหลังต่อพื้นที่ดินที่ใช้เป็นที่ตั้งอาคาร". In English: total floor area of all floors of all buildings ÷ the land used as the building site.
- **OSR (อัตราส่วนของที่ว่างต่อพื้นที่อาคารรวม)** = "อัตราส่วนของที่ว่างอันปราศจากสิ่งปกคลุมของพื้นที่ดินที่ใช้เป็นที่ตั้งอาคาร**ต่อพื้นที่อาคารรวมทุกชั้นของอาคารทุกหลัง**". In English: uncovered open land ÷ **total floor area**, not ÷ land. **Confirmed.**

Every zone's OSR clause adds three things:
- The open space must still be at least the Building Control Act minimum.
- At least 50% of the open space must be permeable planted area (พื้นที่น้ำซึมผ่านได้).
- FAR and OSR stay capped in aggregate if the plot is later subdivided.

Worked example: required open land = OSR × GFA. So ย.10 at full FAR needs 4% × 8 = 32% of the land open.

| Code | Colour | Meaning | FAR | OSR % | Condo / อาคารอยู่อาศัยรวม (GFA thresholds in m²) |
|---|---|---|---|---|---|
| ย.1 | Yellow | Low-density residential, suburban | 1 | 40 | Prohibited. Height ≤12 m, 2 m clear around building |
| ย.2 | Yellow | Low-density, suburban growth | 1.5 | 20 | Only ≤1,000 on ROW ≥16 m. Height ≤12 m |
| ย.3 | Yellow | Low-density, conserve suburbs | 2.5 | 12.5 | ≤1,000 free. 1,000–10,000 needs ROW ≥30 m **or** ≤500 m from station. >10,000 prohibited |
| ย.4 | Yellow | Low-density, within transit service | 3 | 10 | ≤2,000 free. 2,000–10,000 needs ROW ≥10 m or ≤500 m. >10,000 prohibited. BMA/NHA/CODI low-income housing exempt |
| ย.5 | Orange | Medium density | 4 | 7.5 | ≤10,000 free. >10,000 needs ROW ≥30 m or ≤500 m. Low-income exempt |
| ย.6 | Orange | Medium density, suburban centres | 4.5 | 6.5 | Same as ย.5 |
| ย.7 | Orange | Medium density, transit service | 5 | 6 | ≤10,000 free. >10,000 needs ROW ≥30 m or ≤500 m |
| ย.8 | Brown | High density, inner city, scenic | 6 | 5 | No zoning-plan condo condition |
| ย.9 | Brown | High density, transit | 7 | 4.5 | None |
| ย.10 | Brown | High density, next to CBD and transit | 8 | 4 | None |
| พ.1 | Red | Community commercial | 5 | 6 | >5,000 prohibited |
| พ.2 | Red | Suburban centre | 6 | 5 | ≤5,000 free. 5,000–10,000 needs ROW ≥16 m or ≤500 m. >10,000 needs ROW ≥30 m or ≤500 m |
| พ.3 | Red | City commercial centre | 7 | 4.5 | Same as พ.2 |
| พ.4 | Red | Secondary CBD around transit | 8 | 4 | None |
| พ.5 | Red | Main CBD | 10 | 3 | None |
| อ.1 | Purple | Low-pollution industry | 2 | 15 | >2,000 prohibited |
| อ.2 | Purple | Industry | 1.5 | 20 | >2,000 prohibited |
| อ.3 | สีเม็ดมะปราง (plum-seed) | Warehousing | 1 | 40 | >1,000 prohibited |
| ก.1 | White, green border and hatching | Rural conservation, flood-prone | 0.5 | 100 | Prohibited. Height ≤12 m |
| ก.2 | White, green border and hatching | Rural conservation | 1 | 40 | Prohibited. Height ≤12 m |
| ก.3 | White, green border and hatching | Coastal aquaculture | 0.5 | 100 | Prohibited. Height ≤12 m |
| ก.4 | Green | Rural and agricultural | 1 | 40 | Prohibited. Height ≤12 m |
| ก.5 | Green | Rural community centre | 1 | 40 | Only ≤1,000 within 500 m of a university. Height ≤12 m |
| ศ.1 | Light brown | Thai cultural conservation | 3 | 10 | >1,000 prohibited |
| ศ.2 | Light brown | Conservation plus commerce | 4 | 7.5 | >1,000 prohibited |
| ส. | Blue | Government and utilities | — | — | State-related uses only |

Notes on the table:
- That makes 26 zone types. ก.1–ก.5 exist; the brief listed only ก.1–ก.4.
- "Free" means the zoning plan sets no road condition. Building Control Act road-width and frontage rules still apply (other agent).
- Height: the plan caps height only in ย.1, ย.2 and ก.1–ก.5, at 12 m measured from road level to the top of the highest wall.

## 3. Rules the plan adds on top of national building law

- **Station distance (ข้อ 37):** "ให้วัดระยะจากแนวเขตชานชาลาสถานี" — measure the 500 m from the edge of the station **platform** [G]. Two points are **UNCONFIRMED**: whether part or all of the plot must lie inside 500 m, and whether stations not yet open count.
- **What "on a road of ROW ≥ X m" means (ข้อ 36, as corrected by the errata)** [G]:

  | ROW ≥ | Frontage on that road | Road runs through to another public road; one end ≥ / other end ≥ | Plot lies within … of the ROW edge |
  |---|---|---|---|
  | 10 m | 12 m | 10 / 8 m | 200 m |
  | 12 m | 12 m | 12 / 8 m | 200 m |
  | 16 m | 16 m | 16 / 12 m | 300 m |
  | 30 m | 30 m | 30 / 16 m | 500 m |

  Planned widenings of existing roads (สาย ก/ข) count at their planned ROW. That planned ROW line also becomes the reference for building-line setbacks. The through-road clause ("ด้านหนึ่ง…อีกด้านหนึ่ง") is ambiguous. **Treat it as a user-confirmed checkbox.**
- **Green setbacks (ข้อ 40)** [G]:
  - ล.2 roads: a 2 m planted strip behind the ROW.
  - ล.3 waterways: 3 m back from waterways narrower than 10 m, 6 m from waterways 10 m or wider.
  - These setbacks feed directly into the 3D envelope.

## 4. FAR bonuses (2013 plan) [G] (ข้อ 51–57)

| ข้อ | Trigger | Bonus | Who qualifies |
|---|---|---|---|
| 52 | Low-income, below-market (≥20% under the project's average price per m²), or rehoused-resident units (within 5 km) | ≤ +20%. Bonus GFA ≤ 4 × the area provided | Any residential use, any zone. "Low income" = income ≥20% below Bangkok's average household income |
| 53 | Public open space or park on the plot (statutory open space does not count) | ≤ +20%. Bonus GFA ≤ 5 × the space provided | Only **อาคารสาธารณะ** (public buildings) in ย.8–ย.10 and พ.2–พ.5 |
| 54 | Extra public car parking (beyond the building's own requirement) within 500 m of one of the 8 named park-and-ride stations: Thailand Cultural Centre, On Nut, Lat Krabang, Hua Mak, Bang Bamru, Taling Chan, Udom Suk, Bearing. Most likely reading of the Thai list; reading it as "any station" is less likely | ≤ +20%. Bonus GFA ≤ 30 m² per extra space. The added parking is exempt from FAR and OSR | Only **อาคารสาธารณะ** |
| 55 | Rainwater retention (พื้นที่รับน้ำ) of ≥1 m³ per 50 m² of land | +5%, rising proportionally, capped at 20%. In effect bonus = min(20%, 5% × V ÷ (land ÷ 50)) | Any building |
| 56 | Energy-conservation certificate from the Thai Green Building Institute (มูลนิธิอาคารเขียวไทย) or another body approved by the Town Planning Committee | Level 1 +5%, level 2 +10%, level 3 +15%, level 4 +20% | Any building |
| 57 | **All bonuses combined** | **≤ +20%** | — |

Reading notes:
- "เพิ่มได้ไม่เกินร้อยละยี่สิบ" is read as +20% of the base FAR, e.g. 8 → 9.6. This is the standard reading.
- Bonus floor area still raises the OSR requirement, because only ข้อ 54 parking is exempted.
- **Risk:** under the Building Control Act, อาคารสาธารณะ means buildings for public assembly. A pure condo is probably **not** one, so ข้อ 53 and 54 likely apply only to mixed-use schemes. **UNCONFIRMED**; ask BMA or the other agent.

## 5. Measuring "total floor area" (พื้นที่อาคารรวม)

- The plan defines FAR only as "all floors of all buildings" (ข้อ 4). It gives no list of exclusions.
- The only carve-out is ข้อ 54's extra public parking. That implies ordinary parking **is counted**.
- How balconies, corridors, basements and voids are measured comes from Building Control Act regulations or BMA practice, not the plan. **UNCONFIRMED here**; coordinate with the other agent.
- I could not reach DPT's Q&A board (info.dpt.go.th timed out).
- **Tool default:** count every enclosed floor, including parking and basements, and expose the exclusions as toggles.
- The same "พื้นที่อาคารรวม" figure presumably drives the condo GFA thresholds (1,000/2,000/5,000/10,000 m²).

## 6. Zone-boundary GIS data

| Source | What | Status |
|---|---|---|
| BMA City Planning (สำนักการวางผังและพัฒนาเมือง) web portal [CP1], [CP2] | 2013 regulation; district PDF maps | Official. Returned **403** to us |
| cityplangis.bangkok.go.th map download [CP3] | 2013 and draft maps; search snippets mention a service fee | Connection reset; formats unverified |
| ArcGIS REST `https://cpudgiapp.bangkok.go.th/arcgis/rest/services/GI_Platform/BMAGI_Planing/MapServer` | National open-data catalogue lists layer 2 = BDCTL_POLYGON (building-control areas), UTM 47N, released 2022-08-31 [GD]. A third-party repo says **layer 1** = 2013 land-use subzones with fields `LUP_SUBZON`, `LUP_FAR`, `LUP_OSR` [GH1] | **Unverified**: ECONNRESET from our network, probably geo or bot blocking. Another repo reports the server's point query returns nothing, so it ran point-in-polygon locally [GH2] |
| Draft revision 4 maps (Google Drive PDFs) [P90] | Draft only | Not in force |

**Licence:** no licence is published for these layers [GH1], [GH2]. Regulations and state notices are not copyrighted under Thai copyright law; that is a general legal note, not checked. Credit the source as "สำนักการวางผังและพัฒนาเมือง กทม.".

**Fallback for a 48-hour build:**
1. Trace one subzone polygon from the official PDF map into static GeoJSON and record its provenance.
2. Outside that polygon, offer a zone dropdown (the table above) with an "unverified zone" banner.
3. Have the user enter road ROW and frontage, and compute station distance from a hand-entered platform polygon.

## 7. Recommended demo zones

| Rank | Zone | Example area | Why it demos well |
|---|---|---|---|
| **1** | **ย.7** (FAR 5, OSR 6) | On Nut, Sukhumvit 77 corridor. A seller listing claims ย.7 for On Nut Soi 46 [L3] (*verify*). "สถานีอ่อนนุช" is named in ข้อ 54 | The classic condo question: past 10,000 m², the plot needs a ≥30 m ROW **or** must lie within 500 m of the platform. Example: a 2,000 m² plot at FAR 5 gives exactly 10,000 m². The +20% bonus (12,000 m²) is usable **only** near a station or on a 30 m road. Required open land rises from 30% to 36% |
| 2 | **ย.10** (FAR 8, OSR 4) | Sukhumvit 39 / Phrom Phong (listing says "Y10-4") [L1]; Ekkamai, Sukhumvit 63 ("Y.10-8") [L2] (*listings, verify*) | Prime luxury market. The zoning plan has no condo conditions, so the bind comes from building law: e.g. a listed Soi Phrom Mit plot fronts a 7 m soi [L1], so FAR 8 is likely unusable there. Clean FAR/OSR/bonus arithmetic |
| 3 | **พ.3** (FAR 7, OSR 4.5) | Ramkhamhaeng Road. Reported as red with FAR 7 under the 2013 plan [T1]; พ.3 is inferred | Two-tier condo rules (5,000 / 10,000 m²; ROW 16 or 30 m; 500 m). ข้อ 53 open-space bonus available for mixed-use. Tests whether the unopened Orange Line stations count |

## 8. Conflicts found

1. **Zone codes differ between plans.** The draft uses ย.1–ย.15 and พ.1–พ.8. Draft ย.9 is FAR 5 / OSR 8 and draft ย.15 is FAR 8 / OSR 5, versus 2013 ย.7 (5 / 6) and ย.10 (8 / 4) [D4T]. The draft also measures OSR against "พื้นที่ใช้สอยรวม" (usable floor area) [D4]. Any page quoting codes above ย.10 or above พ.5 is citing the draft.
2. A JLL listing gives "Por.3-5, FAR 7, OSR 5" near MRT Khlong Bang Phai [J]. That station is in Nonthaburi, so the listing reflects another province's plan. Bangkok's พ.3 OSR is 4.5 [G].
3. Some articles measure the 500 m "from the station centre". That is draft TOD language; the 2013 plan measures from the platform edge [G] (ข้อ 37).
4. Expected effective date of the new plan: mid-2027 [W] versus late 2027 [N1]. I trust the latest-dated source, Nation of 10 Nov 2026.

## 9. Biggest uncertainties

- Whether ข้อ 53 and 54 bonuses apply to a pure condo (the อาคารสาธารณะ question).
- FAR floor-area exclusions: parking, basements, balconies.
- Whether "within 500 m" means part or all of the plot, and whether unopened stations count.
- How to read the ข้อ 36 through-road clause.
- Whether the ArcGIS layer is reachable and what its schema and licence are.

---
[G]: https://download.asa.or.th/03media/04law/cpa/mr56-bma.pdf "Royal Gazette scan of the 2013 regulation plus errata (ASA mirror; primary text)"
[A4]: https://reic.or.th/Upload/58_33965_1540186042_47552.PDF "Town Planning Act No.4 B.E.2558, Royal Gazette 132/86ก"
[P90]: https://plan4bangkok.com/process/ "BMA revision-4 site: 90-day posting"
[N1]: https://www.nationthailand.com/business/property/40073336 "Nation, 10 Nov 2026 (secondary)"
[W]: https://en.wikipedia.org/wiki/Bangkok_Comprehensive_Plan "secondary"
[D4]: https://drive.google.com/file/d/1TUHldvRIL8-BdzsExLCSg7rRtSFopKLl/view "Draft revision 4 land-use regulations"
[D4T]: https://drive.google.com/file/d/1wCbTfC55N5UGtw7rnmqZboNiXMs7h7Aa/view "Draft revision 4 summary table"
[CP1]: https://webportal.bangkok.go.th/cpud/page/sub/25970/ "BMA CPUD: 2013 regulation page"
[CP2]: https://webportal.bangkok.go.th/cpud/page/sub/22628/ "BMA CPUD: district maps"
[CP3]: https://cityplangis.bangkok.go.th/cpdPortal/index.php/map-download/
[GD]: https://dev.data.go.th/en/dataset/bdctl_polygon "data.go.th catalogue record"
[GH1]: https://github.com/jayeshrajani/PlotPilot "third-party"
[GH2]: https://github.com/skymavan/bangkok-feasibility "third-party"
[L1]: https://www.ddproperty.com/en/property/ขายที่ดิน-279-ตารางวา-สุขุมวิท-39-for-sale-7986219 "listing"
[L2]: https://www.fazwaz.com/property-sales/land-for-sale-in-khlong-tan-nuea-bangkok-u1897137 "listing"
[L3]: https://landthaimart.com/property/%E0%B8%AD%E0%B9%88%E0%B8%AD%E0%B8%99%E0%B8%99%E0%B8%B8%E0%B8%8A46/ "listing"
[T1]: https://www.thansettakij.com/real-estate/589864 "Thansettakij, 2 Mar 2024"
[J]: https://invest.jll.com/uk/en/listings/land/15-rai-freehold-land-0-m-from-mrt-khlong-bang-phai-park-ride-station "listing"
