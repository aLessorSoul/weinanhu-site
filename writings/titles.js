// The web edition groups manuscripts without changing the archive or its links.
const groups=[
  {id:'destruction',zh:'城市与毁灭',en:'Cities and Destruction',cover:78,ids:[37,310,78]},
  {id:41,zh:'两日',en:'Two Days',cover:41,ids:[41,42]},
  {id:54,zh:'说故事的人',en:'The Storyteller',cover:54,ids:[54,56]},
  {id:116,zh:'真实和假哭',en:'Reality and Fake Tears',cover:116,ids:[116,117]},
  {id:352,zh:'无题两则',en:'Two Untitled Pieces',cover:352,ids:[352,351],sections:true}
];

// Reading titles in chronological order. Keep the manuscript titles for
// search and for recognising headings inside transcribed text.
const readingTitles=new Map([
  [16,['囚禁','Captivity']],
  [113,['痒','Itch']],
  [212,['空旷的城市','The Wide-Open City']],
  [352,['存在','Existence']], [351,['二','II']]
]);
for(const [zh,en,ids] of [
  ['细节','Details',[32,46]],
  ['梦','Dream',[33,124]],
  ['象征','Symbol',[48,135]],
  ['城市与毁灭','Cities and Destruction',[310,78]],
  ['说故事的人','The Storyteller',[54,56]],
  ['流动的城市','A City on the Move',[55,57]],
  ['K','K',[69,70,145]],
  ['虚假的城市','The False City',[77,103]],
  ['病','Illness',[81,82,214]],
  ['快','The Hurry',[85,86,107,121,149,209]],
  ['疼','Pain',[93,97,211]],
  ['背影','A Figure Viewed from Behind',[106,342,130,219]]
]){
  ids.forEach((id,i)=>readingTitles.set(id,[zh+'·'+'一二三四五六'[i],en+' '+['I','II','III','IV','V','VI'][i]]));
}

function groupDate(parts){
  const first=parts[0].date,last=parts.at(-1).date;
  return first===last?first:first+'–'+last;
}
if(typeof module!=='undefined')module.exports={groups,readingTitles,groupDate};
