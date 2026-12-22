/* 21 GENERATED TEXT (part D) — match reports and round-ups built from pieces */
(() => {
  const rows = [];
  // match report lede: winner, loser, score, venue, day, crowd
  const verbs = [["beat", "schlugen", "versloegen"], ["swept aside", "fegten", "veegden"], ["stunned", "überraschten", "verrasten"]];
  for (const [en, de, nl] of verbs) for (const away of [false, true]) for (const crowd of [false, true]) {
    const endEn = crowd ? ", in front of {} spectators." : ".";
    const deTail = de === "fegten" ? " vom Platz" : ""; const nlTail = nl === "veegden" ? " van de mat" : "";
    rows.push([`{} ${en} {} {sc} ${away ? "away at" : "at"} {} on {}${endEn}`,
      `{1} ${de} {2} am {5} ${away ? "auswärts in" : "in"} {4} mit {3}${deTail}${crowd ? " – vor {6} Zuschauern." : "."}`,
      `{1} ${nl} {2} op {5} ${away ? "uit in" : "in"} {4} met {3}${nlTail}${crowd ? ", voor {6} toeschouwers." : "."}`]);
  }
  rows.push(["{} and {} drew {sc} at {} on {} ({} spectators).", "{1} und {2} trennten sich am {5} in {4} {3} ({6} Zuschauer).", "{1} en {2} speelden op {5} in {4} {3} gelijk ({6} toeschouwers)."]);
  rows.push(["{} and {} drew {sc} at {} on {}.", "{1} und {2} trennten sich am {5} in {4} {3}.", "{1} en {2} speelden op {5} in {4} {3} gelijk."]);
  // goals: how × assist
  const hows = [["", "", ""], [" from the penalty spot", " per Elfmeter", " vanaf de stip"], [" with a header", " per Kopf", " met het hoofd"], [" from distance", " aus der Distanz", " van afstand"], [" from a set piece", " nach einer Standardsituation", " uit een spelhervatting"]];
  for (const [hE, hD, hN] of hows) for (const set of [false, true]) {
    const sE = set ? ", set up by {}" : "", sD = set ? ", Vorlage: {X}" : "", sN = set ? ", aangeleverd door {X}" : "";
    const fix = (t, n) => t.replace("{X}", "{" + n + "}");
    rows.push([`{} opened the scoring for {} after {} minutes${hE}${sE}.`, fix(`{1} brachte {2} nach {3} Minuten${hD} in Führung${sD}.`, 4), fix(`{1} opende na {3} minuten${hN} de score voor {2}${sN}.`, 4)]);
    rows.push([`{} levelled for {} on {}${hE}${sE}.`, fix(`{1} glich in der {3}. Minute${hD} für {2} aus${sD}.`, 4), fix(`{1} maakte in de {3}e minuut${hN} gelijk voor {2}${sN}.`, 4)]);
    rows.push([`{} made it {n}–{n} on {}${hE}${sE}.`, fix(`{1} erzielte in der {4}. Minute${hD} das {2}–{3}${sD}.`, 5), fix(`{1} maakte er in de {4}e minuut${hN} {2}–{3} van${sN}.`, 5)]);
  }
  rows.push(["{} was sent off on {} after a second booking, leaving {} a man short.", "{1} sah in der {2}. Minute Gelb-Rot, {3} spielte fortan in Unterzahl.", "{1} kreeg in de {2}e minuut een tweede gele kaart, waardoor {3} met tien man verder moest."]);
  rows.push(["{} was sent off on {}, leaving {} a man short.", "{1} sah in der {2}. Minute Rot, {3} spielte fortan in Unterzahl.", "{1} kreeg in de {2}e minuut rood, waardoor {3} met tien man verder moest."]);
  rows.push(["{} was the standout performer, rated {}.", "{1} war der herausragende Spieler (Note {2}).", "{1} was de uitblinker, met een {2}."]);
  rows.push(["{} was the standout performer.", "{1} war der herausragende Spieler.", "{1} was de uitblinker."]);
  // round-up headlines and paragraphs
  for (const [a, aD, aN] of [["stretch their lead", "bauen ihre Führung aus", "vergroten hun voorsprong"], ["stay top", "bleiben vorn", "blijven bovenaan"]]) {
    rows.push([`{} ${a} as {} impress`, `{1} ${aD}, {2} überzeugen`, `{1} ${aN}, {2} imponeren`]);
    rows.push([`{} ${a} as {} cause a stir`, `{1} ${aD}, {2} sorgen für Aufsehen`, `{1} ${aN}, {2} zorgen voor opschudding`]);
    rows.push([`{} ${a} as the points are shared`, `{1} ${aD}, Punkteteilungen prägen den Spieltag`, `{1} ${aN}, veel puntendelingen`]);
  }
  rows.push(["Matchday {}: {} steal the headlines", "{1}. Spieltag: {2} sorgen für Schlagzeilen", "Speelronde {1}: {2} stelen de show"]);
  rows.push(["Matchday {}: a day of draws", "{1}. Spieltag: ein Tag der Unentschieden", "Speelronde {1}: een dag vol gelijke spelen"]);
  rows.push(["{} beat {} {sc}, with {} scoring {n}.", "{1} schlugen {2} {3}, {4} traf {5}-mal.", "{1} versloegen {2} met {3}, {4} scoorde {5} keer."]);
  rows.push(["{} beat {} {sc}, with {} on target.", "{1} schlugen {2} {3}, {4} traf.", "{1} versloegen {2} met {3}, {4} scoorde."]);
  rows.push(["{} beat {} {sc}.", "{1} schlugen {2} {3}.", "{1} versloegen {2} met {3}."]);
  rows.push(["The pick of the results from further down the pyramid: {}.", "Die interessantesten Ergebnisse aus den unteren Klassen: {1}.", "De opvallendste uitslagen uit de lagere klassen: {1}."]);
  rows.push(["These players left their clubs when their contracts expired and are available without a fee: {}.", "Diese Spieler haben ihre Vereine nach Vertragsende verlassen und sind ablösefrei zu haben: {1}.", "Deze spelers verlieten hun club na afloop van hun contract en zijn transfervrij beschikbaar: {1}."]);
  // transfers
  for (const from of [false, true]) for (const fee of [false, true]) {
    const en = `{} have signed {}-year-old {} {} {}${from ? " from {}" : ""}${fee ? " for a reported {}" : " on a free transfer"}.`;
    let n = 6; const fromD = from ? " von {" + n + "}" : ""; const fromN = from ? " van {" + n + "}" : ""; if (from) n++;
    const feeD = fee ? " für kolportierte {" + n + "}" : " ablösefrei"; const feeN = fee ? " voor naar verluidt {" + n + "}" : " transfervrij";
    rows.push([en, `{1} haben den {2}-jährigen {3} {4} {5}${fromD}${feeD} verpflichtet.`, `{1} hebben de {2}-jarige {3} {4} {5}${fromN}${feeN} gecontracteerd.`]);
  }
  rows.push(["{} brings exactly what we were missing.", "{1} bringt genau das mit, was uns gefehlt hat.", "{1} brengt precies wat we misten."]);
  rows.push(["Fined {} by {} ({})", "Geldstrafe von {1} bei {2} ({3})", "Boete van {1} bij {2} ({3})"]);
  rows.push(["Joined {} from {} for {}", "Wechsel von {2} zu {1} für {3}", "Van {2} naar {1} voor {3}"]);
  rows.push(["Signed for {} as a free agent", "Ablösefrei zu {1} gewechselt", "Transfervrij naar {1}"]);
  rows.push(["Left {} when his contract expired", "Verließ {1} nach Vertragsende", "Verliet {1} na afloop van zijn contract"]);
  genDict(rows);
})();
addDict([
  ["red card", "Rote Karte", "rode kaart"], ["night out", "Nachtleben", "avondje stappen"], ["late for training", "Zuspätkommen zum Training", "te laat op de training"], ["public criticism of the club", "öffentliche Kritik am Verein", "publieke kritiek op de club"], ["unprofessional conduct", "unprofessionelles Verhalten", "onprofessioneel gedrag"],
  ["Red card", "Rote Karte", "Rode kaart"], ["Night out", "Nachtleben", "Avondje stappen"], ["Late for training", "Zuspätkommen zum Training", "Te laat op de training"], ["Public criticism of the club", "Öffentliche Kritik am Verein", "Publieke kritiek op de club"], ["Unprofessional conduct", "Unprofessionelles Verhalten", "Onprofessioneel gedrag"],
  ["{0} week", "{0} Woche", "{0} week"], ["{0} weeks", "{0} Wochen", "{0} weken"], ["Wednesday", "Mittwoch", "woensdag"], ["Saturday", "Samstag", "zaterdag"],
  ["goalkeeper", "Torhüter", "doelman"], ["right-back", "Rechtsverteidiger", "rechtsback"], ["centre-back", "Innenverteidiger", "centrale verdediger"], ["left-back", "Linksverteidiger", "linksback"], ["defensive midfielder", "defensiver Mittelfeldspieler", "verdedigende middenvelder"], ["central midfielder", "zentraler Mittelfeldspieler", "centrale middenvelder"], ["right midfielder", "rechter Mittelfeldspieler", "rechtermiddenvelder"], ["left midfielder", "linker Mittelfeldspieler", "linkermiddenvelder"], ["attacking midfielder", "offensiver Mittelfeldspieler", "aanvallende middenvelder"], ["right winger", "Rechtsaußen", "rechtsbuiten"], ["left winger", "Linksaußen", "linksbuiten"], ["striker", "Stürmer", "spits"],
  ["training camp", "Trainingslager", "trainingskamp"], ["regional training camp", "regionales Trainingslager", "regionaal trainingskamp"], ["mountain camp in the alps", "Bergtrainingslager in den Alpen", "bergkamp in de Alpen"], ["high-altitude camp", "Höhentrainingslager", "hoogtekamp"], ["beach camp on the mediterranean", "Strandtrainingslager am Mittelmeer", "strandkamp aan de Middellandse Zee"], ["promotional tour of asia", "Werbereise nach Asien", "promotietour door Azië"], ["summer tour of the usa", "Sommertour durch die USA", "zomertour door de VS"]
]);

