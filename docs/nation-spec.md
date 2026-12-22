# Nation data spec (football GM game)

You are writing **data only** for a browser football-manager game (plain JavaScript, no modules,
no imports). Your file is concatenated into one big `<script>` after `src/01_data.js` and
`src/01b_nations.js`. Read both files first to see the existing data and the `addNation` helper.

Write ONE file (path given in your task) that contains only calls like:

```js
addNation("hu", {
  nationality: { name: "Hungary", adj: "Hungarian", pool: "hu" },   // omit if code already exists in NATIONALITIES
  pool: { first: [/* 40 male first names */], last: [/* 50 surnames */], female: [/* 24 female first names */] }, // omit when pool reuses another code
  de: ["Ungarn", "Ungarisch"], nl: ["Hongarije", "Hongaars"],       // country name + adjective in German and Dutch
  conf: "UEFA",                 // UEFA | CONMEBOL | CONCACAF | AFC | CAF
  major: false,                 // see task
  nt: 70,                       // national team strength 35-92 (Germany 88, Hungary ~70, San Marino ~35)
  guest: 52,                    // typical top-club level, same scale as nation.strength
  foreign: { rs: 2, ro: 2, sk: 2, hr: 1, ua: 1, br: 1, ng: 1, de: 1 },  // where foreign players at this country's clubs come from (weights 1-6), 6-12 entries
  flag: '<rect width="30" height="20" fill="#cd2a3e"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#436f4d"/>',
  block: ["Ferencváros Budapest", "Újpest Budapest"],   // famous REAL club names the generator must never produce (pattern + city combos)
  nation: {
    name: "Hungary", lang: "en", strength: 52,
    paper: "Labdarúgó Hírlap", cupName: "Magyar Kupa",
    groups: { "Nyugat": ["Budapest", "Győr", ...], "Kelet": ["Debrecen", ...] },
    tiers: [ { name: "NB I", size: 12, rep: 52 }, { name: "NB II", size: 16, rep: 38 }, { name: "NB III", size: 16, rep: 28, regional: true, promo: 1 } ],
    patterns: ["{c} FC", "{c} ETO", "Vasas {c}", "{c} VSC", "Haladás {c}", "{c} SE", "Dózsa {c}", "Honvéd {c}", "{c} TE", "Kecskeméti {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Stadion", "{p} Stadion", "{c} Aréna", "{f} Stadion"],
    features: ["Duna", "Tisza", "Balaton", "Mátra"],
    ind: "en"
  }
});
```

## Rules

* **Codes**: use exactly the codes from your task. Nationality codes used inside `foreign` must be
  codes that exist in the game. Valid codes: everything in `NATIONALITIES` in 01_data.js plus
  al ad am az by ba bg cy ee fo fi ge gi gr hu is il kz xk lv li lt lu mt md me mk ro ru sm sk si ua wa ni uz
  ca cl pe ec py cr eg za tn cn sa ir qa.
* **nationality / pool**: if the code already exists in `NATIONALITIES` (e.g. hr, rs, pl, cz, no, tr, ie,
  ch, uy, sn, gh, ci, dz), OMIT `nationality`, `pool`, `flag`, `nt`, `de`, `nl` — just add `nation`, `guest`,
  `major`, `foreign` (only if FOREIGN_MIX has no entry for it) and `block`. If a new nation shares names with
  another, set `nationality.pool` to that code (e.g. li → "ch", sm → "it", cy → "gr", md → "ro", me → "rs",
  xk → "al", gi → "en") and omit `pool`.
* **Names**: realistic, varied, with correct diacritics in the local Latin transliteration
  (Russian/Ukrainian/Greek/Georgian etc. in common English-style transliteration as used on football shirts:
  "Oleksandr", "Kvaratskhelia", "Papadopoulos"). Feminine surnames where the language requires it is NOT
  needed (only male surnames in `last`). No famous current players' full names.
* **groups**: 2–4 regional groups (group name in the local language or English), cities ordered roughly by
  size inside each group, only REAL towns/cities of that country. Big leagues 40–60 places in total, medium
  30–40, small 16–28, micro-states (sm, ad, gi, li, fo, mt, lu) 10–18 places (villages/municipalities, districts).
  Every tier needs enough places: sum of tier sizes should not exceed ~1.6 × number of places
  (the generator makes second clubs in big cities).
* **tiers**: 2–4 tiers, real (or realistic) league names, sizes like the real league (8–20),
  `rep` = top tier ≈ `strength`, then decreasing by ~10–15 per tier. The LAST tier may be
  `regional: true, promo: 1` (one division per group) when the country really has regional third tiers.
  Never `regional` on the first tier.
* **strength**: club level 25–92. Reference: England 92, Germany 88, Netherlands 76, Austria 62, Sweden 58,
  Scotland 60. Rough guides: Türkiye 70, Greece 60, Russia 66, Ukraine 58, Poland 58, Czechia 60, Croatia 60,
  Serbia 58, Switzerland 62, Hungary 52, Romania 52, Bulgaria 46, Israel 50, Kazakhstan 44, Finland 44,
  Ireland 44, Wales 34, N. Ireland 36, Luxembourg 32, Malta 30, Faroe 28, Andorra 24, San Marino 22, Gibraltar 24.
* **patterns**: 10–16 club name patterns typical for the country (`{c}` = city). Mix of common prefixes /
  suffixes, historic sponsor-style names (Dinamo, Lokomotiv, Spartak, Torpedo, Shakhtar…) are fine as patterns.
  `block`: list combinations that would recreate famous real clubs (5–15 entries for big countries).
* **stadiums**: 3–6 patterns. `{c}` = city, `{p}` = generated person name, `{f}` = one of `features`.
* **paper / cupName**: fictional newspaper name in the local language; cup name realistic.
* **lang**: always "en" (unless the country speaks de/es/it/fr/nl/pt → use that code).
* **ind** (sponsor-word language): one of de, en, es, it, fr, nl, pt, sv, da — the closest.
* **flag**: inner SVG markup for `viewBox="0 0 30 20"` (do not include the `<svg>` tag). Simplified but
  recognisable, max ~600 characters; use rect / circle / path / polygon only. Correct official colours.
* `hist` — do NOT add, it is handled elsewhere.
* Strings in double quotes; escape properly. Keep each array on one line where reasonable.

## Check before you finish

Run: `cd /home/claude/fgm6 && node -e "const fs=require('fs');let s='';for(const f of ['src/01_data.js','src/01b_nations.js','YOURFILE'])s+=fs.readFileSync(f,'utf8')+'\n';s+=';module.exports={NATIONS,NATIONALITIES,NAME_POOLS,NAT_EXTRA,FOREIGN_MIX};';fs.writeFileSync('/tmp/chk_'+process.pid+'.js',s);const m=require('/tmp/chk_'+process.pid+'.js');console.log(Object.keys(m.NATIONS).length)"`
(replace YOURFILE). It must run without errors. Then, for each of your codes, verify: NATIONS[code] exists
with groups/tiers/patterns; NATIONALITIES[code] exists; NAME_POOLS[NATIONALITIES[code].pool] exists (for
pools defined in OTHER batches — gr, ro, rs, al, ch, it, en — just make sure the code is spelled right);
every `foreign` key is a valid code from the list above; sum of tier sizes ≤ 1.6 × number of places.
Write a small node check script for this. Report briefly when done (file path + list of codes).
