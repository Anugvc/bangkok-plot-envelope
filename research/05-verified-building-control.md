# 05 — Verified building-control rules for the envelope engine

13 Dec 2026. Merges the first pass (`02`), six verifiers and a critic; zoning values are file 04's.

**Passes.** V1 high-rise (HR) and extra-large (XL); V2 2:1 plane and road setbacks; V3 side setbacks, open space, precedence; V4 floor area, parking, EIA, storeys; V5 overlays; V6 practice cross-check; C critic. S is this synthesis, which re-read the Royal Gazette (RG) scan of MR 50 pp. 58–59, MR55 ข้อ 41/48/50, BMA44 ข้อ 49–55/84/90 and the plan's open-space-ratio (OSR) clauses.

**Source keys.** `src/` = <private>/sources/; `scr/` = <scratch>/. (`<private>` and `<scratch>` are local folders of source copies; they are not published.)

- BCA: `src/bca-upd60/`. RG scans: https://web.archive.org/web/20220903104254id_/http://www.ratchakitcha.soc.go.th/DATA/PDF/2535/A/039/1.PDF (s.9–10) and https://web.archive.org/web/20081203090136id_/http://www.ratchakitcha.soc.go.th:80/DATA/PDF/2522/A/080/1.PDF (s.12).
- MR50RG: RG 114/67ก, https://download.asa.or.th/03media/04law/cba/mr/mr40-50.pdf (copy in `scr/critic/mr50/`).
- MR33: `src/mr33-upd69/` and https://lawplayer.com/th/act/pythainlp_8663640b2f6f8998.
- MR55: `src/mr55-upd68/` and `scr/verify-bc/dl/yota55.pdf`.
- MR66/68/69: `src/mr66|mr68|mr69/`.
- MR41: https://download.asa.or.th/03media/04law/cba/mr/mr37-41.pdf.
- BMA44: `src/bma44/`. **¹ marks a clause seen only in this ASA transcription.**
- PLAN: `src/gazette-2556-bma-plan/mr56-bma.txt`.
- MON: `src/mr-monument-2563/`.
- OCS: Council of State opinions 605/2541, 613/2541, 101/2543, 695/2536 and 546/2546, in `scr/verify-bc/{dl3,dl4,ocs,practitioner}`.
- ADMCJ: https://so09.tci-thaijo.org/index.php/admcJ/article/download/5591/4552.
- BMC: https://bmc.go.th/wp-content/uploads/2020/06/48_2562.pdf.
- CHULA: https://so05.tci-thaijo.org/index.php/sarasatr/article/download/272771/183891/1143741.
- EIA66: https://www.onep.go.th/wp-content/uploads/2024/11/eiathailand2567.pdf.
- NOBLE: https://eia.onep.go.th/services/web//doc/download-eia-method?id=12562.
- AETAS: https://mgronline.com/politics/detail/9570000138842.
- ACTIVE: https://theactive.thaipbs.or.th/news/urban-20230830.
- BUILT: https://ph02.tci-thaijo.org/index.php/BUILT/article/view/255703.
- ANA: http://web.archive.org/web/20211117034959/https://www.caat.or.th/wp-content/uploads/2016/04/พรบ.-เดินอากาศ-Update-011058.pdf.

## 1. Verdict summary

| # | Claim (§ of 02) | Verdict | Corrected value | Evidence |
|---|---|---|---|---|
| 1 | Categories: HR deck ≥ 23.00 m; XL ≥ 10,000 m²; large building (L) > 2,000 m², or ≥ 15 m and > 1,000 m²; condo = อาคารอยู่อาศัยรวม (§1) | CONFIRMED | Inclusive; per building; MR7 has its own L | BCA s.4 "ตั้งแต่ยี่สิบสามเมตรขึ้นไป…ถึงพื้นดาดฟ้า"; MR33 ข้อ 1 "ในหลังเดียวกัน"; MR55 ข้อ 1 [V1] |
| 2 | HR/XL needs 30% open space (§1, §6) | CORRECTED | 30% if residential, else 10% | MR50RG ข้อ 6 "แต่ถ้าอาคารนั้นใช้เป็นที่อยู่อาศัยรวมอยู่ด้วย" [V1, S] |
| 3 | A deck under 23 m escapes MR33 (§1) | CORRECTED | Only if every building is also < 10,000 m² | MR33 ข้อ 1 [V1, V6] |
| 4 | L parking is 1 per 120 m² (§1, §8) | CORRECTED | max(⌈A_np/120⌉, per-use sum), where A_np excludes parking | BMA44¹ ข้อ 84(16) "จำนวนที่มากกว่า"; NOBLE "ไม่รวมพื้นที่จอดรถยนต์และทางวิ่ง" [V4, V6] |
| 5 | Frontage gate: 12 m on a road with ROW ≥ 10 m that joins a road ≥ 10 m (≤ 30,000 m²); 18 m / 18 m above that. "1/6 of perimeter" is wrong (§2) | CONFIRMED | The area is that building's own; ROW is the minimum at every point; the pre-1997 text also used 12 m | MR50RG ข้อ 5 "พื้นที่อาคารรวมกันทุกชั้น…๑๘.๐๐ เมตร" (twice); OCS 613/2541 fn 4 is truncated; OCS 101/2543 fn 1; AETAS [V1, V6, C, S] |
| 6 | 12 m clear access strip (§2) | CONFIRMED | Must be own land, start from the qualifying frontage, and be unbuilt | ข้อ 2 ¶3 "จนถึงบริเวณที่ตั้งของอาคาร"; OCS 101/2543 "ไม่ใช่ที่ดินที่เป็นถนนสาธารณะ" [V1, V6] |
| 7 | Ashton Asoke, อส.188/2566 (§2) | CORRECTED | Black-case no. อส.67/2564, read 27 Jul 2566; revocable access fails even with cabinet approval | ADMCJ "ข้อสงวนสิทธิ์ที่อาจถูกเปลี่ยนแปลง" [V1] |
| 8 | MR33 amendment pending (§2) | UNCONFIRMED | Not enacted as of 18 Jun 2569 | ASA index (amendments 42/50/69 only); Thansettakij "ชะลอการแก้ไข" [V1, V6] |
| 9 | BMA44 52(6)/53 is a low-rise rule (§2) | CORRECTED¹ | One either/or test, > 2 storeys or > 8 m, HR included | ข้อ 53 "ที่ไม่ต้องมีที่ว่างตามข้อ 52(3) และ 52(6)" [V1, V4, S] |
| 10 | 2:1 from the nearest road's far side; ROW incl. footpaths; no "60 m road" rule; two heights (§3) | CONFIRMED | Applies to every building; encroached strips excluded | MR55 ข้อ 44 "แนวเขตด้านตรงข้าม" (2 copies); BMA44 5(4); BMC (อ.1180/2558) [V2] |
| 11 | BMA44 ข้อ 49 is the same (§3) | CORRECTED¹ | Road-level datum, highest point; no gable rule, no MR68 exclusion, no ข้อ 45/46; ¶2 UNCONFIRMED | BMA44 5(7) "จากระดับถนนขึ้นไปถึงส่วนของอาคารที่สูงที่สุด" [V2, S] |
| 12 | Rooftop structures excluded (§3) | CORRECTED | Only separate structures that are buildings, and only under MR55 | MR68 ข้อ 3 "สิ่งที่สร้างขึ้นอย่างอื่นเป็นอาคาร" [V2] |
| 13 | Wider road governs, ข้อ 45/46 (§3) | CONFIRMED | ข้อ 45 means flanking roads; 60 m is mandatory; no BMA44 equivalent | MR55 "ขนาบ" (2 copies); BUILT (Bali Hai) [V2, V6] |
| 14 | Road setbacks: 3 m from centreline if W < 6; else 6 m from centreline / W/10 / 2 m (§4) | CONFIRMED | — | MR55 ข้อ 41 "ห่างจากกึ่งกลางถนนสาธารณะอย่างน้อย 6 เมตร" (2 copies) [V2, S] |
| 15 | แนวอาคาร = wall, column or stair (§4) | CORRECTED | Excludes open external fire stairs | MR68 ข้อ 1 "บันไดหนีไฟภายนอกอาคารที่มีลักษณะโปร่ง" [V2] |
| 16 | BMA44 ข้อ 50 exemption, ข้อ 54, 52(1) (§4–6) | UNCONFIRMED¹ | Exemption irrelevant to condos; for HR the 30% is primary text (MR33 ข้อ 6) | "ยกเว้นอาคารอยู่อาศัยสูงไม่เกิน 3 ชั้น"; "ด้านชิดที่ดินเอกชน" [V2, V3, S] |
| 17 | HR/XL 6.00 m at all levels; 6 m uncovered fire ring (§4–5) | CONFIRMED | — | MR50RG ข้อ 7 "เหนือพื้นดินหรือต่ำกว่าระดับพื้นดิน"; ข้อ 6 "ปราศจากสิ่งปกคลุมโดยรอบอาคาร" [V1, S] |
| 18 | Measure from the widening line (R5) | CORRECTED | Plan ข้อ 36/45 (ก/ข roads only); gates use the current ROW | PLAN ข้อ 36 "ให้ถือแนวเขตทางของถนนโครงการ"; BMC [V2, C] |
| 19 | MR55 ข้อ 50 2/3 m; blank wall 0.5 m (§5) | CONFIRMED | Whole-building height; blank-wall option closed to Bangkok condos; 1.80 m parapet | "แนวเขตที่ดิน"; "ผนังทึบสูงจากดาดฟ้าไม่น้อยกว่า 1.80 เมตร" [V3, S] |
| 20 | BMA44 ข้อ 55 1/2 m all round (§5) | CONFIRMED | Uncovered; height from road level | Verbatim in CHULA [V3, V6] |
| 21 | MR69 bays (§5) | CORRECTED | Truck bay uncovered; ambulance bay 2.85 m clear; 60 m measured as walked | MR69 "ระยะดิ่งไม่น้อยกว่า ๒.๘๕ เมตร…ตามแนวทางเดิน" [V1, V3] |
| 22 | ที่ว่าง; 30% of largest floor; coverage ≤ 70% (§6) | CONFIRMED | Coverage = every covering above 1.20 m | MR50RG ข้อ 4 "ไม่เกิน ๑.๒๐ เมตร"; MR55 ข้อ 33 [V1, V3, S] |
| 23 | Stacks with OSR via s.12 (§6) | CORRECTED | Stacks by the plan's own clause; plus ≥ 50% permeable | PLAN "ร้อยละห้าสิบของพื้นที่ว่าง" [V3, C, S] |
| 24 | Waterways 3/6/12 m; exemptions (§7) | CONFIRMED / CORRECTED | Add เขื่อน, อู่เรือ, คานเรือ; ล.3 strip on top | MR55 ข้อ 42; PLAN ข้อ 40(2) [V3, C] |
| 25 | Overlays (§8) | mixed | Monument CONFIRMED (far from candidates); Wat Arun is a 2539 BMA ordinance (CORRECTED); Rattanakosin and Victory Monument UNCONFIRMED; airport surfaces CORRECTED, no cap at candidate cores | MON ข้อ 2 "เกิน ๑๗ เมตร"; OCS 546/2546; ANA s.59 [V5] |
| 26 | EIA items 31 and 27.1 (§8) | CONFIRMED | Base is MoNRE 20 Dec 2566; 27.1 = abutting the Chao Phraya; 2025 amendment UNCONFIRMED | EIA66 "ตั้งแต่ ๘๐ ห้องขึ้นไป หรือ…๔,๐๐๐" [V4] |
| 27 | Parking per unit ≥ 60 m²; unit ≥ 20 m² (§8) | CONFIRMED | Use BMA44 rates citywide | BMA44¹ ข้อ 84(3) "1 คันต่อ 1 ห้องชุด"; MR55 ข้อ 19 (2 copies) [V4] |
| 28 | พื้นที่อาคาร; FAR ≤ 10 (§9) | CONFIRMED | BMA44 5(62) lacks the roof-deck exclusion | MR33 ข้อ 1 "ไม่รวมพื้นดาดฟ้า"; MR50RG ข้อ 5 "ไม่เกิน ๑๐ ต่อ ๑" [V1, V4] |
| 29 | Plan bonus above 10 prevails via s.12 (§9) | CORRECTED | Cap = min(10, plan incl. bonus); only พ.5 can exceed 10 (WARN) | OCS 695/2536 "มิได้ขัดหรือแย้งกัน"; NOBLE 11.97 [V1, V6, C] |
| 30 | Storey ≥ 2.60 m; typical ≈ 2.9 m (§9) | CONFIRMED / REFUTED | 8 × 2.9 = 23.2 m, which makes it HR | MR55 ข้อ 22 "วัดจากพื้นถึงพื้น" (2 copies) [V4, V6] |
| 31 | "Stricter applies" (BCA s.9–10) | CORRECTED | The MR binds; a conflicting ordinance needs Building Control Committee and ministerial approval | RG 109/39ก s.10(2) "ได้รับอนุมัติจากรัฐมนตรี" [V3] |
| 32 | Engine R2, R5–R7, R10–R15 | CORRECTED | See §2 | — |

## 2. Engine rule set

Each rule's sources are in brackets.

**E0 Precedence.**
- All instruments apply at once. Insets and required areas take the maximum; caps take the minimum. Show which rule binds.
- An MR overrides a laxer BMA44 clause.
- The plan stacks through its own clauses. BCA s.12 is used only for a real conflict.
- Label clauses marked ¹.
- Numerics: tolerance 1e-6 m; floor(x + 1e-9).
[BCA s.9–10, 12; OCS 695/2536]

**E1 Inputs.**
- S: the site under the permit.
- Edge types: public road; open private road (treat as public); restricted private road (treat as a neighbour, never a frontage); neighbour; waterway; other public land.
- Each road:
  - ROW polygon, with near line N, far line F and centreline C;
  - W_now: surveyed legal minimum along the frontage and route, excluding encroachments (if a canal lies inside the ROW, run both widths);
  - W_planned with its lines (ก/ข roads only);
  - ล.2 flag, continuity flag, road level.
- Each waterway: boundary, width w, ล.3 flag.
- Ground levels: natural and finished.
- A building is one connected mass (tower + podium + shared basement).
[MR55 ข้อ 1; BMA44 5(4); BMC]

**E2 Measures.**
- H_deck = deck − min(natural, finished ground). Gable or hip roof: measure to the top wall. Other roofs: to the highest point.
- H_top = highest part (parapet, overrun, ridge) − min(road level, ground). Used for the 2:1 plane and the 9 m / 15 m thresholds.
- A(b) = พื้นที่อาคาร over all storeys:
  - includes balconies, basements and parking;
  - excludes the roof deck, roof stairs, ข้อ 32/1 skybridges and voids;
  - shafts are counted (toggle).
[BCA s.4; MR33 ข้อ 1; MR55 ข้อ 44; BMA44 5(7); MR66]

**E3 Category.**
- HR: H_deck ≥ 23.00.
- XL: A ≥ 10,000, or any single floor ≥ 10,000.
- L: A > 2,000, or H_deck ≥ 15.00 with A > 1,000.
- Any HR or XL building puts the site under MR33.
[BCA s.4; MR33 ข้อ 1; MR55 ข้อ 1]

**E4 HR/XL gate.** W_req = 10.00 if A(b) ≤ 30,000, else 18.00. PASS only if one public road has all of:
1. frontage ≥ 12.00;
2. W_now ≥ W_req along the frontage and up to the junction;
3. a junction road ≥ W_req;
4. a 12.00-wide strip from that frontage to the fire ring, inside S, on own land, unbuilt and uncovered. On a bent route, use a flat-capped 6.00 buffer of the path. Do not use a disk-opening test.

FAIL means every building must have H_deck < 23.00 and A < 10,000. WARN if total HR/XL area exceeds 30,000 on a ROW < 18.
[MR50RG ข้อ 5; OCS 101/2543, 605/2541; ADMCJ]

**E5 HR/XL inset.** Every part, at every level (basements and balconies included), stays ≥ 6.00 Euclidean from road and neighbour edges. Foundations are exempt. Apply 6.00 to waterways too; this is an interpretation. [MR50RG ข้อ 7]

**E6 Fire access.**
- Fire ring: a closed band ≥ 6.00 wide around the whole above-grade outline, podium included.
  - It lies inside S, behind planned lines, and outside the ล.2/ล.3 strips (toggle).
  - Nothing may be above it except ข้อ 32/1 skybridges (3–6 m wide, ≥ 5.50 clear, ≥ 30 m apart, no columns on the ring).
  - No parking stalls or structures on it.
- Truck bay: ≥ 3.00 × 10.00, uncovered, beside the ring at the inlet.
- Ambulance bay: ≥ 2.40 × 7.00, clear height ≥ 2.85, within a 60.00 m walk.
- Roof: a clear 10.00 × 10.00 area.
- Checklist: 2 fire stairs ≤ 60 m apart; fire lift ≥ 630 kg; lobby ≥ 6.00 m².
[MR50RG ข้อ 6; MR33 ข้อ 22, 29; MR69; MR66]

**E7 Road edges.** Zones are Euclidean and apply to every public road, adjacent or nearby. No part of the building may enter a zone at any level (default).

| W | Zone |
|---|---|
| < 10 | dist(p, C) < 6.00 |
| 10–20 | dist(p, ROW) < W/10 |
| > 20 | dist(p, ROW) < 2.00 |
| < 6 | also dist(p, C) < 3.00 for any building |

- Inset = max of:
  - the zone;
  - the ข้อ 55 band;
  - the ล.2 planted strip of 2.00 (driveways may cross it);
  - for HR/XL, 6.00, or 8.00 where the ring runs behind a ล.2 strip.
- ก/ข roads: use the planned geometry; the planned strip is no-build.
- Type-6 segment with an L building: 15.00 (WARN).
- Toggle: apply ข้อ 50 on road edges.
[MR55 ข้อ 41; BMA44 ข้อ 50, 55; PLAN ข้อ 36, 40(1), 45; V5]

**E8 2:1.** z − z0 ≤ 2·D(p).
- Default: D = min over public roads of dist(p, F), using the real F polyline (planned F for ก/ข roads).
- Ghost modes:
  - ข้อ 46 corner, with the narrow-road façade ≤ 60 m as a hard check;
  - ข้อ 45 flanking roads ≤ 60 m apart, with the wide-road façade ≤ 60 m;
  - BMA44 49 ¶2¹;
  - access road (S.40/2565).
- MR68 exclusion: off.
- Show which road binds.
[MR55 ข้อ 44–46; BMA44 ข้อ 49; BUILT]

**E9 Side and rear edges, non-HR** (neighbours, and public land that is not road).
- Openings or balcony: 2.00 if H_top ≤ 9 and ≤ 2 storeys; otherwise 3.00, for the whole façade.
- Blank wall: 1.00 if H_top ≤ 15, else 2.00, measured from the outermost projection. The band stays uncovered, plus a solid parapet ≥ 1.80.
- Default: openings everywhere.
[MR55 ข้อ 50; BMA44 ข้อ 54¹, 55]

**E10 Several buildings.**
- Openings facing openings: 4 / 5 / 6 m.
- Blank facing openings: 2 / 3 / 2.5 / 3.5 m.
- Blank facing blank: 1 m.
- Always also ≥ the sum of both ข้อ 55 bands, unless one building is HR/XL.
[MR55 ข้อ 48; BMA44 ข้อ 55 ¶3]

**E11 Waterways.** Inset = max of:
- 3.00 if w < 10; 6.00 if w ≥ 10; 12.00 for a lake, บึง or sea;
- the ล.3 planted strip, 3.00 or 6.00, with no parking, drive, ring or overhang;
- 6.00 for HR/XL;
- the E9 value.
[MR55 ข้อ 42; PLAN ข้อ 40(2)]

**E12 Splay.** At a corner with a public road 3–8 m wide and an angle < 135°, exclude a triangle with 4.00 m legs. [BMA44 ข้อ 51¹]

**E13 Open space.**
- OS_prov = A_site minus the projection of all coverings above 1.20 m. The ring, bays, open parking, pools and qualifying skybridges count as open.
- OS_req = max of:
  - 0.30·A_site (0.10 if non-residential HR/XL);
  - 0.30·largest floor; **correction 13 Dec 2026 (plan 08 R3 D2):** 0.30 only for residential buildings, 0.10 for others (MR55 ข้อ 33(1)–(2) "10 ใน 100 ส่วน ของพื้นที่ชั้นใดชั้นหนึ่งที่มากที่สุด"); and BMA44 ข้อ 52(2)¹ sets 0.10·A_site for every non-residential building, not only HR/XL;
  - OSR·ΣA.
- Permeable planted area ≥ 0.5·OS_req. The ring, paving and planting over slabs do not count (toggles).
[MR33 ข้อ 6; BMA44 52(1)¹; MR55 ข้อ 33; PLAN]

**E14 FAR.**
- ΣA/A_site ≤ planFAR·(1 + min(bonus, 0.20)).
- Under MR33, also ≤ 10.00 (hard). In zone พ.5: WARN, with a toggle.
- Demo-zone maxima: ย.7 6.0, พ.3 8.4, ย.10 9.6.
[PLAN ข้อ 57; MR50RG ข้อ 5]

**E15 Access.** Applies to buildings > 2 storeys or > 8 m, HR included. Residential buildings ≤ 3 storeys are exempt.
- PASS if a façade on a public way, ≤ 20 m from it, is longer than perimeter/8.
- Otherwise, need an uncovered front space 12 m deep (6 m if ≤ 3 storeys) and ≥ perimeter/6 long, plus an internal road ≥ 6 m wide with ≥ 5 m headroom.
- Otherwise FAIL.
[BMA44 52(6), 53¹]

**E16 Parking.**
- L buildings: req = max(⌈A_np/120⌉, n60 + ⌈hall/10⌉ + other uses). Other buildings: the per-use sum. Also show the literal count.
- If req ≥ 15, the entrance must be on a public way with W_now ≥ 6.00 that leads to a wider way; otherwise FAIL.
- Stalls 2.40 × 5.00; aisle ≥ 6.00; clear height ≥ 2.10.
[BMA44 ข้อ 83–85, 90¹; MR41; NOBLE]

**E17 Checks.**
- EIA if ≥ 80 units, or ≥ 4,000 m² including parking.
- Item 27.1 if HR or ≥ 10,000 m² and the site abuts the Chao Phraya.
- Minimums: unit 20 m²; bedroom 8 m² with sides ≥ 2.50; corridor 1.50.
- Floor-to-floor ≥ 2.60 residential, 3.00 office, 3.50 shop.
- Storeys: n = 1 + ⌊(H_deck − h1)/h_typ + 1e-9⌋.
- Presets: low-rise 3.30 + 7 × 2.80 = 22.90; HR 4.50 + 3.00 per storey. **Correction 13 Dec 2026 (plan 08 R3 D1, decision D10):** 2.80 m is below the office minimum; typical storeys now use the minimum per use (office 3.00, residential 2.60), so office low-rise is 3.30 + 6 × 3.00 = 21.30 (7 storeys) and condo 3.30 + 7 × 2.60 = 21.50 (8 storeys).
[EIA66; MR55 ข้อ 19–22]

**E18 Overlays and composition.**
- Airport: ICAO/RCAAT-14 surfaces built from the eAIP thresholds; the lowest governs; flag that a CAAT permit is needed.
- Monument: 17/27 m.
- Historic districts: blocked.
- Envelope per level = S minus all zones, cut by E8 and the overlays.
- Then run E13–E17. Build the HR variant only if E4 passes.
[ANA s.58–59; MON; V5]

**How verifier conflicts were settled**
1. Junction width: 18 m from the RG scan (C, S), not V6's "disputed".
2. ข้อ 4: CONFIRMED (MR50RG), against V6.
3. FAR cap: E14 (C).
4. Which road governs the 2:1 plane: strict by default (FLAGGED).
5. Storey preset: V4's.
6. 52(6)/53: marked ¹.
7. Parking basis: practice reading.
8. ข้อ 48: two copies (V3).
9. V1's disk opening fails every tower with 6 m bands; replaced by the E4 strip (S).
10. V2's 1.20 inset on a 12 m road becomes 2.00 for buildings > 15 m (ข้อ 55) (S).
11. Ring beside a ล.2 strip: 8 m (C), not V6's max(2, s, 6).

## 3. Worked examples (test fixtures)

All cases: ground = road = 0. y is measured from the near ROW line. No widening.

**A. 8 m soi, low-rise, ย.7**
- Inputs: plot 40 × 50 = 2,000 m² with the soi to the south (W_now 8.0, continuous). Section 3.30 + 7 × 2.80: deck 22.90, parapet 24.10, top 26.90. 110 units, all < 60 m².
- Category: L, not HR (margin 0.10). The gate fails (8 < 10), so A < 10,000. This binds before plan FAR 5.
- Insets:
  - road: max(6 − 4, 2.00) = 2.00 (3.00 strict);
  - neighbours: 3.00 with openings, 2.00 if blank;
  - footprint 34 × 45 = 1,530 m² (1,496 strict).
- 2:1, z ≤ 2(y + 8): 20.0 at y = 2.00; 22.0 at y = 3.00. The deck needs y ≥ 3.45, the parapet 4.05, the top 5.45.
- Open space: OS_req = max(600, ≤ 449, < 600) = 600. Coverage ≤ 1,400; permeable ≥ 300.
- Parking: A_np 6,600 gives 55 spaces (74 on the literal reading). ข้อ 90 passes.
- EIA: required.
- ข้อ 53: a 34 × 30 footprint has P/8 = 16 < 34, so PASS.

**B. 12 m road, HR, ย.10**
- Inputs: plot 40 × 60 = 2,400 m² with the road to the south (W_now 12.0). Tower 24 × 28 at x 8–32, y 20–48. Section 4.50 + 18 × 3.00: deck 58.50, top 62.50.
- Gate: PASS (needs 10). At A = 30,001 it needs 18, so FAIL. Corridor: y 0–14 to the ring.
- Insets: 6.00 on every side. Maximum outline 28 × 48 = 1,344 m² (1,288 if the road is ล.2).
- 2:1, z ≤ 2(y + 12): 36.0 at y = 6; 64.0 at y = 20 ≥ 62.50, so PASS. The top needs y ≥ 19.25.
- Ring 768 m²; uncovered remainder 960 m².
- FAR 8 gives 19,200 m² (23,040 with bonus).
- Open space:
  - FAR 8: OS_req 768, permeable ≥ 384;
  - FAR 9.6: 921.6 / 460.8;
  - at the maximum outline the 1,056 m² band is all ring, so the permeable test FAILS.
- Parking: A_np 15,360 gives 128 spaces.
- ข้อ 53: PASS, exactly at 20.0.

**C. Corner: 20 m road (south) and 8 m soi (west)**
- Inputs: plot 30 × 40 = 1,200 m²; x is measured from the soi.
- Low-rise:
  - roads 2.00 (3.00 strict); neighbours 3.00;
  - footprint 875 m² (816 strict); coverage ≤ 840;
  - splay excludes x + y < 4. The point (2, 2) lies on the line, so it is allowed.

| 2:1 height (m) at (x, y) | (2,2) | (3,3) | (10,2) | (2,30) | (20,20) | (6,6) |
|---|---|---|---|---|---|---|
| strict: min(y+20, x+8) | 20 | 22 | 36 | 20 | 56 | 28 |
| ข้อ 46: y+20 | 44 | 46 | 44 | 100 | 80 | 52 |

- Strict: the low-rise top (26.90) needs x ≥ 5.45.
- HR: only the 20 m road qualifies; outline 504 m².
  - Strict: a 62.50 top needs x ≥ 23.25, leaving 0.75 m. Infeasible.
  - ข้อ 46 mode: needs y ≥ 11.25, giving 409.5 m².

**D. Edge cases**
- H_deck 22.99 is not HR; 23.00 is.
- 9,999 is not XL; 10,000 is.
- 2,001 m² is L, and so is 15.00 m with 1,001 m².
- 26.9/2 − 8 = 5.4499…, so a tolerance is needed.
- 5 m soi: inset 3.50; hard zone 0.50; 17.0 at the inset. Fifteen or more spaces FAILS ข้อ 90.

## 4. Assumptions the tool must show

- **User confirms:**
  - W_now and continuity;
  - that the frontage is owned and unbuilt;
  - ล.2/ล.3 (default: yes on arterials, no on sois);
  - widening (default: none);
  - ground levels;
  - whether each road is public or private;
  - type-6 status.
- **Conservative defaults:**
  - strict 2:1;
  - openings on every façade;
  - no balconies in zones;
  - fire ring closed and outside the green strips;
  - corridor uncovered;
  - HR keeps 6 m from waterways;
  - planting on slabs is not permeable;
  - shafts counted;
  - 4 m splay;
  - FAR ≤ 10 for HR/XL;
  - EIA area includes parking.
- **Labels:** mark ¹ values. Banner: "Law as of ASA index 18 Jun 2026".

## 5. What the first pass got wrong or missed

Evidence for each item is in the §1 row cited. The checker that caught it follows the row.

**Wrong:**
- 30% open space for every HR/XL building (row 2; V1).
- Scope of 52(6)/53 (row 9; V1, V4).
- MR68 exclusion and the reading of BMA44 ข้อ 49 (rows 11–12; V2).
- Setbacks drawn as edge offsets (V2).
- Source of the widening rule (row 18; V2, C).
- 0.5 m blank walls (row 19; V3).
- Precedence and s.12 (rows 29, 31; V1, V3).
- Circular parking base (row 4; V6).
- Storey rule and 2.9 m storeys (row 30; V4).
- Secondary EIA table (row 26; V4).
- Overlay statuses (row 25; V5).
- Ashton Asoke facts (row 7; V1).
- MR7 "upd64" means MR No. 64 (2555), not B.E. 2564 (V4).

**Missed:**
- XL trigger (row 3; V1, V6).
- MR69 and ข้อ 29 details (row 21; V1, V3).
- Permeable rule and ล.2/ล.3 strips (rows 23–24; V3, C).
- ข้อ 90 (V4, V6, ACTIVE), ข้อ 48 (V3), ข้อ 51 (V2).
- Airport surfaces and type-6 bands (V5).

## 6. Remaining uncertainties

| # | Uncertainty | Handling |
|---|---|---|
| 1 | Which road governs 2:1 on corner or through plots | Strict default; other modes available; show the binding road |
| 2 | Law changes Jun–Dec 2026 (MR33 draft, green-area ordinance, EIA 2025) | Banner; drafts not modelled |
| 3 | Whether ข้อ 50 ("แนวเขตที่ดิน") applies on road edges | Neighbour edges by default; strict toggle adds up to 1 m |
| 4 | ¹ clauses | Label them; retry the Gazette, RG 118 ตอนพิเศษ 75ง |
| 5 | Ring: closed loop, overlaps, cover | Conservative toggles plus checklist lines |
| 6 | Permeable basis; pavers and slabs | 0.5·OS_req; show the shortfall |
| 7 | Per-building vs per-site thresholds (30,000, XL, ย.7) | Compute both and WARN; check against file 04 |
| 8 | Floor-area basis for parking and EIA (±30%) | Show both |
| 9 | Canals inside the ROW; planned width at the gates | Run both; keep the stricter |
| 10 | FAR > 10 in zone พ.5 | WARN with toggle; outside the demo zones |
| 11 | Type-6 bands and airport limits rest on secondary sources | Choose a demo plot away from them |
| 12 | Filled ground; unusual roofs | Measure from lower ground to the highest point; show the margin to 23.00 |
