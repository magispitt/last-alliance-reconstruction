# Middle-earth Lost Battles — special assets overlay v0.1
Date 2026-12-06. Status: complete initial tabletop rules proposal for purchased special assets, NOT empirically calibrated or integrated into campaign engine. This document is a house-rule adaptation, not a transcription of Sabin or Games Workshop. Source inventories pinned to 283eedcc618064e5d231fc1a8ada1dff8072d162, printed catalogue/targets at 9447c9b20d4c3a619182ab120e3ac691a2b3f163, exact FV audit at 891a20745d8997e538da86e1255fa714dceb6f7a. Original LB appendix page references are in the previous protocol; current LB mechanics cross-checked against https://prufrockian-gleanings.blogspot.com/2011/02/rules-overview-lost-battles.html and https://balagan.info/philip-sabins-analysis-of-ancient-warfare-in-lost-battles, secondary summaries; no direct new verification of printed LB/WotR card effects. All effect translations and commander ratings below are new provisional decisions.
## 1. Scale and conservation
Exact strength remains P/D. Select actual available formations and physical assets before choosing one D for both armies. Ordinary formations use approved 2/3/4 values; native chariots 3, Indian elephants 4. Artillery uses 3 FV and custom troop types use values below. Aim around 20 counters on larger side, optimizing over legal group types and both sides. Whole counters consume their actual underlying group points; rounding discrepancy = actual FV - exact FV; report both. Never attach points already allocated to a standalone counter. Every source formation/company/model/engine/hero/card belongs to exactly one counter, attached support pool, or undeployed reserve. Do not round strategic inventories or discard unrepresented models. Unspent purchasing capacity is not a troop. No compulsory minimum full counter for rare assets. A counter may represent several formations; split actual company membership as needed, never duplicate physical people, animals or equipment. Chariot model count is original vehicle model count, not invented crew; Mûmak company records 14 represented models (animal plus crew in original convention), each company one beast. Engines have no asserted crew manpower in source.
## 2. Attachment support economy
An undersized group which cannot form a legal standalone counter may attach to an eligible co-located counter rather than disappear. Named heroes, Battlehost premium and Fortune/Fate points always enter separate pools; artillery may form own counter or attach, not both. Support pools carry actual assigned point IDs. At battle start for each pool (group by eligible effect/target/counter; no discretionary artificial splitting after rolls), calculate credits = 4P/D. Grant floor(credits) support tokens plus one with probability fractional part, using exact integer comparison: roll uniformly 1..D; extra token if roll <= remainder of 4P divided by D (if D non-integer use equivalent rational scale). This is unbiased rounding of support *credits*, not a demonstration of FV-equivalent combat effect. Pool tokens are battle-local, not cumulative; record unused credit and no extra roll each turn. Token is not FV, a unit, a morale contributor or a free command point. Spend one for one listed effect, only if its exact source asset and eligible target are present. Each token at most once, each eligible effect at most one per roll/action, at most one overlay modifier of each sign on any roll; positive and negative cancel. Native modifiers remain. Never spend a token to create a unit, an extra attack, or a new morale test. Declare before rolling except explicit reactions. A source spent on a reroll cannot reroll the same die again. Reroll a single die of a multi-die roll unless the native test expressly uses one die. All ordinary command costs, limits and timing still apply. A one-use physical card cannot be used twice; repeatable equipment can spend multiple tokens on separate actions. Tokens not attributable to live legal source are unavailable. Pool duplicate card copies by effect and actual mapped target, retain copy identities; each one-use activation marks an eligible unspent copy. Repeated persistent effects cannot stack on one target/event. At this scale a 75-point hero has only 0.03 expected special tokens when D=10000; intentional default to preserve paid weight, not a claim of lore power. If using full native general effects as an optional separate calibration experiment, report added effective FV and command effects, not equal-ratio default.
## 3. Combat traits and unit profiles
Use native LB fresh/spent/shattered, lead rotation, movement, commands, combat limits and morale. Native hit table for HI/LI/HC/LC/CH/EL as analogue. No new automatic kill, second attack or extra morale roll. Custom traits:
- Heavy assault monster: HI combat table, veteran 4 FV, ordinary HI activation/movement. Terror trait when listed. Against monsters use their underlying combat analogues. Does not gain phalangite/hoplite/legionary benefits.
- Terror: first attack in a battle by each fresh terror counter against a non-veteran, non-terror, non-elephant lead gets +1; mark used even on miss. Never stack with an overlay attack bonus. No independent panic check. A spent counter cannot use it. Native elephant rules remain, not double terror.
- Flying: use its analogue table. Fresh flying unit may use native extended movement command cost to traverse up to two orthogonally adjacent zones; may pass over one otherwise blocked or enemy-occupied intermediate zone; destination must be legally occupiable friendly/empty zone, may not overfly map boundary, no landing on enemy. No extra move/attack beyond native activation; retain native moved/facing attack penalties. Ignore intermediate terrain only, normal destination and combat restrictions. Spent flying unit moves as analogue on ground. Ground attacks against it resolve normally (represents landing, harassment and vulnerability), no invulnerability.
- Mobile: use HC/LC analogue as listed; no extra movement.
- Swarm: LI analogue, levy 2, no special immunity.
- Leaders/drummers/queen/champion: attach to their eligible units (Dwarf HI, Troll, Spider respectively); spend support token for +1 on unit attack or own morale, or one cheaper extended move (min 1 CP) for drummer. No independent general FV. If no eligible host, remain reserve; may attach to a generic eligible friendly HI for champion.
- When a group is attached rather than independent, spend one token for one characteristic effect: heavy assault +1 on existing host attack; terror +1 against non-veteran/non-terror/non-elephant lead; flight +1 on host attack against enemy flank or rear (does not transport host); mobile/light swarm +1 on attack against light troops. No movement or native elephant ability transferred to a non-elephant host. For attached elephants/chariots, +1 on host attack vs cavalry; no rampage rule for host. Source must be physically in same zone. Attachment not an extra lead or unit; its actual casualty record is distinct.
### Profile mapping
|ID|Role / analogue|FV if standalone|Traits|
|---|---|---:|---|
|mum|Indian EL|4|Native elephant rules only|
|chariot, chariotking|CH|3|Native chariot rules; king leader ability within points, not additional FV; once per battle as normal CH attack modifier only if support separately carved out of its purchase|
|pack|LC|3|Mobile|
|spider|LC|3|Mobile|
|brood|LI|2|Swarm|
|bats|LI|2|Flying, swarm|
|cave, troll, giant|HI|4|Heavy assault, terror|
|drake|HC|4|Mobile assault, terror|
|balrog|HI|4|Heavy assault, terror, magic|
|dragon, dragonmagic|HI|4|Flying, terror; magic only upgraded dragon|
|king, queen, tchief, tdrum|attachment|—|Leader/support|
|Great Eagles|HI|4|Flying; no terror bonus|
|Fangorn Ents, Entwives|HI|4|Heavy assault, terror|
|Druedain|LI|3|Ambush: +1 on first attack from woods if fresh; no free hidden setup unless scenario allows|
|Forodwaith|LI|3|Missile light infantry|
|Twilight Ringwraiths|hero attachment|—|Nine physical identities; terror/magic, no nine free generals|
|Sauron|hero attachment|—|Terror/magic; no free monster counter or duplicate hero FV|
Easterling Kataphrakts use native CA subtype candidate (average 3) rather than generic HC, pending direct print verification. Existing half-trolls remain veteran HI ordinary troops, not counted again as monsters.
## 4. Artillery and engineering
Avenger Bolt Thrower, Dwarf Ballista, Siege Bow: direct artillery, 3 FV (if full counter). Battlecry Trebuchet and War Catapult: indirect artillery, 3 FV. Use HI as defence analogue. One zone move only by normal command, cannot move and shoot in same turn, cannot assault, no all-out attack, no bonus for flank, may defend as lead and rout/shatter normally. Fire costs 2 command points; counts as one attack toward standard attack cap (both origin and target, no extra target capacity). One shot/turn, within one orthogonal zone for direct fire, up to two for indirect; direct cannot fire through terrain blocking line of fire or occupied intervening zone; indirect can pass over one intervening zone, not fire into own troops; no diagonal range. Roll 2D6 needing 9+, fresh or spent (-1 if spent); normal hit on enemy lead, use native spent/shatter resolution and morale consequences, no special casualty multiplier. Do not apply melee-type matchup modifiers; use terrain/overlay modifiers if appropriate. No firing when enemy shares artillery zone or artillery moved. A smaller attached battery uses token +1 on existing legal friendly attack within corresponding range (not extra shot), same mobility restriction. Rams are siege-only engineering attachment, no field attack or normal counter: one token +1 to existing attack against designated gate/fortified objective; unused in open battle, reserve with campaign availability. No invented siege destruction rules; existing siege scenario objective controls apply.
## 5. Magic and commander adaptation
A fresh caster-equipped counter (actual surviving WotR Shaman/Stormcaller, verified caster profile) may replace one normal attack activation by casting, cost 2 CP, once per counter per turn. D6 4+ success, adjacent enemy or own zone friendly target, effects: Dismay/Darkness = -1 to target's next existing attack before end of next enemy turn; Command = +1 to friendly next existing unit morale check before end of next friendly turn; Wilderness = reduce cost of friendly legal extended move by one CP (min 1) before end of next friendly turn. These are common LB analogues not literal spell lists; select school only if corresponding original spell school documented, otherwise default Dismay for Evil / Command for Good provisional. No direct hits, no extra movement, no summoning. One pending spell effect per target, cannot refresh/stack same effect. Counterspell can cancel successful spell using token. Standalone magic-capable monster may cast instead of attack, same constraints. Embedded caster point costs remain in counter and do not generate separate support tokens. Named casters or attached magic monsters spend one support token to attempt cast and pay 2 CP; caster support cannot bypass normal attack activation/cap. No separate strength contribution for spells.
Commanders are individual markers attached to a real counter or its zone; travel with it, no independent fighting unit, no separate army morale unit. At most two active grand-tactical generals per side (others hero attachments). Provisional commander ratings use LB labels uninspired/average/inspired/brilliant (published native nominal 3/6/12/18), but in exact-ratio default do NOT add those full values to command allowance, morale or total FV. Ratings determine support choices: any commander with token may give +1 to existing unit attack or morale in own zone; average or better may instead reroll own command die before activation; inspired/brilliant may spend token to discount one normal command cost by 1 (min 1), or reroll one own unit morale die in same zone. A ward hero may instead +1 morale or cancel opposing terror bonus; assault hero +1 attack; missile hero +1 existing missile attack; terror/magic use traits above. No additional automatic native general exemptions or morale bonus in default; optional native full-general experiment separately audited. No command rating inferred from WotR cost. Ratings below are provisional military judgments, not canon. If host routs/shatters hero follows it; apply existing campaign hero casualty procedure if available, otherwise provisional independent D6: on shatter 1 lost, 2 wounded/unavailable, 3–6 escaped; on rout 1 captured if opponent controls zone, otherwise dispersed, 2–6 escaped. Spent host does not automatically kill hero; use normal campaign wounded/recovery rules if applicable. No destiny resurrection beyond existing campaign provisions. Athelas/Mithril may modify loss check before final confirmation. Ringwraiths track nine separately and use agreed supernatural campaign eligibility/recovery rather than permanent ordinary death; unresolved lore return time left to campaign rules, no automatic same-battle return.
### Named characters
- gg: Gil-galad — inspired; command.
- cird: Círdan — average; ward.
- elr: Elrond — inspired; ward.
- glor: Glorfindel — average; assault.
- cel: Celeborn — average; command.
- celebrimbor: Celebrimbor — average; ward.
- galad: Galadriel — average; ward.
- amroth: Amroth — average; missile.
- durin3: Durin III — average; command.
- sauron: Sauron — inspired; terror/magic.
- thran: Thranduil — average; command.
- oropher: Oropher — average; command.
- ciryatur: Ciryatur — inspired; command.
- elend: Elendil — inspired; command.
- isil: Isildur — average; assault.
- anarion: Anárion — average; command.
- elendur: Elendur — average; command.
- aratan: Aratan — average; assault.
- ciryon: Ciryon — average; assault.
- herumor: Herumor — average; command.
- fuinur: Fuinur — average; terror/magic.
- durin4: Durin IV (conditional) — average; command.
- amdir: Amdír — average; command.
- twilight: Nine Ringwraiths — not a general; terror/magic.
## 6. Battlehosts
Maintain original mandatory member/hero identities and eligibility at battle deployment. Premium allocated separately, one token mechanism; all members retain existing ordinary profiles, no free extra counter. Effects below apply only to actual members if host remains eligible, not whole coalition. If host unavailable premium stays strategic but cannot be spent in battle.
- thranduil: Woodland command: eligible member ignores one overlay broken-terrain movement surcharge (not an impassable terrain restriction), or gains +1 on a normal attack from woods.
- lorien: Eligible member gains +1 on own morale check or its Stormcaller casting check.
- gorgoroth: Eligible horde member gains +1 on an all-out attack; retains normal cost and exhaustion.
- black: Eligible Morannon/Troll member gains +1 on an attack if another eligible member is fresh in same zone.
- mahud: Eligible Mûmak rerolls a morale/control check, or eligible Mahûd member gains +1 on attack. Free Wartribe Beastmaster is included in host premium, not an additional purchased card.
- mumak: Eligible herd Mûmak gains +1 attacking cavalry, or rerolls own morale/control check.
- karna: Eligible Watcher/Haradrim member gains +1 on attack if another eligible member is fresh in same zone.
## 7. Fortunes and Fates
Use original target restrictions, side, host unlock, physical asset custody and era-specific names from catalogue, not new lore items. All listed effects are house-rule LB analogues of target/role; actual WotR card text not reproduced. One token per effect. Set terrain/target/eligible carrier before play. If target absent, no effect; cannot reassign a physical artefact merely to spend a token. For repeated cards allocate copy IDs to eligible underlying formations, then aggregate into mapped counter pools; one overlay modifier per sign, one reroll per die. Campaign refresh/consumption remains unresolved in original inventory; for playtest assume purchased one-use cards refresh at next battle if still eligible, record consumption separately so persistent-campaign variant can be evaluated. No permanent strategic deletion on spending unless existing physical/campaign rule demands it. Six LA Palantiri paid, two initially assigned, four pending eligible bearers; one Stone per bearer, seven physical Stones, inactive Elostirion, zero EVS, no simultaneous stacking; no Tainted purchases in opening.
|ID|Original title and price|Purchased copies across both inventories incl relief|LB effect per token|
|---|---|---:|---|
|athelas|Athelas (150)|11|After an eligible Epic Hero would be lost, make the native loss check again (or cancel the overlay loss on 4+ if no native check); keep the new result. Not resurrection of a confirmed dead campaign character.|
|defiance|Indomitable Defiance (150)|168|After a friendly combat hit, before applying it, impose -1 on that attack roll; if still a hit apply normally. Cannot undo an already resolved shatter.|
|seat|Seat of Ancient Power (100)|20|Designate one real terrain zone at setup. Friendly caster there may reroll a failed casting check.|
|orcbane|Orcbane Weapons (100)|594|Eligible attached unit attacks Orc/Goblin lead: +1.|
|steeds|Steeds of Pure Blood (100)|20|Eligible cavalry's legal extended move costs one fewer command point (minimum one).|
|trollbane|Trollbane Weapons (100)|34|Eligible attached unit attacks Troll or Half-troll lead: +1.|
|smiles|Fate Smiles Upon You (75)|159|Reroll one own die in an eligible roll (one die of 2D6); keep new result.|
|longbows|Galadhrim Longbows (75)|385|Eligible bow unit attacks light troops or flying target: +1; no extra range.|
|hour|Hero of the Hour (75)|641|Eligible non-Epic command hero's counter may add +1 to own attack.|
|mithril|Mithril Coat (75)|348|Reroll eligible hero's loss check, or use protection check (4+) against overlay loss; no protection of entire counter.|
|palantir|Untainted Palantir (75)|6|Eligible assigned bearer permits reroll of own command/initiative die if such roll exists, before actions. One per roll; no new priority phase.|
|freebanner|Banner of the Free Peoples (50)|646|Eligible banner unit receives +1 on its own unit morale check.|
|desperate|Desperate Heroics (50)|22|Two eligible heroes in same zone; one may use a support action after the other is removed; apply +1 to next unit morale check there.|
|inner|Inner Glory (50)|200|Eligible terror-causing formation's terror attack gets +1 instead of, not in addition to, normal terror bonus; can apply against a non-terror veteran.|
|song|Song of Elbereth (50)|500|Friendly unit receives +1 on its own morale check.|
|blessing|The Blessing of Galadriel (50)|227|Eligible hero in zone grants +1 to one friendly unit morale check.|
|counsel|Wise Counsel (50)|133|Reroll own command/initiative die before orders; no extra priority phase.|
|lore|Ancient Lore (25)|23|Name one enemy special trait at setup; ignore that trait for one eligible attack against its bearer, excluding unit type and base quality.|
|counter|Counterspell (25)|172|After enemy casting check succeeds, cancel the spell effect; its command cost remains spent.|
|fort|Forgotten Fortifications (25)|23|Designate building/ruin at setup; subtract 1 from one incoming attack against a friendly occupant.|
|morgul|Morgul Blades (125)|774|Eligible bearer attacks a lead: +1; no additional casualty multiplier.|
|shrine|Dark Shrine (100)|17|Designate real terrain zone; friendly caster there rerolls failed casting check.|
|dwarfbane|Dwarfbane Weapons (100)|65|Eligible attached unit attacks Dwarf lead: +1.|
|greed|Greed for Glory (100)|852|Designate Good target formation; after it declares an attack, impose -1 on roll (disruption).|
|armour|Cursed Armour of Udûn (75)|1068|Eligible bearer defending as lead: -1 to incoming attack.|
|tainted|Tainted Palantir (75)|0|Same command/initiative reroll as palantir, only if physical Stone transferred and legal bearer; not purchased in either opening.|
|darkbanner|Banner of Barad-dûr (50)|1017|Eligible banner unit receives +1 on its own morale check.|
|nerve|Faltering Nerve (50)|698|When enemy hero attempts a support action, require additional command point or cancel action; cannot cancel compulsory native test.|
|sigil|Sigil of Fallen Kings (50)|558|Eligible bearer gains +1 on first terror attack this battle or +1 on own unit morale, choose one.|
|star|Star-glass (125)|3|Eligible Elf hero's unit ignores terror bonus against it for one attack or gets +1 attacking spider/terror creature.|
|standard|The Standard of Lothlórien (75)|1|Eligible Elf banner formation receives +1 on its own morale check.|
|stone|Enchanted Stone (50)|3|Eligible longbow formation attacking ambushers in their first revealed turn: +1.|
|cloaks|Galadhrim Cloaks (50)|3|Eligible Elf formation defending in woods/broken terrain: -1 to incoming attack.|
|spiderbane|Spiderbane Weapons (25)|3|Eligible Elf formation attacks spider or brood: +1.|
|haven|Sacred Haven (25)|3|Designate building/ruin/forest at setup: +1 on friendly occupant's unit morale check.|
|mirror|The Mirror of Galadriel (25)|1|Reroll own command/initiative die before orders; one physical Mirror, no stacking.|
|firstborn|Wisdom of the Firstborn (25)|3|Eligible Elven caster rerolls own failed casting check.|
|death|Death! Death! Death! (75)|2|Eligible Mordor infantry/cavalry makes an all-out attack: +1 on attack roll, still pays normal cost and exhaustion.|
|despoil|Despoilers of Cities (50)|2|Designate building/ruin: +1 to attack against its occupant.|
|doom|Doom and Despair (50)|2|Eligible terror-causing Mordor formation's terror attack gets +1 instead of ordinary terror modifier; can apply against a non-terror veteran.|
|enamoured|Enamoured of Evil Knowledge (50)|2|After enemy caster fails casting check, impose -1 on its next casting check in the same battle; does not generate additional attack.|
|eye|The Eye of Sauron (50)|2|Designate one marker zone; eligible Mordor formation in it or adjacent receives +1 on own morale check.|
|spells|Morgul-spells (50)|2|Eligible Mordor Shaman gains +1 on casting check.|
|heads|Severed Heads (25)|2|Eligible catapult attack hits: target's next unit morale check in this turn suffers -1 (no extra test).|
|blasted|Blasted Stronghold (25)|2|Designate real building/ruin: cancel one overlay fortification modifier for an attack against it; if no such modifier, +1 to incoming attack.|
|serpentbanner|Banner of the Serpent Lord (75)|2|Eligible Haradrim/Serpent banner unit receives +1 on its own morale check.|
|poison|Poisoned Weapons (75)|2|Eligible formation without existing Poisoned Weapons gets +1 on one attack.|
|scorpion|Black Scorpion Venom (50)|2|Eligible Fallen Realms hero's attached unit gets +1 on one attack.|
|fear|Fear and Doubt (50)|2|Enemy Men unit suffers -1 on one existing unit morale check.|
|beastmaster|Mahûd Beastmaster (50)|2|Eligible Mûmak rerolls one own unit morale check or native elephant rampage/control check if applicable.|
|tusk|Tusk Weapons (50)|2|Eligible Mûmak gains +1 on one melee attack.|
|pride|Warrior Pride (50)|2|Eligible Fallen Realms unit receives +1 on own unit morale check.|
|halls|Unhallowed Halls (25)|2|Designate building/ruin: -1 on an enemy occupant's existing unit morale check.|
## 8. Casualty accounting, validation and acceptance tests
Counters retain underlying exact constituent list. Apply established campaign state-based losses to actual represented troops, not nominal Sabin headcounts; do not substitute counter FV for casualties. For small discrete animals/vehicles use per-asset categorical draws under the relevant agreed loss table, no fractional surviving creature; separate Mûmak crew from beasts when supported by source, otherwise keep original 14-model convention and report unknown casualty relationship. For attached assets roll separately using host end-state, not duplicated in host ordinary model totals. Artillery engine losses use same state probabilities on engine count as provisional until siege loss table exists; crew not invented. If no agreed recovery category for a supernatural entity, preserve explicit pending status rather than generic resurrection. Deployed surviving troops, wounded, dead, captured and dispersed reconcile to starting assets; reserve untouched; spent support tokens do not remove personnel. Tests required before final adoption: equal-FV native baseline; equal-points monster vs ordinary mixes (Mûmak vs cavalry/HI, trolls/Ents vs HI, flyers vs archers, terror against levy/veteran); artillery defence/offence, magic and counterspell, support tokens at multiple D, full faction sample battles with/without support, native general alternative, repeated cards/host membership, no illegal double accounting, exact casualties. Compare against WotR reference simulations; no empirical results claimed. Source audit covers 24 purchased special profile IDs, 24 named hero IDs, 7 purchased host types, 52 purchased distinct card IDs (9433 copies across war inventories including relief, not simultaneously available); all matched and card costs reconciled. Tainted Palantir included as conditional unpurchased rule. No changes to strategic FV ledger, main branch or original inventories.
