/* All personal data stays in this local document. No network requests. */
'use strict';
const treeData = JSON.parse(document.getElementById('tree-data').textContent);
const ui = JSON.parse(document.getElementById('tree-copy').textContent);
const $ = (id) => document.getElementById(id);
const drawnRelationships = treeData.relationships.filter((edge) => edge.status !== 'contradicted');
const people = new Map(treeData.people.map((person) => [person.id, person]));
const viewport = $('viewport');
const surface = $('surface');
const svg = $('tree');
const ns = 'http://www.w3.org/2000/svg';
const textMeasure = document.createElement('canvas').getContext('2d');
const cardW = treeData.cardWidth;
// Карточка ниже, чем в данных сборщика: строки ряда берутся из treeData, высоту задаёт атлас.
const cardH = 76;
const CARD_FONT = "600 15px 'Golos Text', Arial, sans-serif";
const FAN_RINGS = [96, 96, 92, 84, 78];
let scale = 1;
let fanSelectedId = null;
let selectedId = null;
let activeBranch = 'all';
let focusOrigin = null;
let drag = null;
let rootId = treeData.people[0]?.id;
let activeSection = 'tree';
let activeView = 'all';
let viewFocusId = rootId;
let visibleIds = new Set(people.keys());
let currentPath = null;
let diagram = null;


const BADGE_STYLE = `
  .badge circle{fill:#fffdf6;stroke:#105553;stroke-width:1.3}
  .badge path{fill:none;stroke:#073f40;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
  .badge.single circle{stroke:#315a73}.badge.single path{stroke:#315a73}
  .badge.hypothesis circle{stroke:#b43d25;stroke-dasharray:2.6 2}
  .badge text{font:600 13px 'Golos Text',Arial,sans-serif;fill:#9f3f25}
`;
const SVG_STYLE = BADGE_STYLE + `
  .gen-band{fill:#f2f5ef}.gen-label{font:500 17px 'IBM Plex Mono',monospace;fill:#b43d25}
  .graph-section{font:600 13px 'Golos Text',Arial,sans-serif;fill:#105553}
  .person{cursor:pointer;outline:none}.person .card{fill:#fffdf6;stroke:#cbd7ca;stroke-width:1.2}
  .person:hover .card,.person:focus-visible .card{fill:#e6eee5;stroke:#105553;stroke-width:1.6}
  .person:focus-visible .card{stroke:#2254ae;stroke-width:2.4}
  .person.related .card{stroke:#105553;stroke-width:1.6}
  .person.search-hit .card{stroke:#2254ae;stroke-width:2.4}
  .person.root .card{fill:#073f40;stroke:#073f40}.person.root .card-name{fill:#fffdf6}.person.root .card-life{fill:#cee2df}
  .person.selected .card{fill:#ffcc70;stroke:#b43d25;stroke-width:2}.person.selected .card-name{fill:#102f30}.person.selected .card-life{fill:#2a4847}
  .card-name{font:600 15px 'Golos Text',Arial,sans-serif;fill:#102f30}
  .card-life{font:500 12px 'IBM Plex Mono',monospace;fill:#496563}
  .provisional-mark{fill:#b43d25}
  .edge{cursor:pointer;outline:none}.edge-line{fill:none;stroke:#496563;stroke-width:1.8}
  .edge-underlay{fill:none;stroke:#faf9f1;stroke-width:7}.edge-hit{fill:none;stroke:transparent;stroke-width:15}
  .edge.document .edge-line{stroke:#105553;stroke-width:2}.edge.hypothesis .edge-line{stroke:#b43d25;stroke-dasharray:6 5}
  .edge.spouse.document .edge-underlay{stroke:#105553;stroke-width:6.5}.edge.spouse.document .edge-line{stroke:#faf9f1;stroke-width:2}
  .edge.spiritual .edge-line,.edge.godparent .edge-line{stroke:#665177;stroke-dasharray:2 5}.edge.unplaced .edge-line{stroke:#496563;stroke-dasharray:2 6}
  .edge.step .edge-line{stroke-dasharray:5 5}.edge.active .edge-line,.edge:focus-visible .edge-line,.edge:hover .edge-line{stroke-width:3.2}
  .edge.spouse.document.active .edge-underlay,.edge.spouse.document:hover .edge-underlay{stroke-width:8}
  .edge-label{font:500 12px 'Golos Text',Arial,sans-serif;fill:#496563;pointer-events:none}
  .edge-caption{cursor:pointer;outline:none}.edge-caption rect{fill:#faf9f1}
  .edge-caption:focus-visible rect,.edge-caption:hover rect{stroke:#105553;stroke-width:1.5}
  .edge-caption.hypothesis .edge-label{fill:#b43d25}.edge-caption.spiritual .edge-label{fill:#665177}
  .view-hidden,.is-filtered{display:none}
`;
const FAN_STYLE = BADGE_STYLE + `
  .fan-base{fill:#fffdf6;opacity:.94}.fan-medal{fill:#faf9f1;stroke:#fffdf6;stroke-width:8}
  .fan-tick{fill:none;stroke:#105553;stroke-width:1;opacity:.5}.fan-tick.strong{stroke-width:1.8;opacity:.9}
  .fan-sector{outline:none}.fan-cell{stroke:#fffdf6;stroke-width:3;cursor:pointer}
  .fan-sector.confirmed .fan-cell{fill:#8cc6b1}.fan-sector.single .fan-cell{fill:#d5e4bc}.fan-sector.deep.single .fan-cell{fill:#dceacd}
  .fan-sector.hypothesis .fan-cell{fill:#f8d8b6;stroke:#b43d25;stroke-width:1.6;stroke-dasharray:5 4}
  .fan-sector.empty .fan-cell{fill:#f2f3ea;cursor:default}
  .fan-sector.g1:not(.empty) .fan-cell{fill:#073f40}
  .fan-sector:not(.empty):hover .fan-cell,.fan-sector:focus-visible .fan-cell{stroke:#105553;stroke-width:2.5;stroke-dasharray:none}
  .fan-sector:focus-visible .fan-cell{stroke:#2254ae;stroke-width:3}
  #fan .fan-sector.selected .fan-cell{fill:#ffcd73;stroke:#b43d25;stroke-width:2;stroke-dasharray:none}
  .fan-name{font-family:Literata,Georgia,serif;font-weight:600;fill:#102f30;pointer-events:none}
  .fan-life{font:500 12px 'IBM Plex Mono',monospace;fill:#2a4847;pointer-events:none}
  .fan-sector.small .fan-life{font-size:10px}
  .fan-sector.g1 .fan-name{fill:#fffdf6}.fan-sector.g1 .fan-life{fill:#e2eee2}
  .fan-sector.selected .fan-name{fill:#102f30}.fan-sector.selected .fan-life{fill:#2a4847}
  .fan-unknown{fill:#faf9f1;stroke:#9ab0a7;stroke-width:1.2}.fan-q{font:500 18px 'Golos Text',Arial,sans-serif;fill:#496563}
  .fan-sector .badge{pointer-events:none}
`;
$('svg-styles').textContent = SVG_STYLE;
const BADGE_ICON = {confirmed: 'M-6.5 .6l2.6 2.6 5.4-5.6M-.9 3.2l.6.6 5.6-5.8', single: 'M-3.6-5h4.6l2.6 2.6V5h-7.2zM-1.6-.3h3.2M-1.6 2.3h3.2'};
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];

function evidenceOf(edge) {
  if (!edge) return 'none';
  if (edge.status === 'hypothesis' || edge.status === 'contradicted') return edge.status;
  return /corroborated/.test(edge.evidenceStatus || '') ? 'confirmed' : 'single';
}

function svgBadge(kind, x, y, size = 1) {
  const group = element('g', {class: 'badge ' + kind, transform: `translate(${x} ${y}) scale(${size})`});
  group.append(element('circle', {r: 10}));
  if (kind === 'hypothesis') group.append(element('text', {y: 4.6, 'text-anchor': 'middle'}, '?'));
  else if (BADGE_ICON[kind]) group.append(element('path', {d: BADGE_ICON[kind]}));
  return group;
}

function htmlBadge(kind) {
  const mark = htmlElement('i', 'badge ' + kind); mark.setAttribute('aria-hidden', 'true');
  const wrapper = htmlElement('span', 'badge-wrap'); wrapper.append(mark);
  if (ui[kind]) wrapper.append(htmlElement('span', 'sr-only', ui[kind]));
  return wrapper;
}

function element(tag, attributes = {}, text = null) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== null) node.textContent = text;
  return node;
}

function htmlElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function fullName(person) {
  if (!person) return '';
  return [person.surname, person.name, person.patronymic].filter(Boolean).join(' ');
}

function countLabel(count, forms) {
  const last = count % 10, lastTwo = count % 100;
  return `${count} ${forms[last === 1 && lastTwo !== 11 ? 0 : last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14) ? 1 : 2]}`;
}

function normalize(value) {
  return value.normalize('NFKC').toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

function wrap(value, limit = treeData.cardWidth - 28, font = CARD_FONT) {
  textMeasure.font = font;
  const lines = [''];
  for (const word of value.split(/\s+/)) {
    const chunks = [''];
    for (const char of word) {
      const last = chunks.length - 1;
      if (chunks[last] && textMeasure.measureText(chunks[last] + char).width > limit) chunks.push(char);
      else chunks[last] += char;
    }
    for (const chunk of chunks) {
      const last = lines.length - 1;
      const candidate = lines[last] ? lines[last] + ' ' + chunk : chunk;
      if (lines[last] && textMeasure.measureText(candidate).width > limit) lines.push(chunk);
      else lines[last] = candidate;
    }
  }
  return lines;
}

function generationDepth(id, seen = new Set()) {
  if (seen.has(id)) return 0;
  const parents = drawnRelationships.filter((edge) => edge.kind === 'parent' && edge.to === id);
  return 1 + Math.max(0, ...parents.map((edge) => generationDepth(edge.from, new Set([...seen, id]))));
}

function initializeCopy() {
  ui.dataDate = ui.dataDate.replace('{date}', new Date(`${treeData.updated}T00:00:00`).toLocaleDateString('ru-RU', {day:'numeric',month:'long',year:'numeric'}));
  document.querySelectorAll('[data-copy]').forEach((node) => { node.textContent = ui[node.dataset.copy]; });
  document.querySelectorAll('[data-label]').forEach((node) => { node.setAttribute('aria-label', ui[node.dataset.label]); });
  document.querySelectorAll('[data-placeholder]').forEach((node) => { node.placeholder = ui[node.dataset.placeholder]; });
  $('data-date').textContent = ui.dataDate;
  const generations = Math.max(0, ...treeData.people.map((person) => generationDepth(person.id)));
  $('summary').textContent = `${countLabel(people.size, ui.peopleForms)}, ${countLabel(generations, ui.generationForms)}`;
  $('fan-summary').textContent = `${countLabel(people.size, ui.peopleForms)} · ${countLabel(generations, ui.generationForms)}`;
  const [first, ...rest] = (treeData.familyTitle || ui.title).split(/\s+(?=и\s)/);
  $('fan-title').replaceChildren(htmlElement('span', null, first), ...rest.map((part) => htmlElement('em', null, part)));
  $('root-name').textContent = fullName(people.get(rootId));
  for (const [id, label] of Object.entries(treeData.branches)) {
    const option = htmlElement('option', null, label); option.value = id; $('branch').append(option);
  }
  if (!people.size) document.querySelectorAll('[data-view],#root-person,#center-me,#mobile-view').forEach((node) => { node.disabled = true; });
  for (const person of [...people.values()].sort((a,b)=>fullName(a).localeCompare(fullName(b),'ru'))) {
    for (const id of ['path-from','path-to']) { const option=htmlElement('option',null,fullName(person)); option.value=person.id; $(id).append(option); }
  }
}

function layoutDiagram(data) {
  if(!data.people.length)return {positions:new Map(),routes:new Map(),sections:[],width:data.width,height:data.height};
  const rows=[...new Set(data.people.map((p)=>p.y))].sort((a,b)=>a-b);
  const originals=new Map(data.people.map((p)=>[p.id,p]));
  const lanes=rows.map(()=>[]),entries=new Map(),ports=new Map();
  const w=data.cardWidth,h=data.cardHeight,pitch=56;
  let width=data.width;
  for(const edge of data.relationships){
    const a=originals.get(edge.from),b=originals.get(edge.to);
    const direct=['spouse','partner'].includes(edge.kind)&&a.y===b.y&&Math.abs(a.x-b.x)<=w+60;
    const entry={edge,direct,gap:rows.indexOf(Math.min(a.y,b.y))};entries.set(edge.id,entry);
    if(direct)continue;
    for(const [node,other] of [[a,b],[b,a]]){
      const side=other.y<node.y?'top':'bottom',key=node.id+':'+side;
      if(!ports.has(key))ports.set(key,[]);
      ports.get(key).push({edge:edge.id,otherX:other.x});
    }
  }
  for(const list of ports.values())list.sort((a,b)=>a.otherX-b.otherX||a.edge.localeCompare(b.edge));
  const routed=[...entries.values()].filter((e)=>!e.direct).sort((a,b)=>{
    const left=(e)=>Math.min(originals.get(e.edge.from).x,originals.get(e.edge.to).x);
    return left(a)-left(b)||a.edge.id.localeCompare(b.edge.id);
  });
  for(const entry of routed){
    const a=originals.get(entry.edge.from),b=originals.get(entry.edge.to);
    const interval=[Math.min(a.x,b.x)-12,Math.max(a.x,b.x)+w+12];
    const rowLanes=lanes[entry.gap];let lane=rowLanes.findIndex((items)=>items.every(([left,right])=>interval[1]<left||interval[0]>right));
    if(lane<0){lane=rowLanes.length;rowLanes.push([]);}
    rowLanes[lane].push(interval);entry.lane=lane;
  }
  const rowY=[rows[0]];
  for(let i=1;i<rows.length;i++)rowY[i]=rowY[i-1]+h+Math.max(152,lanes[i-1].length*pitch+60);
  const positions=new Map(data.people.map((p)=>[p.id,{x:p.x,y:rowY[rows.indexOf(p.y)]}]));
  const verticals=[],routes=new Map();
  function port(node,other,entry){
    const side=other.y<node.y?'top':'bottom',list=ports.get(node.id+':'+side);
    const index=list.findIndex((item)=>item.edge===entry.edge.id),position=positions.get(node.id);
    const desired=node.x+12+(index+1)*(w-24)/(list.length+1);
    const y=position.y+(side==='bottom'?h:0),rail=rowY[entry.gap]+h+36+entry.lane*pitch;
    const top=Math.min(y,rail),bottom=Math.max(y,rail);
    for(let step=0;step<=w;step+=12)for(const shift of step?[step,-step]:[0]){
      const x=desired+shift;if(x<node.x+12||x>node.x+w-12)continue;
      const blocked=verticals.some((v)=>Math.abs(v.x-x)<10&&Math.max(top,v.top)<Math.min(bottom,v.bottom)-.1)||data.people.some((p)=>{
        if(p.id===node.id)return false;const q=positions.get(p.id);
        return x>q.x-4&&x<q.x+w+4&&top<q.y+h-1&&bottom>q.y+1;
      });
      if(!blocked){verticals.push({x,top,bottom});return [x,y];}
    }
    return null;
  }
  for(const entry of routed){
    const a=originals.get(entry.edge.from),b=originals.get(entry.edge.to);
    const checkpoint=verticals.length;
    const start=port(a,b,entry),end=port(b,a,entry),rail=rowY[entry.gap]+h+36+entry.lane*pitch;
    if(start&&end){routes.set(entry.edge.id,{points:[start,[start[0],rail],[end[0],rail],end],rail});continue;}
    // A link across a filled row needs a channel outside the cards.
    verticals.length=checkpoint;
    const A=positions.get(a.id),B=positions.get(b.id),aTop=b.y<a.y,bTop=a.y<b.y;
    const ax=A.x+w/2,bx=B.x+w/2,ay=A.y+(aTop?0:h),by=B.y+(bTop?0:h);
    const aRail=ay+(aTop?-16:16),bRail=by+(bTop?-16:16),outside=width+32;width=outside+32;
    const points=[[ax,ay],[ax,aRail],[outside,aRail],[outside,bRail],[bx,bRail],[bx,by]];
    for(let i=1;i<points.length;i++)if(points[i-1][0]===points[i][0])verticals.push({x:points[i][0],top:Math.min(points[i-1][1],points[i][1]),bottom:Math.max(points[i-1][1],points[i][1])});
    routes.set(entry.edge.id,{points,rail:aRail});
  }
  for(const entry of entries.values())if(entry.direct){
    const a=positions.get(entry.edge.from),b=positions.get(entry.edge.to),left=a.x<b.x?a:b,right=a.x<b.x?b:a;
    routes.set(entry.edge.id,{points:[[left.x+w,left.y+h/2],[right.x,right.y+h/2]]});
  }
  const sections=data.sections.map((section)=>{
    const index=rows.findIndex((y)=>y>=section.y);
    return {...section,y:rowY[index<0?rows.length-1:index]-24};
  });
  return {positions,routes,sections,width,height:rowY.at(-1)+h+Math.max(100,lanes.at(-1).length*pitch+60)};
}

function edgePath(edge) {
  return diagram.routes.get(edge.id).points.map(([x,y],i)=>`${i?'L':'M'}${x},${y}`).join(' ');
}

function placeDiagramLabels() {
  const occupied=[],segments=[];
  for(const route of diagram.routes.values())for(let i=1;i<route.points.length;i++)segments.push([route.points[i-1],route.points[i]]);
  const cards=[...diagram.positions.values()].map((p)=>({x:p.x-8,y:p.y-8,width:cardW+16,height:cardH+16}));
  const overlaps=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
  const clear=(box)=>!cards.some((card)=>overlaps(box,card))&&!occupied.some((other)=>overlaps(box,{x:other.x-6,y:other.y-6,width:other.width+12,height:other.height+12}))&&!segments.some(([[x1,y1],[x2,y2]])=>{
    if(Math.abs(x1-x2)<.1)return x1>box.x-4&&x1<box.x+box.width+4&&Math.min(y1,y2)<box.y+box.height+4&&Math.max(y1,y2)>box.y-4;
    return y1>box.y-4&&y1<box.y+box.height+4&&Math.min(x1,x2)<box.x+box.width+4&&Math.max(x1,x2)>box.x-4;
  });
  function place(text,font,size,idealX,ys,left,right){
    const lines=wrap(text,Math.max(80,Math.min(240,right-left-20)),font);textMeasure.font=font;
    const metrics=lines.map((line)=>textMeasure.measureText(line));
    const ascent=Math.max(...metrics.map((m)=>m.fontBoundingBoxAscent||m.actualBoundingBoxAscent||size));
    const descent=Math.max(3,...metrics.map((m)=>m.fontBoundingBoxDescent||m.actualBoundingBoxDescent||3));
    const lineHeight=Math.max(size+3,ascent+descent);
    const width=Math.max(...metrics.map((m)=>m.width))+12,height=ascent+descent+(lines.length-1)*lineHeight+8;
    const xs=[];for(let x=Math.max(8,left);x+width<=Math.min(diagram.width-8,right);x+=12)xs.push(x);
    xs.push(Math.max(left+8,Math.min(idealX,right-width-8)));
    const candidates=ys.flatMap((y)=>xs.map((x)=>({x,y:y-height,width,height}))).sort((a,b)=>Math.abs(a.x-idealX)+2*Math.abs(a.y-(ys[0]-height))-Math.abs(b.x-idealX)-2*Math.abs(b.y-(ys[0]-height)));
    const box=candidates.find((candidate)=>candidate.y>=8&&candidate.y+height<diagram.height&&clear(candidate));
    if(!box&&(left>8||right<diagram.width-8))return place(text,font,size,idealX,ys,8,diagram.width-8);
    if(!box)throw new Error('No clear caption position: '+text);
    occupied.push(box);return {...box,lines,size,ascent,lineHeight};
  }
  function draw(parent,box,className){
    parent.append(element('rect',{x:box.x,y:box.y,width:box.width,height:box.height,rx:3,fill:'#faf9f1'}));
    const label=element('text',{x:box.x+6,y:box.y+box.ascent+4,class:className});
    box.lines.forEach((line,i)=>label.append(element('tspan',{x:box.x+6,dy:i?box.lineHeight:0},line+(i<box.lines.length-1?' ':''))));parent.append(label);
  }
  for(const section of diagram.sections){
    const text=section.text.toLocaleUpperCase('ru');
    const box=place(text,"600 13px 'Golos Text', Arial, sans-serif",13,section.x,[section.y,section.y-28,section.y-56,section.y-84],8,diagram.width-8);
    const group=element('g',{'data-section-label':section.text});draw(group,box,'graph-section');$('sections').append(group);
  }
  for(const edge of drawnRelationships){
    const caption=edge.kind==='sibling'?ui.siblingLine:edge.kind==='unplaced'?(edge.label??ui.unplacedLine):edge.kind==='step'?ui.stepLine:null;
    if(!caption)continue;
    const route=diagram.routes.get(edge.id),left=Math.min(route.points[1][0],route.points[2][0]),right=Math.max(route.points[1][0],route.points[2][0]);
    const ideal=edge.labelX??(left+right)/2;
    const box=place(caption,"500 12px 'Golos Text', Arial, sans-serif",12,ideal-90,[route.rail-8,route.rail+46],left+6,right-6);
    const group=element('g',{id:'label-'+edge.id,class:'edge-caption '+edge.status,'data-edge-label':edge.id,role:'button',tabindex:0,'aria-label':caption});draw(group,box,'edge-label');
    group.addEventListener('click',()=>showRelationship(edge));group.addEventListener('keydown',(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();showRelationship(edge);}});
    $('edge-labels').append(group);
  }
}

function renderGraph() {
  diagram=layoutDiagram({...treeData,cardHeight:cardH,relationships:drawnRelationships});
  if(!$('edge-labels'))svg.insertBefore(element('g',{id:'edge-labels'}),$('nodes'));
  svg.insertBefore($('sections'),$('edge-labels'));
  svg.setAttribute('viewBox', `0 0 ${diagram.width} ${diagram.height}`);
  svg.querySelector(':scope > rect')?.remove();
  svg.insertBefore(element('rect', {x:0,y:0,width:diagram.width,height:diagram.height,fill:'#faf9f1'}),svg.firstChild);
  for (const id of ['bands','sections','edge-labels','edges','nodes']) $(id).replaceChildren();
  const rows=new Map();
  for(const person of treeData.people){const y=diagram.positions.get(person.id).y;if(!rows.has(y))rows.set(y,new Set());if(person.generation)rows.get(y).add(person.generation);}
  [...rows.keys()].sort((a,b)=>a-b).forEach((y,index)=>{
    if(index%2===0)$('bands').append(element('rect',{x:0,y:y-28,width:diagram.width,height:cardH+56,class:'gen-band'}));
    // Номер поколения ставим, только если в ряду нет людей из разных поколений.
    const generations=rows.get(y);if(generations.size===1)$('bands').append(element('text',{x:20,y:y+cardH/2+6,class:'gen-label'},ROMAN[[...generations][0]-1]??''));
  });
  for (const edge of drawnRelationships) {
    const title=`${ui.relationNames[edge.kind]}: ${fullName(people.get(edge.from))}, ${fullName(people.get(edge.to))}. ${ui[edge.status]}`;
    const group=element('g',{class:`edge ${edge.status} ${edge.kind}`,'data-edge':edge.id,role:'button',tabindex:'0','aria-label':title});
    group.append(element('title',{},title+(edge.note?'. '+edge.note:'')));
    for (const className of ['edge-underlay','edge-line','edge-hit']) group.append(element('path',{d:edgePath(edge),class:className}));
    if(edge.kind==='parent'||edge.kind==='spouse'){const points=diagram.routes.get(edge.id).points,[x1,y1]=points.at(-2),[x2,y2]=points.at(-1);group.append(svgBadge(evidenceOf(edge),(x1+x2)/2,(y1+y2)/2,.9));}
    group.addEventListener('click',()=>showRelationship(edge));
    group.addEventListener('keydown',(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();showRelationship(edge);}});
    $('edges').append(group);
  }
  for (const person of treeData.people) {
    const isRoot=person.id===rootId;
    const position=diagram.positions.get(person.id);
    const group=element('g',{class:'person'+(isRoot?' root':''),'data-id':person.id,'data-family':person.family,transform:`translate(${position.x} ${position.y})`,role:'button',tabindex:'0','aria-label':`${fullName(person)}. ${person.role}. ${person.life}`});
    group.append(element('title',{},fullName(person)+'. '+person.role));
    group.append(element('rect',{width:cardW,height:cardH,rx:10,class:'card'}));
    const all=wrap([person.name,person.patronymic,person.surname].filter(Boolean).join(' ')),lines=all.slice(0,2);
    if(all.length>2)lines[1]=lines[1].replace(/.$/,'…');
    const top=person.life?(lines.length>1?24:31):(lines.length>1?33:43);
    lines.forEach((line,index)=>group.append(element('text',{x:cardW/2,y:top+index*19,class:'card-name','text-anchor':'middle'},line)));
    if(person.life)group.append(element('text',{x:cardW/2,y:top+(lines.length-1)*19+23,class:'card-life','text-anchor':'middle'},person.life));
    if(person.provisional)group.append(element('path',{d:`M${cardW-20} 9 l6 11 h-12 Z`,class:'provisional-mark'}));
    group.addEventListener('click',()=>showPerson(person.id));
    group.addEventListener('keydown',(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();showPerson(person.id);}});
    $('nodes').append(group);
  }
  placeDiagramLabels();
}

function parentsOf(id) {
  return drawnRelationships.filter((edge)=>edge.kind==='parent'&&edge.to===id&&($('show-hypotheses').checked||edge.status!=='hypothesis'))
    .sort((a,b)=>(a.status==='hypothesis')-(b.status==='hypothesis')||a.from.localeCompare(b.from)).slice(0,2);
}

function fanLevels(root) {
  // Слот: {id, edge} — известный предок, {} — родитель не установлен, null — ветвь выше неизвестна.
  const levels=[[{id:root}]];
  for(let g=1;g<=FAN_RINGS.length;g++){
    const row=levels[g-1].flatMap((slot)=>{if(!slot?.id)return [null,null];const edges=parentsOf(slot.id);return [0,1].map((i)=>edges[i]?{id:edges[i].from,edge:edges[i]}:{});});
    if(!row.some((slot)=>slot?.id))break;
    levels.push(row);
  }
  return levels;
}

function renderFan() {
  const fan=$('fan'),levels=fanLevels(rootId),depth=levels.length-1,radii=[92];
  FAN_RINGS.slice(0,depth).forEach((width)=>radii.push(radii.at(-1)+width));
  const R=radii.at(-1),pad=34,cx=R+pad,cy=R+pad,W=2*cx,H=Math.round(cy+Math.max(R*.81+pad,radii[0]+150));
  fan.replaceChildren(element('style',{},FAN_STYLE));fan.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const stage=$('fan-stage');stage.style.aspectRatio=`${W} / ${H}`;stage.style.setProperty('--fan-ratio',W/H);
  const point=(angle,r)=>[cx+r*Math.sin(angle*Math.PI/180),cy-r*Math.cos(angle*Math.PI/180)];
  const at=(angle,r)=>point(angle,r).map((v)=>v.toFixed(1)).join(' ');
  const sector=(a0,a1,r0,r1)=>{const large=a1-a0>180?1:0;return `M${at(a0,r1)}A${r1} ${r1} 0 ${large} 1 ${at(a1,r1)}L${at(a1,r0)}A${r0} ${r0} 0 ${large} 0 ${at(a0,r0)}Z`;};
  fan.append(element('circle',{cx,cy,r:R+10,class:'fan-base'}));
  let fine='',strong='';
  for(let i=0;i<=144;i++){const a=-144+i*2,big=i%18===0,segment=`M${at(a,R+(big?14:20))}L${at(a,R+(big?30:i%3===0?27:25))}`;if(big)strong+=segment;else fine+=segment;}
  fan.append(element('path',{d:fine,class:'fan-tick'}),element('path',{d:strong,class:'fan-tick strong'}));
  const counts={confirmed:0,single:0,hypothesis:0};
  levels.forEach((row,g)=>{if(!g)return;
    const span=288/row.length,r0=radii[g-1],r1=radii[g],rm=(r0+r1)/2,small=g>3;
    row.forEach((slot,index)=>{
      const a0=-144+index*span,a1=a0+span,mid=(a0+a1)/2,person=slot?.id&&people.get(slot.id),kind=person?evidenceOf(slot.edge):'empty';
      const group=element('g',{class:`fan-sector g${g} ${kind}${g>2?' deep':''}${small?' small':''}`});
      group.append(element('path',{d:sector(a0,a1,r0,r1),class:'fan-cell'}));
      const [x,y]=point(mid,rm);
      if(!person){
        if(slot)group.append(element('title',{},ui.unknownAncestor),element('circle',{cx:x,cy:y,r:Math.min(17,span*rm/360),class:'fan-unknown'}),element('text',{x,y:y+6,'text-anchor':'middle',class:'fan-q'},'?'));
        fan.append(group);return;
      }
      counts[kind]=(counts[kind]||0)+1;
      const across=small?(r1-r0)-12:Math.min(132,2*rm*Math.sin(Math.min(span,170)*Math.PI/360)-16,(r1-r0)/Math.max(.35,Math.abs(Math.sin(mid*Math.PI/180)))-14);
      // Длинное слово не режем по буквам, пока его можно уместить меньшим кеглем.
      let size=small?11:g>1?14:16;
      const longest=Math.max(...fullName(person).split(/\s+/).map((word)=>{textMeasure.font=`600 ${size}px Literata, Georgia, serif`;return textMeasure.measureText(word).width;}));
      if(longest>across)size=Math.max(small?9:11,Math.floor(size*across/longest));
      const all=wrap(fullName(person),across,`600 ${size}px Literata, Georgia, serif`),limit=small?2:3,lines=all.slice(0,limit);
      if(all.length>limit)lines[limit-1]=lines[limit-1].replace(/.$/,'…');
      const lineHeight=small?12:g>1?17:19,total=lines.length*lineHeight+(person.life?(small?12:17):0);
      // Внешние кольца узкие: подписи идут вдоль радиуса, на левой половине разворачиваются, чтобы не стоять вверх ногами.
      const text=element('g',{transform:small?`translate(${x} ${y}) rotate(${mid<0?mid+90:mid-90})`:`translate(${x} ${y})`});
      lines.forEach((line,i)=>text.append(element('text',{x:0,y:-total/2+(i+1)*lineHeight-3,'text-anchor':'middle',class:'fan-name','font-size':size},line)));
      if(person.life)text.append(element('text',{x:0,y:total/2-3,'text-anchor':'middle',class:'fan-life'},person.life));
      group.append(text);
      const [bx,by]=point(mid,r0);group.append(svgBadge(kind,bx.toFixed(1),by.toFixed(1),small?.8:1.1));
      Object.entries({role:'button',tabindex:0,'data-id':person.id,'aria-label':`${fullName(person)}. ${person.life}. ${ui[kind]}`}).forEach(([key,value])=>group.setAttribute(key,value));
      group.append(element('title',{},`${fullName(person)}${person.life?', '+person.life:''}. ${ui[kind]}`));
      group.addEventListener('click',()=>selectFan(person.id));group.addEventListener('dblclick',()=>showPerson(person.id));
      group.addEventListener('keydown',(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();if(fanSelectedId===person.id)showPerson(person.id);else selectFan(person.id);}});
      fan.append(group);
    });
  });
  fan.append(element('circle',{cx,cy,r:radii[0],class:'fan-medal'}));
  const oak=$('fan-oak').style,inner=radii[0]-10;
  oak.left=`${(cx-inner)/W*100}%`;oak.top=`${(cy-inner)/H*100}%`;oak.width=`${2*inner/W*100}%`;
  $('fan-root').style.top=`${(cy+radii[0]+14)/H*100}%`;
  const root=people.get(rootId);$('fan-root-name').textContent=fullName(root);$('fan-root-life').textContent=root?.life||'';
  $('fan-legend').replaceChildren(...['confirmed','single','hypothesis'].map((kind)=>{const item=htmlElement('li',kind);item.append(htmlBadge(kind),htmlElement('span',null,ui[kind]),htmlElement('b',null,String(counts[kind])));return item;}));
  selectFan(levels.flat().some((slot)=>slot?.id===fanSelectedId)?fanSelectedId:null);
}

function selectFan(id) {
  fanSelectedId=id;
  $('fan').querySelectorAll('.fan-sector[data-id]').forEach((node)=>{node.classList.toggle('selected',node.dataset.id===id);if(node.dataset.id===id)$('fan').insertBefore(node,$('fan').querySelector('.fan-medal'));});
  $('fan-selected').hidden=!id;if(!id)return;
  const person=people.get(id);$('fan-selected-name').textContent=fullName(person);
  $('fan-selected-life').textContent=[person.life,countLabel(person.sources.length,ui.sourceForms)].filter(Boolean).join(' · ');
}

function syncCanvas() {
  const expanded=$('app').classList.contains('profile-expanded'),fan=activeView==='fan';
  $('app').classList.toggle('fan-mode',fan&&!expanded);
  viewport.hidden=expanded||fan;$('fan-view').hidden=expanded||!fan;
}

function renderPeople(query = $('search').value) {
  const list=treeData.people.filter((person)=>matchesPerson(person,query)).sort((a,b)=>fullName(a).localeCompare(fullName(b),'ru'));
  $('people-list').replaceChildren();
  $('list-count').textContent=query.trim()?`${list.length} / ${people.size}`:people.size;
  document.querySelectorAll('.person').forEach((node)=>node.classList.toggle('search-hit',!!query.trim()&&list.some((p)=>p.id===node.dataset.id)));
  for(const person of list){
    const row=htmlElement('button','person-row');row.type='button';row.dataset.person=person.id;row.setAttribute('aria-current',String(selectedId===person.id));
    const label=htmlElement('span');label.append(htmlElement('strong',null,fullName(person)),htmlElement('small',null,person.life));
    const arrow=htmlElement('span','row-arrow','›');arrow.setAttribute('aria-hidden','true');row.append(label,arrow);
    row.addEventListener('click',()=>showPerson(person.id));$('people-list').append(row);
  }
  if(!list.length)$('people-list').append(htmlElement('p','empty-results',ui.noResults));
}

function setScale(value, anchorX = viewport.clientWidth / 2, anchorY = viewport.clientHeight / 2) {
  const newScale = Math.min(1.8, Math.max(.1, value));
  const previousOffset = surfaceOffset();
  const x = (viewport.scrollLeft + anchorX - previousOffset.x) / scale, y = (viewport.scrollTop + anchorY - previousOffset.y) / scale;
  scale = newScale;
  surface.style.width = diagram.width * scale + 'px'; surface.style.height = diagram.height * scale + 'px';
  svg.setAttribute('width', diagram.width * scale); svg.setAttribute('height', diagram.height * scale);
  const offset = surfaceOffset();
  viewport.scrollLeft = x * scale + offset.x - anchorX; viewport.scrollTop = y * scale + offset.y - anchorY;
  $('zoom-value').textContent = Math.round(scale * 100) + '%';
}

function surfaceOffset() {
  return {x:Math.max(0,viewport.clientWidth-diagram.width*scale)/2,y:Math.max(0,viewport.clientHeight-diagram.height*scale)/2};
}

function fitPeople(items) {
  if(viewport.hidden)return;
  if(!items.length){$('map-status').textContent=ui.emptyView;return;}
  items=items.length===people.size
    ? [{x:0,y:0},{x:diagram.width-cardW,y:diagram.height-cardH}]
    : items.map((person)=>diagram.positions.get(person.id));
  const minX=Math.min(...items.map((p)=>p.x))-45,minY=Math.min(...items.map((p)=>p.y))-65;
  const maxX=Math.max(...items.map((p)=>p.x+cardW))+45,maxY=Math.max(...items.map((p)=>p.y+cardH))+65;
  const nextScale=Math.min((viewport.clientWidth-24)/(maxX-minX),(viewport.clientHeight-90)/(maxY-minY),1);
  setScale(nextScale,0,0);
  const offset=surfaceOffset();
  viewport.scrollLeft=Math.max(0,minX*scale+offset.x-(viewport.clientWidth-(maxX-minX)*scale)/2);
  viewport.scrollTop=Math.max(0,minY*scale+offset.y-(viewport.clientHeight-(maxY-minY)*scale)/2);
}

function centerPerson(person) {
  if(!person||viewport.hidden)return;
  const position=diagram.positions.get(person.id);
  setScale(Math.max(scale,.9));
  const offset=surfaceOffset();
  viewport.scrollLeft=(position.x+cardW/2)*scale+offset.x-viewport.clientWidth/2;
  viewport.scrollTop=(position.y+cardH/2)*scale+offset.y-viewport.clientHeight/2;
}

function highlight(id) {
  const relatives = new Set(drawnRelationships.filter((e) => e.from === id || e.to === id).flatMap((e) => [e.from,e.to]));
  document.querySelectorAll('.person').forEach((node) => { node.classList.toggle('selected',node.dataset.id === id); node.classList.toggle('related',node.dataset.id !== id && relatives.has(node.dataset.id)); });
  document.querySelectorAll('.edge').forEach((node) => { const edge=treeData.relationships.find((e) => e.id === node.dataset.edge); node.classList.toggle('active',edge.from === id || edge.to === id); });
  document.querySelectorAll('[data-person]').forEach((row) => row.setAttribute('aria-current',String(row.dataset.person === id)));
}

function appendLinkedText(container, text) {
  const pattern = /https?:\/\/[^\s<>]+/g;
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    container.append(document.createTextNode(text.slice(start,match.index)));
    const raw = match[0], url = raw.replace(/[.,;]+$/,'');
    const link = htmlElement('a',null,url); link.href=url; link.target='_blank'; link.rel='noopener noreferrer'; link.referrerPolicy='no-referrer';
    container.append(link, document.createTextNode(raw.slice(url.length))); start=match.index+raw.length;
  }
  container.append(document.createTextNode(text.slice(start)));
}

function relationshipLabel(edge, id) {
  if (edge.kind === 'parent') return edge.from === id ? ui.parentFrom : ui.parentTo;
  if (edge.kind === 'godparent') return edge.from === id ? ui.godparentFrom : ui.godparentTo;
  if (edge.kind === 'step') return edge.from === id ? ui.stepFrom : ui.stepTo;
  return ui[edge.kind === 'unplaced' ? 'unplacedRelation' : edge.kind];
}

function relativeButton(person, label, edge) {
  const button=htmlElement('button','relative-button'); button.type='button';
  const arrow=htmlElement('span','row-arrow','›'); arrow.setAttribute('aria-hidden','true');
  button.append(htmlElement('strong',null,fullName(person)),htmlElement('span','relative-label',label),edge?htmlBadge(evidenceOf(edge)):htmlElement('span'),arrow);
  button.addEventListener('click',()=>showPerson(person.id)); return button;
}

function openDetail() {
  $('app').classList.add('has-detail');
  $('detail-panel').hidden=false;
  $('back').disabled=false;
  const title=$('detail-title');title.tabIndex=-1;title.focus({preventScroll:true});
}

function showPerson(id) {
  if (!people.has(id)) return;
  focusOrigin=document.activeElement;selectedId=id;
  setSection('tree');togglePeople(false);$('map-caption').hidden=true;
  if(!visibleIds.has(id)){activeView='all';activeBranch='all';$('branch').value='all';applyView();}
  const person=people.get(id),content=$('detail-content');content.replaceChildren();
  $('panel-kicker').textContent=id===rootId?ui.rootShort:ui.personCard;
  const title=htmlElement('h2',null,fullName(person));title.id='detail-title';content.append(title,htmlElement('div','detail-life',person.life),htmlElement('div','detail-role',person.role));
  if(person.provisional)content.append(htmlElement('p','detail-notice',ui.provisionalNotice));
  const actions=htmlElement('div','profile-actions');
  const full=htmlElement('button','primary-button',ui.fullProfile);full.addEventListener('click',()=>{const expanded=!$('app').classList.contains('profile-expanded');$('app').classList.toggle('profile-expanded',expanded);syncCanvas();full.textContent=expanded?ui.onTree:ui.fullProfile;if(!expanded)requestAnimationFrame(()=>centerPerson(person));});
  const root=htmlElement('button','secondary-button',ui.makeRoot);root.addEventListener('click',()=>{rootId=id;viewFocusId=id;$('root-name').textContent=fullName(person);renderGraph();applyView();highlight(id);renderPeople();$('panel-kicker').textContent=ui.rootShort;$('map-status').textContent=ui.rootChanged;});
  actions.append(full,root);content.append(actions);
  const tabs=htmlElement('nav','profile-tabs');tabs.setAttribute('aria-label',ui.profileSections);content.append(tabs);
  const blocks=[];
  for(const [key,label] of [['overview',ui.profileOverview],['events',ui.events],['family',ui.relations],['sources',ui.sources]]){
    const button=htmlElement('button',null,label);button.setAttribute('aria-pressed',String(key==='overview'));
    const block=htmlElement('section','profile-block');block.dataset.profileSection=key;block.hidden=key!=='overview';blocks.push(block);
    button.addEventListener('click',()=>{tabs.querySelectorAll('button').forEach((b)=>b.setAttribute('aria-pressed',String(b===button)));blocks.forEach((b)=>b.hidden=b!==block);});tabs.append(button);content.append(block);
  }
  const [overview,events,family,sourcesBlock]=blocks;
  const info=htmlElement('dl');
  for(const [key,value] of [['birthSurname',person.birth_surname],['aliases',(person.aliases||[]).join(', ')],['oldStyleBirth',person.birth_old_style]])if(value)info.append(htmlElement('dt',null,ui[key]),htmlElement('dd',null,value));
  overview.append(info);
  for(const paragraph of person.bio.split('\n\n')){const para=htmlElement('p');appendLinkedText(para,paragraph);overview.append(para);}
  for(const event of personEvents(person))events.append(eventRow(event,false));
  if(!events.children.length)events.append(htmlElement('p',null,ui.unknownDates));
  for(const edge of treeData.relationships.filter((e)=>e.from===id||e.to===id)){const other=people.get(edge.from===id?edge.to:edge.from);const button=relativeButton(other,relationshipLabel(edge,id),edge);family.append(button);if(edge.status==='contradicted'){const note=htmlElement('p','detail-notice',edge.note||ui.contradicted);family.append(note);}}
  const sources=htmlElement('ul','sources-list');
  for(const source of person.sources){const item=htmlElement('li');item.append(htmlElement('strong',null,source.id),document.createTextNode(source.title+(source.locator?' · '+source.locator:'')));sources.append(item);}
  sourcesBlock.append(sources,htmlElement('p','source-note',ui.descriptionsOnly));
  if(person.familio){const wrap=htmlElement('div','detail-links'),link=htmlElement('a',null,ui.familio);link.href=person.familio;link.target='_blank';link.rel='noopener noreferrer';wrap.append(link);overview.append(wrap);}
  highlight(id);openDetail();$('detail-panel').scrollTop=0;requestAnimationFrame(()=>centerPerson(person));
}

function showRelationship(edge) {
  focusOrigin=document.activeElement; setSection('tree'); $('panel-kicker').textContent=ui.relationCard;
  const content=$('detail-content'); content.replaceChildren();
  content.append(htmlElement('div','detail-surname',ui[edge.status]));
  const title=htmlElement('h2',null,ui.relationNames[edge.kind]);title.id='detail-title';content.append(title);
  if (edge.evidenceStatus) content.append(htmlElement('p',null,edge.id+' · '+edge.evidenceStatus));
  if (edge.note) content.append(htmlElement('p',edge.status==='hypothesis' ? 'detail-notice' : null,edge.note));
  content.append(relativeButton(people.get(edge.from),relationshipLabel(edge,edge.to),edge),relativeButton(people.get(edge.to),relationshipLabel(edge,edge.from),edge));
  if (edge.sources.length) content.append(htmlElement('p',null,ui.sources+': '+edge.sources.map((s)=>(typeof s === 'string' ? s : s.id)).join('; ')));
  openDetail(); $('detail-panel').scrollTop=0;
}

function closeDetails(restoreFocus=true) {
  $('app').classList.remove('has-detail');
  $('app').classList.remove('profile-expanded');syncCanvas();$('detail-panel').hidden=true;
  $('back').disabled=activeSection==='tree';
  if(restoreFocus){const target=focusOrigin?.isConnected&&focusOrigin.getClientRects().length?focusOrigin:viewport;target.focus({preventScroll:true});}
}

function togglePeople(open) {
  $('app').classList.toggle('people-collapsed',!open);
  $('people-panel').classList.toggle('open',open&&window.innerWidth<=980);
  $('show-people').setAttribute('aria-expanded',String(open));
  $('panel-scrim').hidden=!(open&&window.innerWidth<=980);
}

function download(text,type,filename) {
  const url=URL.createObjectURL(new Blob([text],{type})),link=htmlElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000); document.querySelector('.download-menu').open=false;
}

function exportSvg() {
  const exported=svg.cloneNode(true);
  exported.setAttribute('xmlns',ns); exported.setAttribute('width',diagram.width);exported.setAttribute('height',diagram.height);
  exported.querySelectorAll('.selected,.related,.active,.search-hit,.view-hidden,.is-filtered').forEach((node)=>node.classList.remove('selected','related','active','search-hit','view-hidden','is-filtered'));
  exported.querySelectorAll('[tabindex]').forEach((node)=>node.removeAttribute('tabindex'));
  download('<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(exported),'image/svg+xml','family-tree.svg');
  $('map-status').textContent=ui.svgSaved;
}


function matchesPerson(person,query) {
  return normalize([fullName(person),...(person.aliases||[]),person.birth_surname||''].join(' ')).includes(normalize(query.trim()));
}

function relativesInDirection(id,direction) {
  const found=new Set([id]),queue=[id];
  for(let i=0;i<queue.length;i++)for(const edge of drawnRelationships){
    if(edge.kind!=='parent')continue;
    const from=direction==='ancestors'?edge.to:edge.from,to=direction==='ancestors'?edge.from:edge.to;
    if(from===queue[i]&&!found.has(to)){found.add(to);queue.push(to);}
  }
  return found;
}

function applyView() {
  visibleIds=new Set(people.keys());
  if(activeView==='ancestors'||activeView==='descendants')visibleIds=relativesInDirection(viewFocusId,activeView);
  if(activeView==='family')visibleIds=new Set([viewFocusId,...drawnRelationships.filter((e)=>e.from===viewFocusId||e.to===viewFocusId).flatMap((e)=>[e.from,e.to])]);
  if(activeView==='path'&&currentPath)visibleIds=new Set(currentPath.people);
  if(activeBranch!=='all'&&activeView!=='fan')visibleIds=new Set([...visibleIds].filter((id)=>people.get(id).family===activeBranch));
  document.querySelectorAll('.person').forEach((node)=>node.classList.toggle('view-hidden',!visibleIds.has(node.dataset.id)));
  document.querySelectorAll('.edge').forEach((node)=>{const edge=treeData.relationships.find((e)=>e.id===node.dataset.edge);node.classList.toggle('view-hidden',!visibleIds.has(edge.from)||!visibleIds.has(edge.to)||(activeView==='path'&&!currentPath?.edges.includes(edge.id)));node.classList.toggle('is-filtered',!$('show-hypotheses').checked&&edge.status==='hypothesis');});
  document.querySelectorAll('.edge-caption').forEach((node)=>{const edge=svg.querySelector(`[data-edge="${CSS.escape(node.dataset.edgeLabel)}"]`);for(const state of ['view-hidden','is-filtered'])node.classList.toggle(state,edge.classList.contains(state));});
  $('sections').classList.toggle('view-hidden',activeView!=='all'||activeBranch!=='all');
  document.querySelectorAll('[data-view]').forEach((b)=>b.setAttribute('aria-pressed',String(b.dataset.view===activeView)));
  $('mobile-view').value=activeView;syncCanvas();if(activeView==='fan')renderFan();
  const label=ui[{fan:'fan',all:'all',family:'familyView',ancestors:'ancestors',descendants:'descendants',path:'kinshipPath'}[activeView]];
  $('view-title').textContent=['all','fan'].includes(activeView)?label:`${label}: ${fullName(people.get(viewFocusId))}`;
  $('map-status').textContent=visibleIds.size===people.size?countLabel(people.size,ui.peopleForms):`${ui.inView}: ${visibleIds.size} / ${people.size}`;
}

function personEvents(person) {
  return [['birth','birth_year',ui.birthEvent],['death','death_year',ui.deathEvent]].filter(([key,year])=>person[key]||person[year]).map(([key,year,title])=>({person,title,date:String(person[key]||person[year]),year:person[year]!=null&&person[year]!==''&&Number.isFinite(Number(person[year]))?Number(person[year]):Infinity}));
}

function eventRow(event,link=true) {
  const row=htmlElement('div','event-row');row.append(htmlElement('span','event-date',event.date));
  const body=htmlElement('div');body.append(htmlElement('strong',null,event.title));
  if(link){const button=htmlElement('button',null,fullName(event.person));button.addEventListener('click',()=>showPerson(event.person.id));body.append(button);}
  body.append(htmlElement('p',null,ui.fromProfile));row.append(body);return row;
}

function setSection(section) {
  if(section!=='tree')closeDetails(false);
  activeSection=section;$('app').classList.toggle('section-open',section!=='tree');
  $('app').dataset.section=section;
  $('app').classList.remove('search-open');$('mobile-search-button').setAttribute('aria-expanded','false');
  $('tree-view').hidden=section!=='tree';$('section-view').hidden=section==='tree';$('app').classList.toggle('fan-mode',section==='tree'&&activeView==='fan');
  $('mobile-view').hidden=section!=='tree';
  document.querySelector('.filters-menu').hidden=section!=='tree';
  $('search').placeholder=section==='archive'?ui.searchArchivePlaceholder:ui.searchPlaceholder;
  $('search').setAttribute('aria-label',section==='archive'?ui.searchArchive:ui.search);
  $('search').disabled=section==='places';
  document.querySelectorAll('.main-nav [data-section]').forEach((b)=>{if(b.dataset.section===section)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  $('back').disabled=section==='tree'&&$('detail-panel').hidden;
  togglePeople(false);
  if(section!=='tree')renderSection();
}

function renderSection() {
  const container=$('section-content');container.replaceChildren();
  const key={people:'people',places:'places',time:'time',archive:'archive'}[activeSection];
  $('section-title').textContent=key==='time'?ui.timeTitle:ui[key];$('section-kicker').textContent=`${ui.fanKicker} / ${countLabel(people.size,ui.peopleForms)}`;
  $('section-description').textContent=ui[key+'Description'];
  const query=$('search').value,list=treeData.people.filter((p)=>activeBranch==='all'||p.family===activeBranch);
  if(activeSection==='people'){
    const results=list.filter((p)=>matchesPerson(p,query)).sort((a,b)=>fullName(a).localeCompare(fullName(b),'ru'));
    const toolbar=htmlElement('div','catalogue-toolbar');toolbar.append(htmlElement('span',null,countLabel(results.length,ui.peopleForms)),htmlElement('span',null,ui.sortByName));container.append(toolbar);
    const catalogue=htmlElement('div','catalogue-list');container.append(catalogue);
    const head=htmlElement('div','catalogue-head');for(const key of ['colName','colLife','colBranch','colSources'])head.append(htmlElement('span',null,ui[key]));head.append(htmlElement('span'));if(results.length)catalogue.append(head);
    for(const person of results){const row=htmlElement('button','catalogue-row');row.setAttribute('aria-current',String(selectedId===person.id));const name=htmlElement('span','catalogue-name');name.append(htmlElement('strong',null,fullName(person)));if(person.birth_surname)name.append(htmlElement('span',null,ui.birthSurname+': '+person.birth_surname));row.append(name,htmlElement('span','mono',person.life),htmlElement('span',null,treeData.branches[person.family]||person.role),htmlElement('span',person.sources.length?'strong':null,person.sources.length?countLabel(person.sources.length,ui.sourceForms):ui.noSources),htmlElement('span','row-arrow','›'));row.addEventListener('click',()=>showPerson(person.id));catalogue.append(row);}
    if(!results.length)container.append(htmlElement('p','empty-results',ui.noResults));
  }
  if(activeSection==='archive'){
    const records=new Map();
    for(const person of list)for(const source of person.sources){const id=source.id;if(!records.has(id))records.set(id,{...source,people:new Set()});records.get(id).people.add(person.id);}
    const recordsList=[...records.values()].filter((source)=>normalize([source.id,source.title,...[...source.people].map((id)=>fullName(people.get(id)))].join(' ')).includes(normalize(query.trim())));
    for(const source of recordsList){const article=htmlElement('article','source-record');article.append(htmlElement('p',null,source.id),htmlElement('h2',null,source.title),htmlElement('p',null,ui.descriptionsOnly));const persons=htmlElement('div','source-people');for(const id of source.people){const button=htmlElement('button',null,fullName(people.get(id)));button.addEventListener('click',()=>showPerson(id));persons.append(button);}article.append(persons);container.append(article);}
    if(!recordsList.length)container.append(htmlElement('p','empty-results',ui.noSourcesFound));
  }
  if(activeSection==='time'){
    const rows=list.filter((p)=>matchesPerson(p,query)&&Number.isFinite(p.birth_year)).sort((a,b)=>a.birth_year-b.birth_year||fullName(a).localeCompare(fullName(b),'ru'));
    if(!rows.length)container.append(htmlElement('p','empty-results',ui.noEventsFound));
    else{
      const start=Math.floor(Math.min(...rows.map((p)=>p.birth_year))/20)*20,end=Math.max(start+20,Math.ceil(Math.max(...rows.map((p)=>p.death_year||p.birth_year))/20)*20);
      const share=(years)=>(years/(end-start)*100).toFixed(3)+'%';
      const chart=htmlElement('div','timeline');chart.style.setProperty('--steps',(end-start)/20);
      const axis=htmlElement('div','timeline-row timeline-axis'),scaleRow=htmlElement('span','timeline-track');
      for(let year=start;year<=end;year+=20){const tick=htmlElement('span','tick',String(year));tick.style.left=share(year-start);scaleRow.append(tick);}
      axis.append(htmlElement('span','kicker',`${rows.length} / ${countLabel(list.length,ui.peopleForms)}`),htmlElement('span'),scaleRow);chart.append(axis);
      for(const person of rows){
        const row=htmlElement('button','timeline-row');row.type='button';row.setAttribute('aria-current',String(selectedId===person.id));
        const track=htmlElement('span','timeline-track'),bar=htmlElement('span','life-bar'+(person.death_year?'':' open'));
        bar.style.left=share(person.birth_year-start);bar.style.width=person.death_year?share(person.death_year-person.birth_year):'0px';track.append(bar);
        row.append(htmlElement('strong',null,fullName(person)),htmlElement('span','mono',person.life),track);row.addEventListener('click',()=>showPerson(person.id));chart.append(row);
      }
      container.append(chart);
    }
  }
  if(activeSection==='places'){
    const empty=htmlElement('div','empty-section');empty.append(htmlElement('h2',null,ui.noPlaces),htmlElement('p',null,ui.noPlacesDescription));const button=htmlElement('button','primary-button',ui.openPeople);button.addEventListener('click',()=>setSection('people'));empty.append(button);container.append(empty);
  }
}

function relationshipPath(from,to,includeVersions=false) {
  const queue=[from],previous=new Map([[from,null]]);
  for(let i=0;i<queue.length&&!previous.has(to);i++)for(const edge of drawnRelationships){
    if(['godparent','unplaced','same-person'].includes(edge.kind)||(!includeVersions&&edge.status==='hypothesis'))continue;
    const other=edge.from===queue[i]?edge.to:edge.to===queue[i]?edge.from:null;
    if(other&&!previous.has(other)){previous.set(other,{person:queue[i],edge:edge.id});queue.push(other);}
  }
  if(!previous.has(to))return null;
  const ids=[to],edges=[];let cursor=to;
  while(previous.get(cursor)){const link=previous.get(cursor);edges.unshift(link.edge);ids.unshift(link.person);cursor=link.person;}
  return {people:ids,edges};
}

function showPath() {
  const from=$('path-from').value,to=$('path-to').value;
  currentPath=relationshipPath(from,to,$('path-versions').checked);
  setSection('tree');closeDetails(false);
  const content=$('detail-content');content.replaceChildren();$('panel-kicker').textContent=ui.kinshipPath;
  const title=htmlElement('h2',null,ui.kinshipPath);title.id='detail-title';content.append(title,htmlElement('p',null,currentPath?ui.pathExplanation:ui.noPath));
  if(currentPath){
    for(let i=0;i<currentPath.people.length;i++){const id=currentPath.people[i],edge=treeData.relationships.find((e)=>e.id===currentPath.edges[i-1]);content.append(relativeButton(people.get(id),edge?relationshipLabel(edge,currentPath.people[i-1]):ui.pathFrom,edge));}
    activeView='path';viewFocusId=from;activeBranch='all';$('branch').value='all';applyView();
  }
  if(!currentPath){activeView='all';applyView();}
  openDetail();if(currentPath)requestAnimationFrame(()=>fitPeople([...visibleIds].map((id)=>people.get(id))));
}

function initializeControls() {
  $('mobile-search-button').addEventListener('click',()=>{if(activeSection==='places')setSection('people');const open=!$('app').classList.contains('search-open');$('app').classList.toggle('search-open',open);$('mobile-search-button').setAttribute('aria-expanded',String(open));if(activeSection==='tree')togglePeople(open);if(open)$('search').focus();});
  $('mobile-view').addEventListener('change',()=>document.querySelector(`[data-view="${$('mobile-view').value}"]`).click());
  $('search').addEventListener('input',()=>{renderPeople();if(activeSection==='tree')togglePeople(true);else renderSection();});
  $('search').addEventListener('keydown',(event)=>{if(event.key==='Enter'&&activeSection==='tree')$('people-list').querySelector('button')?.click();});
  document.querySelectorAll('.main-nav [data-section]').forEach((button)=>button.addEventListener('click',()=>{setSection(button.dataset.section);if(activeSection==='tree')requestAnimationFrame(()=>centerPerson(people.get(selectedId||rootId)));}));
  $('branch').addEventListener('change',()=>{activeBranch=$('branch').value;applyView();if(activeSection==='tree')fitPeople([...visibleIds].map((id)=>people.get(id)));else renderSection();});
  document.querySelectorAll('[data-view]').forEach((button)=>button.addEventListener('click',()=>{if(button.dataset.view==='path'){$('path-from').value=rootId;$('path-to').value=selectedId||rootId;$('path-dialog').showModal();return;}activeView=button.dataset.view;viewFocusId=selectedId||rootId;applyView();fitPeople([...visibleIds].map((id)=>people.get(id)));}));
  $('show-hypotheses').addEventListener('change',applyView);
  $('fan-path').addEventListener('click',()=>document.querySelector('[data-view="path"]').click());
  $('fan-help').addEventListener('click',()=>$('help-dialog').showModal());
  $('fan-open').addEventListener('click',()=>showPerson(fanSelectedId));
  $('fan-root-name').addEventListener('click',()=>showPerson(rootId));
  $('fan-choose').addEventListener('click',()=>{togglePeople(true);$('search').focus();});
  $('zoom-in').addEventListener('click',()=>setScale(scale*1.25));$('zoom-out').addEventListener('click',()=>setScale(scale/1.25));
  $('fit').addEventListener('click',()=>fitPeople([...visibleIds].map((id)=>people.get(id))));
  for(const id of ['center-me','root-person'])$(id).addEventListener('click',()=>showPerson(rootId));
  $('detail-close').addEventListener('click',()=>closeDetails());
  $('show-people').addEventListener('click',()=>{togglePeople(true);$('search').focus();});
  $('close-people').addEventListener('click',()=>{togglePeople(false);$(window.innerWidth<=640?'mobile-search-button':'show-people').focus();});
  $('panel-scrim').addEventListener('click',()=>togglePeople(false));
  $('back').addEventListener('click',()=>{if(activeSection!=='tree')setSection('tree');else closeDetails();});
  $('export-svg').addEventListener('click',exportSvg);
  $('export-json').addEventListener('click',()=>{download(JSON.stringify(treeData,null,2),'application/json','family-tree.json');$('map-status').textContent=ui.jsonSaved;});
  for(const id of ['open-help','legend-help'])$(id).addEventListener('click',()=>{document.querySelector('.download-menu').open=false;$('help-dialog').showModal();});
  document.querySelectorAll('[data-close-dialog]').forEach((button)=>button.addEventListener('click',()=>$(button.dataset.closeDialog).close()));
  $('path-form').addEventListener('submit',(event)=>{event.preventDefault();$('path-dialog').close();showPath();});
  viewport.addEventListener('wheel',(event)=>{if(!event.ctrlKey&&!event.metaKey)return;event.preventDefault();const rect=viewport.getBoundingClientRect();setScale(scale*Math.exp(-event.deltaY*.008),event.clientX-rect.left,event.clientY-rect.top);},{passive:false});
  viewport.addEventListener('pointerdown',(event)=>{
    if(event.pointerType!=='mouse'||event.button!==0||event.target.closest('.person,.edge,.edge-caption'))return;
    const rect=viewport.getBoundingClientRect();if(event.clientX-rect.left>=viewport.clientWidth||event.clientY-rect.top>=viewport.clientHeight)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};$('map-caption').hidden=true;viewport.setPointerCapture(event.pointerId);viewport.classList.add('dragging');viewport.focus({preventScroll:true});
  });
  viewport.addEventListener('pointermove',(event)=>{if(!drag||drag.id!==event.pointerId)return;viewport.scrollLeft=drag.left-(event.clientX-drag.x);viewport.scrollTop=drag.top-(event.clientY-drag.y);});
  const endDrag=()=>{drag=null;viewport.classList.remove('dragging');};
  viewport.addEventListener('pointerup',endDrag);viewport.addEventListener('pointercancel',endDrag);viewport.addEventListener('lostpointercapture',endDrag);
  viewport.addEventListener('keydown',(event)=>{if(event.target!==viewport)return;if(event.key==='+'||event.key==='='){event.preventDefault();setScale(scale*1.25);}if(event.key==='-'){event.preventDefault();setScale(scale/1.25);}if(event.key==='Home'){event.preventDefault();fitPeople([...visibleIds].map((id)=>people.get(id)));}});
  document.addEventListener('keydown',(event)=>{if(event.key!=='Escape'||document.querySelector('dialog[open]'))return;if($('people-panel').classList.contains('open')){togglePeople(false);$('search').focus();}else closeDetails();});
  let resizeTimer,compact=window.innerWidth<=980;
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(compact!==(window.innerWidth<=980)){compact=window.innerWidth<=980;togglePeople(!compact&&!selectedId);}if(activeSection==='tree'&&!viewport.hidden){const focus=selectedId||viewFocusId;if(visibleIds.has(focus))centerPerson(people.get(focus));else fitPeople([...visibleIds].map((id)=>people.get(id)));}},100);});
}

initializeCopy();renderGraph();renderPeople();initializeControls();
if(parentsOf(rootId).length)activeView='fan';
applyView();togglePeople(false);document.body.classList.add('js');
document.fonts.ready.then(()=>{renderGraph();applyView();if(selectedId)highlight(selectedId);});
requestAnimationFrame(()=>{fitPeople(treeData.people);if(scale<.55)centerPerson(people.get(rootId));});
