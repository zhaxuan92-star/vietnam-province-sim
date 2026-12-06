/* //chunfeng — Mô phỏng cấp tỉnh: dữ liệu khởi tạo là ước tính gameplay, không đại diện thống kê chính thức. */
const PROVINCES = [
["Hà Nội","Đồng bằng sông Hồng",8.6,58,6.2,88,75,24],["Hải Phòng","Đồng bằng sông Hồng",2.1,18,2.8,82,78,17],["Quảng Ninh","Đông Bắc",1.4,12,2.4,80,82,15],["Bắc Ninh","Đồng bằng sông Hồng",3.6,18,3.0,78,76,14],["Hưng Yên","Đồng bằng sông Hồng",3.2,13,1.8,76,72,12],["Ninh Bình","Đồng bằng sông Hồng",4.4,15,1.6,75,73,12],["Phú Thọ","Trung du miền núi Bắc Bộ",4.0,14,1.5,72,70,13],["Thái Nguyên","Trung du miền núi Bắc Bộ",1.8,9,1.4,77,75,12],["Tuyên Quang","Trung du miền núi Bắc Bộ",1.8,5,0.55,70,70,8],["Lào Cai","Trung du miền núi Bắc Bộ",1.7,7,0.8,69,72,9],["Lai Châu","Trung du miền núi Bắc Bộ",0.5,2.1,0.22,71,68,5],["Điện Biên","Trung du miền núi Bắc Bộ",0.7,2.3,0.25,68,66,5],["Sơn La","Trung du miền núi Bắc Bộ",1.3,4.5,0.45,70,68,7],["Cao Bằng","Trung du miền núi Bắc Bộ",0.6,2.2,0.2,69,67,5],["Lạng Sơn","Trung du miền núi Bắc Bộ",0.8,3.2,0.4,71,69,7],["Thanh Hóa","Bắc Trung Bộ",3.8,15,1.8,76,73,14],["Nghệ An","Bắc Trung Bộ",3.4,14,1.5,75,72,13],["Hà Tĩnh","Bắc Trung Bộ",1.3,7,0.9,74,70,10],["Quảng Trị","Bắc Trung Bộ",1.8,6,0.7,71,69,9],["Huế","Bắc Trung Bộ",1.2,5.5,0.9,79,76,10],["Đà Nẵng","Nam Trung Bộ",3.0,20,2.4,84,82,14],["Quảng Ngãi","Nam Trung Bộ",2.2,9,1.2,73,70,11],["Gia Lai","Tây Nguyên",3.6,12,1.1,72,70,11],["Đắk Lắk","Tây Nguyên",3.3,11,1.0,73,70,11],["Khánh Hòa","Nam Trung Bộ",2.2,12,1.7,79,77,12],["Lâm Đồng","Tây Nguyên",3.9,15,1.5,77,75,12],["Đồng Nai","Đông Nam Bộ",4.5,30,4.2,82,80,19],["TP. Hồ Chí Minh","Đông Nam Bộ",14.0,120,15.0,85,84,28],["Tây Ninh","Đông Nam Bộ",3.0,12,1.6,75,73,12],["Đồng Tháp","Đồng bằng sông Cửu Long",4.0,11,1.1,76,72,10],["Vĩnh Long","Đồng bằng sông Cửu Long",3.4,9,0.9,75,71,9],["An Giang","Đồng bằng sông Cửu Long",4.9,13,1.2,74,70,10],["Cần Thơ","Đồng bằng sông Cửu Long",3.2,14,1.6,81,79,12],["Cà Mau","Đồng bằng sông Cửu Long",1.2,5.5,0.55,73,70,8]
];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>new Intl.NumberFormat("vi-VN",{maximumFractionDigits:1}).format(n);
const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
const seed=()=>PROVINCES.map((p,i)=>({id:i,name:p[0],region:p[1],population:p[2],budget:p[3],gdp:p[4],stability:p[5],infrastructure:p[6],military:Math.round(p[7]*1000),food:70+((i*7)%24),technology:35+((i*11)%45),personality:["thực dụng","hợp tác","tham vọng","thận trọng","đổi mới"][i%5],relations:{},policy:"Cân bằng"}));
let state, map, geoLayer, frontLayer, controlCells={}, selected=0, timer=null, paused=false, mapReady=false;
//chunfeng
function initialState(){const provinces=seed();provinces.forEach(a=>provinces.forEach(b=>{if(a.id!==b.id)a.relations[b.id]=Math.round(48+((a.id*13+b.id*7)%35));}));return{day:1,year:2026,provinces,events:[],dialogues:[],wars:[],alliances:[],running:true};}
//chunfeng
function loadState(){try{const s=JSON.parse(localStorage.getItem("vps-state"));if(s&&s.provinces?.length===34){s.wars=Array.isArray(s.wars)?s.wars:[];s.alliances=Array.isArray(s.alliances)?s.alliances:[];s.wars.forEach(w=>{if(w.attacker===undefined)w.attacker=w.ai;if(w.defender===undefined)w.defender=w.bi;if(w.progress===undefined)w.progress=0;if(w.attackOrder===undefined)w.attackOrder=0;if(w.supply===undefined)w.supply=65;});return s;}}catch(e){}return initialState();}
state=loadState();
//chunfeng
function save(){localStorage.setItem("vps-state",JSON.stringify(state));}
//chunfeng
function log(type,message){state.events.unshift({day:state.day,year:state.year,type,message});state.events=state.events.slice(0,180);save();}
//chunfeng
function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300);}
//chunfeng
function totals(){return state.provinces.reduce((a,p)=>{a.population+=p.population;a.gdp+=p.gdp;a.budget+=p.budget;a.military+=p.military;return a;},{population:0,gdp:0,budget:0,military:0});}
//chunfeng
function renderStats(){const t=totals();$("#world-stats").innerHTML=[["DÂN SỐ",fmt(t.population)+" triệu","Tổng dân số mô phỏng"],["GRDP",fmt(t.gdp)+" tỷ USD","Tổng sản lượng mô phỏng"],["NGÂN SÁCH",fmt(t.budget)+" tỷ USD","Ngân sách khả dụng"],["QUÂN SỐ",fmt(t.military/1000)+" nghìn","Lực lượng thường trực"]].map(x=>'<div class="stat"><div class="stat-label">'+x[0]+'</div><div class="stat-value">'+x[1]+'</div><div class="stat-foot">'+x[2]+'</div></div>').join("");$("#date-label").textContent="Ngày "+String(state.day).padStart(2,"0")+" · Năm "+state.year;$("#sim-status").textContent=paused?"Ⅱ ĐÃ TẠM DỪNG":"● ĐANG MÔ PHỎNG";$("#sim-status").className="status "+(paused?"paused":"live");$("#pause-btn").textContent=paused?"Tiếp tục":"Tạm dừng";}
//chunfeng
function provinceCard(p){return '<div class="province-card" data-id="'+p.id+'"><strong>'+p.name+'</strong><span>'+fmt(p.population)+' triệu dân · GRDP $'+fmt(p.gdp)+'B</span><span>Ổn định '+p.stability+'% · '+fmt(p.military/1000)+'k quân</span></div>';}
//chunfeng
function renderOverview(){const sort=$("#sort-provinces").value;const ps=[...state.provinces].sort((a,b)=>b[sort]-a[sort]);$("#top-provinces").innerHTML=ps.slice(0,8).map(provinceCard).join("");const t=totals();$("#national-summary").innerHTML=[["Số đơn vị hành chính","34 tỉnh, thành"],["GRDP bình quân đầu người","$"+fmt(t.gdp*1000/(t.population*1000000))+" nghìn"],["Ổn định trung bình",fmt(state.provinces.reduce((a,p)=>a+p.stability,0)/34)+"%"],["Xung đột đang diễn ra",state.wars.length+" cuộc"],["Ngày mô phỏng",state.day+"/"+state.year]].map(x=>'<div class="summary-row"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join("");}
//chunfeng
function detail(p){selected=p.id;const el=$("#province-detail");el.innerHTML='<div class="eyebrow">'+p.region.toUpperCase()+'</div><h2>'+p.name+'</h2><div class="detail-number">'+fmt(p.population)+' triệu</div><div class="muted">Dân số mô phỏng</div><div class="summary-list">'+[["GRDP","$"+fmt(p.gdp)+" tỷ"],["Ngân sách","$"+fmt(p.budget)+" tỷ"],["Quân số",fmt(p.military)+" người"],["Ổn định",p.stability+"%"],["Hạ tầng",p.infrastructure+"%"],["Công nghệ",p.technology+"%"],["Lương thực",p.food+"%"],["Định hướng",p.policy]].map(x=>'<div class="summary-row"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join("")+'</div><p class="small muted">Chế độ quan sát: chính quyền AI tự điều hành, tuyển quân, ngoại giao và quyết định chiến tranh.</p>';if(geoLayer)geoLayer.eachLayer(l=>{if(l.feature.properties.__id===p.id)l.setStyle({weight:3,color:"#fff"});else l.setStyle(styleFeature(l.feature));});}
//chunfeng
function styleFeature(f){const p=state.provinces.find(x=>x.id===f.properties.__id);return{color:"#64748b",weight:1,fillColor:p?.stability<45?"#c94f59":"#a8b8c9",fillOpacity:.16};}
//chunfeng
function flattenCoords(coords,out=[]){if(typeof coords[0]==="number"){out.push(coords);return out;}coords.forEach(c=>flattenCoords(c,out));return out;}
//chunfeng
function pointInRing(point,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const xi=ring[i][0],yi=ring[i][1],xj=ring[j][0],yj=ring[j][1];const hit=((yi>point[1])!==(yj>point[1]))&&(point[0]<(xj-xi)*(point[1]-yi)/(yj-yi+1e-12)+xi);if(hit)inside=!inside;}return inside;}
//chunfeng
function pointInGeometry(point,g){if(g.type==="Polygon"){if(!pointInRing(point,g.coordinates[0]))return false;return !g.coordinates.slice(1).some(r=>pointInRing(point,r));}if(g.type==="MultiPolygon")return g.coordinates.some(poly=>pointInRing(point,poly[0])&&!poly.slice(1).some(r=>pointInRing(point,r)));return false;}
//chunfeng
function buildControlCells(features){controlCells={};features.forEach(f=>{const id=f.properties.__id;if(id===undefined||!f.geometry)return;const coords=flattenCoords(f.geometry.coordinates);if(!coords.length)return;const xs=coords.map(c=>c[0]),ys=coords.map(c=>c[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),cells=[];const step=.105;for(let lat=minY+step/2;lat<maxY;lat+=step){for(let lng=minX+step/2;lng<maxX;lng+=step){if(pointInGeometry([lng,lat],f.geometry))cells.push({lat,lng});}}controlCells[id]=cells;});}
//chunfeng
function provinceCenter(id){const layer=geoLayer?.getLayers().find(l=>l.feature?.properties?.__id===id);if(layer){const c=layer.getBounds().getCenter();return{lng:c.lng,lat:c.lat};}return{lng:107.5,lat:16};}
//chunfeng
function renderFrontlines(){if(!frontLayer)return;frontLayer.clearLayers();const palette=["#e05a47","#3478d4","#d49b2a","#8b5cf6","#0f9d83","#c04483"];state.wars.forEach(w=>{const attacker=Number(w.attacker??w.ai),defender=Number(w.defender??w.bi),cells=controlCells[defender]||[];if(!cells.length||!w.progress)return;const a=provinceCenter(attacker),d=provinceCenter(defender),dx=d.lng-a.lng,dy=d.lat-a.lat,ordered=[...cells].sort((p,q)=>((p.lng-d.lng)*dx+(p.lat-d.lat)*dy)-((q.lng-d.lng)*dx+(q.lat-d.lat)*dy));const count=Math.max(0,Math.min(ordered.length,Math.floor(ordered.length*w.progress/100)));const color=palette[attacker%palette.length];for(let i=0;i<count;i++){const c=ordered[i];L.circleMarker([c.lat,c.lng],{radius:5.2,stroke:false,fillColor:color,fillOpacity:.92,interactive:false}).addTo(frontLayer);}});}
//chunfeng
async function initMap(){
 if(!window.L){$("#map-status").textContent="Không tải được thư viện Leaflet.";return;}
 map=L.map("map",{zoomControl:true,scrollWheelZoom:true}).setView([16.2,107.8],5);
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:14,attribution:'© OpenStreetMap'}).addTo(map);
 $("#map-status").textContent="Đang tải ranh giới 34 tỉnh/thành…";
 const folders=["1_thu_%C4%91o_ha_noi","13_hai_phong","10_tinh_quang_ninh","12_tinh_bac_ninh","14_tinh_hung_yen","15_tinh_ninh_binh","11_tinh_phu_tho","8_tinh_thai_nguyen","3_tinh_tuyen_quang","4_tinh_lao_cai","6_tinh_lai_chau","5_tinh_%C4%91ien_bien","7_tinh_son_la","2_tinh_cao_bang","9_tinh_lang_son","16_tinh_thanh_hoa","17_tinh_nghe_an","18_tinh_ha_tinh","19_tinh_quang_tri","20_hue","21_%C4%91a_nang","22_tinh_quang_ngai","24_tinh_gia_lai","25_tinh_%C4%91ak_lak","23_tinh_khanh_hoa","26_tinh_lam_%C4%91ong","28_tinh_%C4%91ong_nai","29_ho_chi_minh","27_tinh_tay_ninh","31_tinh_%C4%91ong_thap","30_tinh_vinh_long","32_tinh_an_giang","33_can_tho","34_tinh_ca_mau"];
 const base="https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/dataset-generation-scripts/resources/gis/geojson_11Mar2026/";
 try{
  const results=await Promise.all(folders.map(async(folder,id)=>{
   const response=await fetch(base+folder+"/province.geojson");
   if(!response.ok)throw new Error("GeoJSON tỉnh ID "+id+" HTTP "+response.status);
   const data=await response.json();
   if(!data.features||!data.features.length)throw new Error("GeoJSON rỗng tại tỉnh ID "+id);
   return data.features.map(feature=>({...feature,properties:{...(feature.properties||{}),__id:id}}));
  }));
  const features=results.flat();
  if(features.length!==34)throw new Error("Số địa giới không đủ: "+features.length+"/34");
  const gj={type:"FeatureCollection",features};
  geoLayer=L.geoJSON(gj,{style:styleFeature,onEachFeature:(f,l)=>{
   const p=state.provinces[f.properties.__id];
   if(p){l.bindTooltip(p.name);l.on("click",()=>{detail(p);});}
  }}).addTo(map);
  buildControlCells(features);
  frontLayer=L.layerGroup().addTo(map);
  renderFrontlines();
  map.fitBounds(geoLayer.getBounds(),{padding:[12,12]});
  mapReady=true;
  $("#map-status").textContent="Đã tải đủ địa giới 34 tỉnh/thành · OSM";
 }catch(error){
  console.error("Province boundary loading failed:",error);
  $("#map-status").textContent="Lỗi tải địa giới 34 tỉnh. Bản đồ nền vẫn hoạt động.";
 }
 setTimeout(()=>map.invalidateSize(),300);
}
//chunfeng
function renderDirectory(){$("#province-directory").innerHTML=state.provinces.map(provinceCard).join("");}
//chunfeng
function renderEconomy(){$("#economy-table").innerHTML='<table><thead><tr><th>Tỉnh / thành</th><th>Dân số (triệu)</th><th>GRDP (tỷ USD)</th><th>Ngân sách (tỷ USD)</th><th>Hạ tầng</th><th>Ổn định</th></tr></thead><tbody>'+[...state.provinces].sort((a,b)=>b.gdp-a.gdp).map(p=>'<tr><td><strong>'+p.name+'</strong></td><td>'+fmt(p.population)+'</td><td>'+fmt(p.gdp)+'</td><td>'+fmt(p.budget)+'</td><td>'+p.infrastructure+'%</td><td>'+p.stability+'%</td></tr>').join("")+'</tbody></table>';}
//chunfeng
function renderDiplomacy(){const avg=state.provinces.reduce((s,p)=>s+Object.values(p.relations).reduce((a,b)=>a+b,0)/33,0)/34;const friendly=state.provinces.flatMap(p=>Object.entries(p.relations).filter(([id,v])=>p.id<+id&&v>=75));$("#diplomacy-summary").innerHTML=[["Quan hệ trung bình",fmt(avg)+"/100"],["Cặp quan hệ thân thiện",friendly.length],["Đề xuất gần đây",state.dialogues.length],["Cơ chế AI","Tự trị theo lợi ích"]].map(x=>'<div class="summary-row"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join("");$("#dialogue-feed").innerHTML=state.dialogues.slice(0,12).map(d=>'<div class="feed-item"><div class="meta">NGÀY '+d.day+' · '+d.a+' ↔ '+d.b+'</div><p>'+d.text+'</p></div>').join("")||'<div class="feed-item">Chưa có hội thoại. AI sẽ tự thương lượng khi mô phỏng chạy.</div>';const q=($("#relation-search").value||"").toLowerCase();$("#relations-table").innerHTML='<table><thead><tr><th>Tỉnh A</th><th>Tỉnh B</th><th>Quan hệ</th><th>Trạng thái</th></tr></thead><tbody>'+state.provinces.flatMap(a=>state.provinces.filter(b=>b.id>a.id&&(!q||a.name.toLowerCase().includes(q)||b.name.toLowerCase().includes(q))).map(b=>{const v=a.relations[b.id];return '<tr><td>'+a.name+'</td><td>'+b.name+'</td><td>'+v+'/100</td><td class="'+(v>=70?"good":v<35?"bad":"")+'">'+(v>=75?"Đối tác thân thiết":v>=50?"Bình thường":v>=30?"Căng thẳng":"Đối đầu")+'</td></tr>';})).join("")+'</tbody></table>';}
//chunfeng
function renderMilitary(){const t=totals();$("#military-summary").innerHTML=[["Tổng quân số",fmt(t.military/1000)+" nghìn"],["Chiến tranh",state.wars.length],["Ổn định bình quân",fmt(state.provinces.reduce((a,p)=>a+p.stability,0)/34)+"%"],["Ngân sách quốc phòng khả dụng",fmt(t.budget*0.12)+" tỷ USD"]].map(x=>'<div class="stat"><div class="stat-label">'+x[0]+'</div><div class="stat-value">'+x[1]+'</div></div>').join("");$("#wars-list").innerHTML=state.wars.map((w,i)=>{const a=state.provinces[Number(w.attacker??w.ai)],b=state.provinces[Number(w.defender??w.bi)];return '<div class="war-card"><div class="war-card-top"><div><div class="meta">MẶT TRẬN · NGÀY '+w.day+'</div><strong>'+(a?.name||w.a)+' → '+(b?.name||w.b)+'</strong></div><span class="war-percent">'+fmt(w.progress||0)+'% lãnh thổ bị kiểm soát</span></div><div class="progress-track"><span style="width:'+clamp(w.progress||0)+'%"></span></div><p>'+w.status+'. Quân thương vong: '+fmt((w.lossA||0)+(w.lossB||0))+' · Tiếp tế: '+fmt(w.supply||0)+'%</p><span class="small muted">AI tự điều phối tiến công</span></div>';}).join("")||'<div class="feed-item">Chưa có mặt trận. Chọn hai tỉnh và mở chiến dịch để bắt đầu.</div>';}
//chunfeng
function renderEvents(){$("#event-feed").innerHTML=state.events.slice(0,80).map(e=>'<div class="feed-item"><div class="meta">NĂM '+e.year+' · NGÀY '+e.day+' · '+e.type+'</div><p>'+e.message+'</p></div>').join("")||'<div class="feed-item">Chưa có sự kiện.</div>';}
//chunfeng
function renderAll(){renderStats();renderOverview();renderDirectory();renderEconomy();renderDiplomacy();renderMilitary();renderEvents();if(mapReady&&geoLayer){geoLayer.setStyle(styleFeature);renderFrontlines();}}
//chunfeng
function selectOptions(){}
//chunfeng
function addDialogue(a,b,text){const d={day:state.day,a:a.name,b:b.name,text};state.dialogues.unshift(d);state.dialogues=state.dialogues.slice(0,60);log("NGOẠI GIAO",a.name+" và "+b.name+": "+text);}
//chunfeng
//chunfeng
async function requestAgentDialogue(a,b,action,baseChange){
 const prompt="Bạn đang mô phỏng hai chính quyền tỉnh giả tưởng trong trò chơi Vietnam Province Sim. Hãy viết một đoạn hội thoại ngoại giao ngắn bằng tiếng Việt, dựa trên lợi ích kinh tế, ổn định và tính cách của hai tỉnh. Không khẳng định đây là phát ngôn thật. Trả về JSON hợp lệ duy nhất: {\"dialogue\":\"...\",\"relationChange\":số nguyên từ -8 đến 8}. Tỉnh A: "+JSON.stringify({name:a.name,personality:a.personality,gdp:a.gdp,stability:a.stability,food:a.food})+". Tỉnh B: "+JSON.stringify({name:b.name,personality:b.personality,gdp:b.gdp,stability:b.stability,food:b.food})+". Hành động: "+action+". Thay đổi quan hệ dự kiến: "+baseChange+".";
 const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"system",content:"Bạn là bộ máy nhân vật AI cho trò chơi mô phỏng. Tuân thủ đầu ra JSON."},{role:"user",content:prompt}]})});
 if(!response.ok){let detail="";try{detail=(await response.json()).error||"";}catch(e){}throw new Error(detail||("API trả về HTTP "+response.status));}
 const data=await response.json();let raw=data.choices?.[0]?.message?.content||"";
 raw=raw.replace(/^```(?:json)?|```$/g,"").trim();
 const parsed=JSON.parse(raw);
 if(typeof parsed.dialogue!=="string")throw new Error("API không trả về dialogue hợp lệ");
 return {dialogue:parsed.dialogue,change:clamp(Number(parsed.relationChange)||0,-8,8)};
}
//chunfeng
async function negotiate(useApi=false){const candidates=[];for(let i=0;i<34;i++)for(let j=i+1;j<34;j++){const a=state.provinces[i],b=state.provinces[j],r=a.relations[j];if(r>30&&r<88)candidates.push({a,b,r,score:(a.gdp+b.gdp)*Math.random()});}if(!candidates.length)return;const {a,b}=candidates[Math.floor(Math.random()*candidates.length)];const choices=[["đề xuất chia sẻ nguồn cung và logistics",3],["mời hợp tác đào tạo nhân lực",4],["thương lượng tuyến vận tải liên vùng",5],["đề nghị phối hợp ứng phó thiên tai",6],["bày tỏ lo ngại về cạnh tranh đầu tư",-3],["yêu cầu làm rõ tranh chấp nguồn lực",-5]];const [action,delta]=choices[Math.floor(Math.random()*choices.length)];let change=delta+(a.personality==="hợp tác"?2:0)+(b.personality==="thận trọng"?-1:0),message=a.name+" ("+a.personality+") "+action+". "+b.name+" phản hồi theo lợi ích địa phương; mức tin cậy thay đổi "+(change>=0?"+":"")+change+" điểm.";if(useApi){try{const ai=await requestAgentDialogue(a,b,action,change);if(ai){change=ai.change;message=ai.dialogue;}}catch(err){toast("API AI lỗi; dùng hội thoại mô phỏng mặc định.");}}a.relations[b.id]=b.relations[a.id]=clamp(a.relations[b.id]+change);addDialogue(a,b,message);}
//chunfeng
function simulateDay(){if(paused)return;state.day++;if(state.day>30){state.day=1;state.year++;}state.provinces.forEach(p=>{const growth=(p.infrastructure/100)*0.002+(p.stability/100)*0.001-Math.max(0,55-p.stability)*0.00008;p.gdp=Math.max(.1,p.gdp*(1+growth+(Math.random()-.48)*.001));p.budget=Math.max(0,p.budget+p.gdp*.002-p.military*.000002);p.food=clamp(p.food+(Math.random()-.48)*2);p.stability=clamp(p.stability+(p.food>40?.05:-.18)+(Math.random()-.5)*.4);if(Math.random()<.08){const options=["ưu tiên mở rộng hạ tầng","tăng dự trữ lương thực","thu hút đầu tư tư nhân","đẩy mạnh đào tạo kỹ thuật"];p.policy=options[Math.floor(Math.random()*options.length)];}});if(Math.random()<.7)negotiate();if(Math.random()<.12)autonomousAction();autonomousWar();if(state.wars.length)resolveWar();save();renderAll();}
//chunfeng
function autonomousAction(){const p=state.provinces[Math.floor(Math.random()*34)];const action=Math.floor(Math.random()*3);if(action===0&&p.budget>1){p.infrastructure=clamp(p.infrastructure+1);p.budget-=.5;log("CHÍNH SÁCH",p.name+" tự đầu tư một dự án hạ tầng.");}else if(action===1){p.food=clamp(p.food+2);p.budget=Math.max(0,p.budget-.2);log("AN SINH",p.name+" tăng dự trữ và phân phối lương thực.");}else{p.technology=clamp(p.technology+1);p.budget=Math.max(0,p.budget-.3);log("CÔNG NGHỆ",p.name+" tài trợ chương trình đổi mới.");}}
//chunfeng
function resolveWar(){if(!state.wars.length)return;state.wars.forEach(w=>{const ai=Number(w.attacker??w.ai),bi=Number(w.defender??w.bi),a=state.provinces[ai],b=state.provinces[bi];if(!a||!b)return;const deployed=Math.max(1,a.military*.28),defending=Math.max(1,b.military*.32),ratio=deployed/defending,logistics=clamp((a.food+b.food)/2+(a.infrastructure-b.infrastructure)*.35,20,120);w.supply=clamp((w.supply??65)+(a.budget>0?1.2:-3)-.5,0,100);if(Math.random()<.14&&a.budget>.08){w.attackOrder=3;a.budget-=.08;log("MỆNH LỆNH AI",a.name+" tự động tăng cường tiến công trên mặt trận "+b.name+".");}const base=0.16+Math.min(1.1,ratio)*.34+(w.attackOrder>0?.62:0);w.progress=clamp((w.progress||0)+base*(w.supply/100)*(logistics/100),0,92);if(w.attackOrder>0)w.attackOrder--;const la=Math.min(a.military,Math.round(30+Math.random()*95)),lb=Math.min(b.military,Math.round(35+Math.random()*125));a.military-=la;b.military-=lb;w.lossA=(w.lossA||0)+la;w.lossB=(w.lossB||0)+lb;a.stability=clamp(a.stability-.12);b.stability=clamp(b.stability-.22);a.gdp*=.9995;b.gdp*=.9988;w.status=w.progress>65?"đột phá sâu, phòng tuyến bị đẩy lùi":w.progress>25?"mặt trận dịch chuyển, giao tranh liên tục":"đang giằng co ở tuyến đầu";if(Math.random()<.045||w.lossA+w.lossB>Math.min(a.military+b.military+5000,18000)){w.finished=true;w.status="đình chiến; lãnh thổ kiểm soát được giữ nguyên trạng";a.relations[bi]=b.relations[ai]=clamp(a.relations[bi]-12);log("ĐÌNH CHIẾN",a.name+" và "+b.name+" đình chiến. "+a.name+" đang kiểm soát "+fmt(w.progress)+"% diện tích "+b.name+"; chưa có sáp nhập toàn tỉnh.");}});state.wars=state.wars.filter(w=>!w.finished);}
//chunfeng
function autonomousWar(){if(state.wars.length>=3||Math.random()>.035)return;const candidates=[];state.provinces.forEach(a=>state.provinces.forEach(b=>{if(a.id>=b.id||state.wars.some(w=>(Number(w.attacker??w.ai)===a.id&&Number(w.defender??w.bi)===b.id)||(Number(w.attacker??w.ai)===b.id&&Number(w.defender??w.bi)===a.id)))return;const tension=a.relations[b.id];if(tension<62&&!state.alliances.some(x=>(x.a===a.id&&x.b===b.id)||(x.a===b.id&&x.b===a.id))&&(a.personality==="tham vọng"||b.personality==="tham vọng"||tension<43))candidates.push({a,b,tension});}));if(!candidates.length)return;const c=candidates[Math.floor(Math.random()*candidates.length)],attacker=c.a.personality==="tham vọng"?c.a:c.b.personality==="tham vọng"?c.b:(Math.random()<.5?c.a:c.b),defender=attacker.id===c.a.id?c.b:c.a;if(attacker.military<500)return;state.wars.push({ai:attacker.id,bi:defender.id,attacker:attacker.id,defender:defender.id,a:attacker.name,b:defender.name,day:state.day,status:"AI đã triển khai lực lượng; chưa chiếm được đất",lossA:0,lossB:0,progress:0,supply:72,attackOrder:0});attacker.relations[defender.id]=defender.relations[attacker.id]=clamp(c.tension-18);log("AI MỞ CHIẾN DỊCH",attacker.name+" tự quyết định mở chiến dịch quân sự nhằm vào "+defender.name+". Tiền tuyến bắt đầu từ khu vực giáp ranh.");}
//chunfeng
//chunfeng
function invest(id){const p=state.provinces[id];if(p.budget<.5)return toast("Ngân sách không đủ.");p.budget-=.5;p.infrastructure=clamp(p.infrastructure+3);p.gdp*=1.003;log("ĐẦU TƯ",p.name+" đầu tư 0,5 tỷ USD vào hạ tầng.");renderAll();detail(p);}
//chunfeng
function aid(id){const p=state.provinces[id];if(p.budget<.2)return toast("Ngân sách không đủ.");p.budget-=.2;p.food=clamp(p.food+10);p.stability=clamp(p.stability+2);log("AN SINH",p.name+" triển khai gói hỗ trợ lương thực.");renderAll();detail(p);}
//chunfeng
function recruit(id,count){const p=state.provinces[id];count=Math.floor(count);if(count<100||!Number.isFinite(count))return toast("Số quân không hợp lệ.");const cost=count*.00008;if(p.budget<cost)return toast("Ngân sách không đủ.");p.budget-=cost;p.military+=count;p.stability=clamp(p.stability-.1);log("QUỐC PHÒNG",p.name+" tuyển thêm "+fmt(count)+" quân; chi phí mô phỏng $"+fmt(cost)+" tỷ.");renderAll();detail(p);}
//chunfeng
function proposeTreaty(id){const a=state.provinces[id],b=state.provinces.filter(p=>p.id!==id).sort((x,y)=>a.relations[y.id]-a.relations[x.id])[0];a.relations[b.id]=b.relations[a.id]=clamp(a.relations[b.id]+8);addDialogue(a,b,a.name+" gửi đề xuất hiệp định hợp tác kinh tế và hỗ trợ lẫn nhau. "+b.name+" chấp thuận đàm phán sơ bộ.");renderAll();detail(a);}
//chunfeng
function declareWar(ai,bi,force=false){if(ai===bi)return toast("Không thể mở chiến dịch với chính mình.");if(state.wars.some(w=>(Number(w.attacker??w.ai)===ai&&Number(w.defender??w.bi)===bi)||(Number(w.attacker??w.ai)===bi&&Number(w.defender??w.bi)===ai)))return toast("Hai tỉnh đã có mặt trận.");const a=state.provinces[ai],b=state.provinces[bi];if(a.military<500)return toast("Bên tiến công cần ít nhất 500 quân.");if(a.relations[bi]>65&&!force)return toast("Quan hệ còn tốt; chưa có lý do xung đột.");state.wars.push({ai,bi,attacker:ai,defender:bi,a:a.name,b:b.name,day:state.day,status:"lực lượng đang triển khai; chưa chiếm được đất",lossA:0,lossB:0,progress:0,supply:72,attackOrder:0});a.relations[bi]=b.relations[ai]=clamp(a.relations[bi]-35);log("MỞ CHIẾN DỊCH",a.name+" mở chiến dịch quân sự tại biên giới "+b.name+". Lãnh thổ chỉ đổi quyền kiểm soát khi tiền tuyến tiến lên.");renderAll();}
//chunfeng
const DEFAULT_UI={overview:true,map:true,economy:true,diplomacy:true,military:true,events:true,provinceList:true,details:true};
//chunfeng
function getUiPrefs(){return {...DEFAULT_UI};}
//chunfeng
let uiPrefs=getUiPrefs(),glitchClicks=0,glitchReset=null;
//chunfeng
function applyUiPrefs(){$(".feature-hidden").forEach(el=>el.classList.remove("feature-hidden"));if(map)setTimeout(()=>map.invalidateSize(),120);}
//chunfeng
function openSettings(){const box=$("#settings-drawer");box.classList.toggle("open");}
//chunfeng
function buildSettings(){const labels={map:"Bản đồ",overview:"Tổng quan",economy:"Kinh tế",diplomacy:"Ngoại giao & AI",military:"Quốc phòng",events:"Nhật ký",provinceList:"Danh sách tỉnh",details:"Bảng thông tin tỉnh"};$("#settings-options").innerHTML=Object.entries(labels).map(([k,v])=>'<label class="setting-row"><span>'+v+'</span><input type="checkbox" data-ui-pref="'+k+'" '+(uiPrefs[k]?"checked":"")+'></label>').join("");}
//chunfeng
function resolveProvinceId(token){if(token===undefined)return -1;const raw=String(token).trim();if(/^#?\d+$/.test(raw)){const n=Number(raw);return n>=0&&n<state.provinces.length?n:-1;}const clean=raw.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase().replace(/[^a-z0-9]/g,"");return state.provinces.findIndex(p=>p.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase().replace(/[^a-z0-9]/g,"")===clean);}
//chunfeng
function commandHelp(){return "LỆNH CHEAT:\nwar [ID tỉnh tấn công] [ID tỉnh phòng thủ]\npeace [ID tỉnh A] [ID tỉnh B]\nalliance [ID tỉnh A] [ID tỉnh B]\nstatus [ID tỉnh]\nboost [ID tỉnh] [số quân]\nmoney [ID tỉnh] [số ngân sách]\nstability [ID tỉnh] [điểm]\nfood [ID tỉnh] [điểm]\ntech [ID tỉnh] [điểm]\nhelp\n\nID tỉnh xem trong danh sách bên dưới. Ví dụ: war 6 0 = Phú Thọ tấn công Hà Nội.";}
//chunfeng
function runCheatCommand(line){const parts=String(line||"").trim().split(/\s+/);const cmd=(parts.shift()||"").toLowerCase();if(!cmd)return "Chưa nhập lệnh. Gõ help để xem danh sách.";if(cmd==="help")return commandHelp();if(cmd==="war"||cmd==="peace"||cmd==="alliance"){const a=resolveProvinceId(parts[0]),b=resolveProvinceId(parts[1]);if(a<0||b<0)return "ID tỉnh không hợp lệ. Dùng help để xem cách nhập.";if(a===b)return "Hai tỉnh phải khác nhau.";const pa=state.provinces[a],pb=state.provinces[b];if(cmd==="war"){const exists=state.wars.some(w=>(Number(w.attacker??w.ai)===a&&Number(w.defender??w.bi)===b)||(Number(w.attacker??w.ai)===b&&Number(w.defender??w.bi)===a));if(exists)return "Hai tỉnh đang có chiến tranh.";if(pa.military<500)return pa.name+" không đủ 500 quân để mở chiến dịch.";declareWar(a,b,true);return "CHEAT: đã ép "+pa.name+" mở chiến tranh với "+pb.name+".";}if(cmd==="peace"){const before=state.wars.length;state.wars=state.wars.filter(w=>!((Number(w.attacker??w.ai)===a&&Number(w.defender??w.bi)===b)||(Number(w.attacker??w.ai)===b&&Number(w.defender??w.bi)===a)));if(before===state.wars.length)return "Không tìm thấy chiến tranh giữa hai tỉnh.";pa.relations[b]=pb.relations[a]=Math.max(pa.relations[b],pb.relations[a],55);log("HÒA BÌNH",pa.name+" và "+pb.name+" ký lệnh đình chiến bằng cheat.");renderAll();return "Đã chấm dứt chiến tranh giữa "+pa.name+" và "+pb.name+".";}let alliance=state.alliances.find(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a));if(!alliance)state.alliances.push({a,b,day:state.day,year:state.year});pa.relations[b]=pb.relations[a]=100;log("LIÊN MINH",pa.name+" và "+pb.name+" thành lập liên minh.");save();renderAll();return "Đã lập liên minh giữa "+pa.name+" và "+pb.name+".";}const id=resolveProvinceId(parts[0]);if(id<0)return "Không nhận diện được ID tỉnh.";const p=state.provinces[id];if(cmd==="status")return p.name+" (ID "+id+") · Dân số "+fmt(p.population)+" triệu · GRDP "+fmt(p.gdp)+" tỷ USD · Quân số "+fmt(p.military)+" · Ổn định "+fmt(p.stability)+"% · Ngân sách "+fmt(p.budget)+" tỷ USD.";const amount=Number(parts[1]);if(!Number.isFinite(amount)||amount<=0)return "Giá trị phải là số dương.";if(cmd==="boost"){p.military=Math.min(10000000,p.military+Math.round(amount));}else if(cmd==="money"){p.budget=Math.min(1e9,p.budget+amount);}else if(cmd==="stability"){p.stability=clamp(p.stability+amount);}else if(cmd==="food"){p.food=clamp(p.food+amount);}else if(cmd==="tech"){p.technology=clamp(p.technology+amount);}else return "Lệnh không tồn tại. Gõ help.";log("CHEAT", "Lệnh "+cmd+" đã được áp dụng cho "+p.name+".");save();renderAll();return "Đã áp dụng "+cmd+" cho "+p.name+" (ID "+id+").";}
//chunfeng
function openCheatConsole(){const modal=$("#cheat-modal");modal.classList.add("open");$("#cheat-output").textContent=commandHelp();$("#cheat-input").focus();}
//chunfeng
function initHiddenCheatTrigger(){const trigger=$("#glitch-trigger");trigger.addEventListener("click",()=>{glitchClicks++;trigger.classList.add("glitch-hit");clearTimeout(glitchReset);glitchReset=setTimeout(()=>{glitchClicks=0;trigger.classList.remove("glitch-hit");},1800);if(glitchClicks>=5){glitchClicks=0;trigger.classList.remove("glitch-hit");openCheatConsole();}});}
//chunfeng
function switchTab(name){$$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));$$(".panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+name));if(name==="map"&&map)setTimeout(()=>map.invalidateSize(),150);}
$("#tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)switchTab(b.dataset.tab);});
document.addEventListener("click",e=>{const goto=e.target.closest("[data-goto]");if(goto)switchTab(goto.dataset.goto);const card=e.target.closest("[data-id]");if(card){const p=state.provinces[+card.dataset.id];if(p){switchTab("map");detail(p);}}const act=e.target.closest("[data-action]");if(act){const id=selected;({invest:()=>invest(id),food:()=>aid(id),recruit:()=>recruit(id,1000),treaty:()=>proposeTreaty(id)})[act.dataset.action]?.();}});
$("#sort-provinces").addEventListener("change",renderOverview);
$("#pause-btn").onclick=()=>{paused=!paused;renderStats();};
$("#reset-btn").onclick=()=>{if(confirm("Xóa trạng thái mô phỏng hiện tại và bắt đầu lại?")){state=initialState();paused=false;save();renderAll();toast("Đã khởi tạo thế giới mới.");}};
$("#glitch-trigger").onclick=null;initHiddenCheatTrigger();
$("#cheat-close").onclick=()=>$("#cheat-modal").classList.remove("open");
$("#cheat-form").addEventListener("submit",e=>{e.preventDefault();const input=$("#cheat-input"),out=$("#cheat-output");out.textContent=runCheatCommand(input.value);input.value="";});
$("#military-refresh").onclick=renderMilitary;
$("#clear-log").onclick=()=>{state.events=[];save();renderEvents();};
$("#relation-search").addEventListener("input",renderDiplomacy);
selectOptions();applyUiPrefs();document.body.classList.add("compact-mode");initMap();renderAll();log("KHỞI TẠO","Thế giới mô phỏng được khởi tạo với 34 chính quyền cấp tỉnh. Các chỉ số ban đầu là dữ liệu gameplay ước tính.");timer=setInterval(simulateDay,5000);
