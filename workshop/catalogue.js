// Collects every subject file in parts/. Each subject can fill up to six slots.
const SLOTS=['body','colour','skin','top','sides','floating'],LABEL=['Body shape','Colour','Skin','Top','Sides','Floating'];
const SUBJECTS={none:'Nothing'},PARTS=Object.fromEntries(SLOTS.map(s=>[s,s==='colour'?{}:{none:{}}]));
function subject(id,o){SUBJECTS[id]=o.name;for(const s of SLOTS)if(o[s])PARTS[s][id]=o[s]}
const START=['biology','biology','biology','biology','space','none'];
// Pairs the random mixer must never pick, because one part disappears against the other: [slot, subject] with [slot, subject]
const CLASH=[[['top','weather'],['floating','volcano']]];
