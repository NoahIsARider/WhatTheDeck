const sheets={sky:[1671,941],felt:[1672,941],rooms:[1536,1024],cast:[1536,1024],extra:[1774,887],prophet:[2140,717],menu:[1495,1052],cards:[1254,1254]}
const atlas={
 logo:['menu',40,5,680,490],travelers:['menu',787,26,630,451],tv:['menu',98,529,580,496],yellow:['menu',860,519,490,101],rose:['menu',860,627,490,95],
 dog:['cast',0,0,528,501],rabbit:['cast',535,0,436,501],boss3:['cast',980,0,556,507],boss1:['cast',0,520,507,504],boss0:['cast',508,540,501,476],boss2:['cast',1010,519,526,505],
 boss4:['extra',0,60,890,803],boss5:['extra',895,60,879,803],boss6:['prophet',10,0,1060,717],duo:['prophet',1387,74,751,630]
}
for(let i=0;i<6;i++)atlas['rooms'+i]=['rooms',i%2*768+3,Math.floor(i/2)*341+3,761,335]
for(let i=0;i<25;i++){
 let y=[0,251,502,738,978,1254],j=Math.floor(i/5)
 atlas['card'+i]=['cards',i%5*251+3,y[j]+3,244,y[j+1]-y[j]-6]
}
function paint(name,bw=0,bh=0,fit=''){
 let [file,x,y,w,h]=atlas[name]||[name,0,0,...sheets[name]], [W,H]=sheets[file]
 if(fit==='contain'&&bw&&bh){
  const s=Math.min(bw/w,bh/h)
  return 'background-image:url(assets/'+file+'.png);background-size:'+(W*s)+'px '+(H*s)+'px;background-position:'+
   (-(x*s-(bw-w*s)/2))+'px '+(-(y*s-(bh-h*s)/2))+'px;background-repeat:no-repeat'
 }
 if(fit==='cover'&&bw&&bh){
  // Keep the source cell's own aspect ratio, centred, and crop the overflow.
  const s=Math.max(bw/w,bh/h)
  return 'background-image:url(assets/'+file+'.png);background-size:'+(W*s)+'px '+(H*s)+'px;background-position:'+
   (-(x*s+(w*s-bw)/2))+'px '+(-(y*s+(h*s-bh)/2))+'px;background-repeat:no-repeat'
 }
 return 'background-image:url(assets/'+file+'.png);background-size:'+W/w*100+'% '+H/h*100+'%;background-position:'+(x/(W-w||1)*100)+'% '+(y/(H-h||1)*100)+'%;background-repeat:no-repeat'
}
function sprite(name,x,y,w,h,c=''){let a=box(x,y,w,h,'art '+c);a.style.cssText+=';'+paint(name);return a}
function spriteFit(name,x,y,w,h,c='',fit='cover'){let a=box(x,y,w,h,'art '+c);a.style.cssText+=';'+paint(name,w,h,fit);return a}
function plank(x,y,w,h,t,f,gold=false){let a=btn(x,y,w,h,t,f,'plank');let key=t.replace(/^[^A-Za-z]+/,'');if(lettering.includes(key))return inkLabel(a,key);a.style.cssText+=';'+paint(gold?'yellow':'rose');return a}
function arena(i){
 const b=i?m.boss:-1
 const roomName=['den','ring','warden','lab','witch','office','factory','outpost','broadcast','arctic','rental','vault'][b+1]
 // A room ships three layers cut from its concept sheet (background, rival,
 // table). When all three exist the room is composited instead of drawn flat.
 const three=SHEETS3[roomName]
 // Four rooms ship as two plates: the room with no table at all, and the table
 // alone on transparency. The rival is drawn between them, so the oval edge -
 // not a straight patch - is what hides him.
 const split=!!three
 if(b>=7) sprite(roomName+'Wall',0,0,640,132)
 else sprite(split?roomName+'-bg':roomName,0,0,640,360)
 if(!i){sprite('dog',12,34,150,127,'actor');sprite('rabbit',474,30,125,130,'actor')}
 else{
 // Same apparent height for every rival: the box takes the source cell's own
 // aspect, so contain fills it exactly and nothing is cropped off the top.
 // Each room puts its table's far edge at a different height, so the rival's
 // waist has to land on that line or the bust reads as pasted onto the table.
 const cell=atlas['boss'+b],W=Math.round(184*cell[3]/cell[4])
 // The portraits are busts ending in a straight cut; that cut sits on the
 // table's far edge with 4px of overlap so the seam never shows.
 const TABLE_EDGE=112,H=184
 // The rim is an ellipse, so no straight cut can meet it on both sides: a
 // horizontal cut floats him above the far side and leaves a hole under his
 // arm on the near side. He is drawn down to 240 and masked along the rim's
 // own curve instead, so the silhouette follows the table.
 // Seat line = lowest rim point inside his span, so the plate always covers his
 // bottom edge; his head then lands where the concept sheet puts it.
 const SEAT={ring:203,lab:185,witch:200,outpost:180}
 // factory keeps the original portrait: its cut edge sits well under the rim
 const FEET=(roomName==='factory')?170:(split?(SEAT[roomName]||204):({vault:216,rental:232,arctic:204,broadcast:204}[roomName]||204))
 // The portraits are cropped tight to their subject, so the art's own right
 // edge lands inside the frame and slices the cape. Let him bleed 26px past
 // the screen edge instead: the crop is then off-frame and reads as a figure
 // standing at the edge of the shot.
 let rival
 if(three&&three[1]){
  // per-room size and seat offset, tuned against each concept sheet
  const HS={ring:[158,5],witch:[158,5],lab:[176,22],outpost:[158,14],warden:[172,26]}[roomName]||[158,5]
  const sh=HS[0],sw=Math.round(sh*three[1][0]/three[1][1])
  rival=spriteFit(roomName+'-hero',(roomName==='witch'?640:652)-sw,HS[1],sw,sh,'actor')
 }else{
  const BX=(roomName==='factory')?596:roomName==='rental'?640:b>=7?638:666
  const BH2=(roomName==='factory')?152:({rental:214}[roomName]||H)
  const W2=Math.round(BH2*cell[3]/cell[4])
  rival=spriteFit('boss'+b,BX-W2,FEET-BH2,W2,BH2,'actor '+(b===4||b===5?'flip':''),'contain')
 }
 // No mask: he is drawn 70px past the table edge and the table plate, which is
 // composited in front of him, hides that overlap along its own silhouette.
 // The rival's line used to sit permanently over his head. Show it on hover or
 // focus instead, so the portrait is never covered.
 const talk=box(193,38,174,60,'speech',lines[b])
 // .speech has its own display, so the hidden attribute alone does not hide it
 talk.style.cssText+=';'+paint('scrap')+';display:none'
 talk.hidden=true
 rival.style.cursor='pointer';rival.tabIndex=0
 rival.setAttribute('aria-label',(names[b]||'Rival')+': '+lines[b])
 rival.onmouseenter=rival.onfocus=()=>{talk.hidden=false;talk.style.display='block'}
 rival.onmouseleave=rival.onblur=()=>{talk.hidden=true;talk.style.display='none'}
 // The Cold War rooms ship as wall + desk only. The desk plate starts on the
 // table's own rim, so drawing it after the rival lets the rim cut his waist
 // instead of a straight sprite edge sitting on the felt.
 if(b>=7) sprite(roomName+'Desk',0,132,640,228)
 if(split){
  // far edge at 138, wide enough to span the frame, running off the bottom
  const ar=three[2][0]/three[2][1],tw=Math.max(700,Math.round(242*ar))
  sprite(roomName+'-table',Math.round((640-tw)/2),138,tw,Math.round(tw/ar))
 }
 sprite('duo',-46,117,165,184,'actor')
 }
}
sheets.props=[1536,1024]
Object.assign(atlas,{crt:['props',90,6,597,559],pile:['props',891,38,541,526],snack:['props',52,600,680,400],scrap:['props',785,661,715,279]})
sheets.muscle=[1254,1254]
for(let i=0;i<35;i++)atlas['card'+(25+i)]=['muscle',i%6*209+4,Math.floor(i/6)*209+4,201,201]
sheets.letters=[1536,1024]
const lettering=['Play','Boss Run','Collection','Options','Exit','Start!','End Turn','Boss Select','Card Collection','Build Deck','Keep','Mulligan']
lettering.forEach((name,i)=>{
 const y=[26,212,399,570,728,870,1015],row=i>>1
 atlas[name]=['letters',i%2?770:28,y[row],738,y[row+1]-y[row]-2]
})
function inkLabel(el,name){
 el.style.cssText+=';'+paint(name)
 el.classList.add('lettered')
 el.setAttribute('aria-label',name)
 return el
}
for(let k of ['den','ring','warden','lab','witch','outpost'])sheets[k]=[1672,941]
// The four rooms whose table edge used to cut the rival's waist in open air now
// ship a second layer: everything in front of a seated player, drawn on top of
// the rival so he is genuinely behind the table instead of pasted onto it.
// Foreground patch for the rival's side of the table. It is pixel-identical to
// the room, so it is invisible except where it covers him; it starts to the LEFT
// of his silhouette so the only seam is his own outline against the table.
const TABLE_PLATES={ring:[1672,729],lab:[1672,636],witch:[1672,762],outpost:[1774,603]}
for(const k in TABLE_PLATES){sheets[k+'-table']=TABLE_PLATES[k];sheets[k+'-bg']=[1672,941]}
// Seated figures generated for the room: torso runs past the bottom edge, so the
// table plate can hide it at the rim without any seam or mask.
// Three layers per room, each cut from that room's own concept sheet.
const SHEETS3={
 ring:[null,[1113,925],[1670,514]],
 witch:[null,[1191,1086],[1670,553]], lab:[null,[1009,1065],[1671,511]],
 outpost:[null,[1417,992],[1670,523]],
 warden:[null,[1214,1086],[1671,520]],
 factory:[null,null,[1672,770]],
}
for(const k in SHEETS3){
 const [,hero,table]=SHEETS3[k]
 sheets[k+'-bg']=[1672,941]; sheets[k+'-hero']=hero; sheets[k+'-table']=table
}
// Intro comic panels, one per story beat.
for(const n of [1,2,3,4]){sheets['story'+n]=[1280,720];atlas['story'+n]=['story'+n,0,0,1280,720]}
sheets['ad-frame']=[1280,720]
atlas.adframe=['ad-frame',0,0,1280,720]
// Match-3 tokens, keyed from art-source/match-tokens-v1.png by scripts flow.
sheets.matchtokens=[2048,768]
;[[43,232,386,354],[454,214,379,360],[877,184,311,416],[1247,215,368,370],[1650,214,371,350]]
 .forEach((r,i)=>atlas['token'+i]=['matchtokens',r[0],r[1],r[2],r[3]])
// Dice faces 1..6, keyed from art-source/dice-v1.png.
sheets.dice=[2032,774]
;[[47,256,275,294],[379,255,275,294],[712,255,275,294],[1045,254,276,295],[1380,254,274,295],[1713,254,275,294]]
 .forEach((r,i)=>atlas['die'+i]=['dice',r[0],r[1],r[2],r[3]])
// Suddenly Chess: player pawn, rival pawn, board tile.
sheets.chess=[2103,748]
atlas.pawn0=['chess',164,134,388,526]
atlas.pawn1=['chess',815,133,389,526]
atlas.cell0=['chess',1447,155,512,485]
// Dance or Die: four hand-inked beat arrows, left/up/down/right.
sheets['rps']=[1803,645]
;[[0,142,516,452],[647,0,639,645],[1426,29,377,616]].forEach((r,i)=>atlas['rps'+i]=['rps',r[0],r[1],r[2],r[3]])
sheets['beat-arrows']=[1983,793]
;[[43,238,451,369],[579,169,379,453],[1041,192,372,446],[1495,225,448,377]]
 .forEach((r,i)=>atlas['beat'+i]=['beat-arrows',r[0],r[1],r[2],r[3]])
// Panel headers: hand-lettered banners that replace the Impact .title text.
sheets['panel-heads']=[1536,1024]
;[['Paused',36,38,677,200],['Options',827,39,659,194],['Pickone',49,301,676,191],['Youwin',813,253,690,255],
  ['WrongChannel',32,543,703,204],['RealityBreakers',806,536,704,202],['CommercialBreak',28,791,708,196],
  ['Cutonecard',800,791,707,199]]
 .forEach(([k,x,y,w,h])=>atlas['head'+k]=['panel-heads',x,y,w,h])
sheets['panel-heads2']=[1536,1024]
;[['Youlose',191,27,1154,309],['Draw',183,368,1170,291],['Offtheair',167,700,1208,303]]
 .forEach(([k,x,y,w,h])=>atlas['head'+k]=['panel-heads2',x,y,w,h])
sheets.annex=[1182,1330]
atlas.office=['annex',0,0,1182,663]
atlas.factory=['annex',0,668,1182,662]

// Second hand-inked lettering sheet, generated for the panel buttons.
// Rects come from scripts/build-plaques.py so the atlas always matches the art.
sheets.letters2a=[1536,1024]
sheets.letters2b=[1536,1024]
sheets.letters2d=[1536,1024]
sheets.letters2e=[1536,1024]
Object.assign(atlas,{
 Resume:['letters2a',54,54,688,228],Options:['letters2a',798,54,688,224],
 'How to play':['letters2a',50,306,688,220],'Main menu':['letters2a',794,302,692,216],
 Back:['letters2a',54,546,684,216],Cancel:['letters2a',794,550,692,212],
 Switch:['letters2a',54,786,684,208],'Got it':['letters2a',794,786,692,204],
 Shuffle:['letters2b',46,54,700,224],Deal:['letters2b',790,54,700,224],
 Skip:['letters2b',46,306,700,212],'End run':['letters2b',790,306,700,212],
 'Claim reward':['letters2b',46,550,700,208],Prev:['letters2b',794,550,696,212],
 Next:['letters2b',46,786,700,208],'Save deck':['letters2b',790,786,700,208],
 All:['letters2d',46,54,700,228],Units:['letters2d',794,54,692,228],
 Actions:['letters2d',46,310,700,212],Reality:['letters2d',790,306,700,216],
 Rules:['letters2d',50,546,696,216],Deck:['letters2d',794,550,692,212],
 'Auto build':['letters2d',50,786,696,208],Clear:['letters2d',790,786,700,208],
 'Muscle Club':['letters2e',50,50,696,232],Pause:['letters2e',794,54,696,228],
 Rematch:['letters2e',50,306,696,220],'Pick a fight':['letters2e',790,306,700,220],
 'Tune back in':['letters2e',50,546,696,216],'Skip intro':['letters2e',794,550,696,216],
 Reset:['letters2e',50,786,696,212],'Heal 2':['letters2e',790,786,700,212]
})
lettering.push(...Object.keys(atlas).filter(k=>['letters2a','letters2b','letters2d','letters2e'].includes(atlas[k][0]))
  .map(k=>k))
sheets.house=[1250,1258]
sheets.house2=[1619,972]
for(let i=0;i<35;i++){
 const x=i<20?[0,258,503,748,992,1250]:[0,325,649,972,1295,1619]
 const y=i<20?[0,314,629,930,1258]:[0,324,648,972]
 const j=i%5,k=Math.floor((i<20?i:i-20)/5)
 atlas['card'+(60+i)]=[i<20?'house':'house2',x[j]+2,y[k]+2,x[j+1]-x[j]-4,y[k+1]-y[k]-4]
}
sheets.road=[971,1619]
atlas.story5=['road',6,6,959,574]
atlas.story6=['road',6,591,959,546]
atlas.story7=['road',6,1148,959,462]
sheets.sides=[1374,1145]
for(let i=0;i<30;i++){
 const y=[0,243,476,714,927,1145],j=Math.floor(i/6)
 atlas[i<23?'card'+(95+i):['crown','stone0','stone1','stone2','check','heart','bolt'][i-23]]=['sides',i%6*229+4,y[j]+4,221,y[j+1]-y[j]-8]
}
Object.assign(sheets,{cwLogo:[2172,724],cwRooms:[965,1629],cwVillains:[2172,724],cwCards:[1619,971],cwCaptain:[1374,1145],cwVault:[1672,940]})
Object.assign(atlas,{
 boss7:['cwVillains',0,0,707,723],boss8:['cwVillains',719,0,708,723],boss9:['cwVillains',1430,0,742,723],boss10:['cwCaptain',0,0,1374,1145],
 broadcast:['cwRooms',0,0,965,536],arctic:['cwRooms',0,544,965,536],rental:['cwRooms',0,1089,965,538],vault:['cwVault',0,0,1672,632]
})
;[[0,365,668,958,1286,1619],[0,354,668,966,1283,1619],[0,349,655,974,1287,1619],[0,339,671,1003,1335,1672]].forEach((x,row)=>{
 let y=[0,352,656,645][row],end=[345,648,969,936][row]
 for(let i=0;i<5;i++)atlas['card'+(118+row*5+i)]=[row===3?'cwVault':'cwCards',x[i]+4,y+2,x[i+1]-x[i]-8,end-y-4]
})

for(const [sceneName,edge] of Object.entries({broadcast:259,arctic:262,rental:264,vault:369})){
 const [file,x,y,w,h]=atlas[sceneName]
 atlas[sceneName+'Wall']=[file,x,y,w,edge]
 atlas[sceneName+'Desk']=[file,x,y+edge,w,h-edge]
}
