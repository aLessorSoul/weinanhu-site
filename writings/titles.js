// The web edition groups manuscripts without changing the archive or its links.
const groups=[
  {id:'destruction',zh:'城市与毁灭',en:'Cities and Destruction',cover:78,ids:[37,310,78]},
  {id:41,zh:'两日',en:'Two Days',cover:41,ids:[41,42]},
  {id:54,zh:'说故事的人',en:'The Storyteller',cover:54,ids:[54,56]},
  {id:116,zh:'真实和假哭',en:'Reality and Fake Tears',cover:116,ids:[116,117]},
  {id:352,zh:'无题两则',en:'Two Untitled Pieces',cover:352,ids:[352,351],sections:true}
];

// Keep manuscript and former display titles searchable.
const readingTitles=new Map([
  [16,['囚禁','Captivity']],
  [113,['痒','Itch']],
  [221,['小寓言','A Little Fable']],
  [212,['空旷的城市','The Wide-Open City']],
  [352,['存在','Existence']], [351,['也许我们不该说话','Perhaps We Shouldn’t Talk']],
  [17,['时间与记忆','Time and Memory']], [79,['一个问题','A Problem']],
  [83,['Mistake','Mistake']], [87,['Run','Run']],
  [116,['在真实的国度','In the Land of the Real']], [117,['假哭','Fake Tears']]
]);
const repeatedTitles=new Map([19,404].map(id=>[id,{zh:'怪兽',en:'The Monster'}]));
// These groups also had numbered titles in the previous edition.
for(const [zh,en,ids] of [
  ['时间与谜题','Time and Riddles',[7,9]],
  ['细节','Details',[32,46]],
  ['梦','Dream',[33,124]],
  ['城市与名字','Cities and Names',[38,60]],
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
  ids.forEach(id=>repeatedTitles.set(id,{zh,en}));
}

repeatedTitles.set(403,{zh:'背影',en:'A Figure Viewed from Behind'});
// Only same-month pairs need the day from the manuscript chronology.
const manuscriptDays=new Map([[55,11],[57,20],[69,15],[70,27],[85,1],[86,10],[403,9],[219,25]]);
function titleFor({id,date,title,enTitle}){
  const aliases=[title,enTitle];
  if(id===221)aliases.push('怪兽(17.2)','The Monster (17.2)');
  if(!repeatedTitles.has(id)){
    const [zh,en]=readingTitles.get(id)??aliases;
    return {zh,en,aliases};
  }
  const {zh,en}=repeatedTitles.get(id);
  if(id===209)aliases.push('快·六','The Hurry VI');
  if(date==='2014 年初')return {zh:zh+'(14年初)',en:en+' (early 2014)',aliases};
  const month=date.replace('≈ ','≈').replace(/20(\d\d)\.0?/, '$1.');
  const stamp=month.replace(/\.0(?=\d$)/,'.')+(manuscriptDays.has(id)?'.'+manuscriptDays.get(id):'');
  return {zh:zh+'('+stamp+')',en:en+' ('+stamp+')',aliases};
}

function groupDate(parts){
  const first=parts[0].date,last=parts.at(-1).date;
  return first===last?first:first+'–'+last;
}
// Paragraph and character ranges in the pinned edition, plus Chinese line
// breaks for different measures. Keep the prose in the reader files.
const prelude=[
  {id:137,zh:[15,0,38],en:[13,183,301],breaks:[[18,'both']]},
  {id:213,zh:[7,0,56],en:[7,0,224],breaks:[[15,'narrow'],[28,'both'],[37,'narrow']]},
  {id:212,zh:[1,47,88],en:[1,167,328],breaks:[[16,'narrow'],[23,'wide'],[28,'narrow']]}
];
// Read the relevant passage in each direction without changing the pinned edition.
const relatedPassages=[
  {from:115,id:149,zh:[4,40,70],en:[2,259,386]},
  {from:115,id:150,zh:[6,0,15],en:[6,0,54]},
  {from:149,id:115,zh:[4,24,49],en:[4,79,172]},
  {from:150,id:115,zh:[4,0,24],en:[4,0,78]},
  {from:146,id:221,zh:[1,16,27],en:[1,55,125]},
  {from:221,id:146,zh:[11,0,15],en:[11,0,44]},
];
if(typeof module!=='undefined')module.exports={groups,titleFor,groupDate,prelude,relatedPassages};
