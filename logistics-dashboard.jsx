import { useState, useEffect, useRef, useCallback } from "react";

// ─── Themes ───────────────────────────────────────────────────────────────────
const DARK = {
  bg:"#080A0D", surface:"#0F1217", card:"#13171E", border:"#1C2130",
  accent:"#F0A500", accentLo:"#F0A50015", accentMid:"#F0A50038",
  green:"#00C97A", greenLo:"#00C97A15", red:"#FF4B4B", redLo:"#FF4B4B15",
  blue:"#4A9EFF", blueLo:"#4A9EFF15", purple:"#A855F7", purpleLo:"#A855F715",
  orange:"#FF7D3B", orangeLo:"#FF7D3B15",
  text:"#DDE3EC", muted:"#4E5A6E", dim:"#1E2535",
  mono:"'Space Mono',monospace", sans:"'Barlow Condensed',sans-serif",
};
const LIGHT = {
  bg:"#EEF1F6", surface:"#FFFFFF", card:"#F6F8FB", border:"#D8DDE8",
  accent:"#C8860A", accentLo:"#C8860A10", accentMid:"#C8860A30",
  green:"#008C54", greenLo:"#008C5410", red:"#CC2E2E", redLo:"#CC2E2E10",
  blue:"#2168C8", blueLo:"#2168C810", purple:"#7730B8", purpleLo:"#7730B810",
  orange:"#C05A1A", orangeLo:"#C05A1A10",
  text:"#141C2E", muted:"#7A8699", dim:"#DDE2EB",
  mono:"'Space Mono',monospace", sans:"'Barlow Condensed',sans-serif",
};

// ─── Static Data ──────────────────────────────────────────────────────────────
const SHIPMENTS = [
  { id:"SHP-8821", origin:"Shanghai",    dest:"Rotterdam",  status:"In Transit", eta:"May 18", progress:72,  carrier:"MSC",            weight:"24.5t", type:"FCL", value:142800, containers:12, lastUpdate:"Port of Suez, 6h ago",       coords:[[121.4,31.2],[4.5,51.9]]    },
  { id:"SHP-8745", origin:"Los Angeles", dest:"Chicago",    status:"Delayed",    eta:"May 17", progress:45,  carrier:"FedEx Freight",  weight:"3.2t",  type:"LTL", value:18400,  containers:2,  lastUpdate:"I-40 Arizona, 2h ago",        coords:[[-118.2,34.0],[-87.6,41.8]] },
  { id:"SHP-8699", origin:"Dubai",       dest:"Mumbai",     status:"Delivered",  eta:"May 11", progress:100, carrier:"DP World",       weight:"8.7t",  type:"FCL", value:54200,  containers:4,  lastUpdate:"Nhava Sheva Port, delivered",  coords:[[55.3,25.2],[72.8,19.0]]    },
  { id:"SHP-8612", origin:"Hamburg",     dest:"New York",   status:"In Transit", eta:"May 22", progress:31,  carrier:"Hapag-Lloyd",    weight:"18.1t", type:"FCL", value:98700,  containers:8,  lastUpdate:"Atlantic Ocean, 4h ago",      coords:[[9.99,53.5],[-74.0,40.7]]   },
  { id:"SHP-8570", origin:"Singapore",   dest:"Sydney",     status:"At Port",    eta:"May 16", progress:88,  carrier:"Evergreen",      weight:"6.4t",  type:"LCL", value:31500,  containers:3,  lastUpdate:"Port Botany, holding",        coords:[[103.8,1.3],[151.2,-33.9]]  },
  { id:"SHP-8510", origin:"Frankfurt",   dest:"Toronto",    status:"In Transit", eta:"May 19", progress:55,  carrier:"Lufthansa Cargo",weight:"1.1t",  type:"Air", value:22100,  containers:1,  lastUpdate:"Airspace over Iceland",       coords:[[8.68,50.1],[-79.4,43.6]]   },
  { id:"SHP-8490", origin:"Tokyo",       dest:"Vancouver",  status:"In Transit", eta:"May 20", progress:62,  carrier:"NYK Line",       weight:"15.3t", type:"FCL", value:87300,  containers:7,  lastUpdate:"Pacific Ocean, 8h ago",       coords:[[139.7,35.7],[-123.1,49.3]] },
  { id:"SHP-8441", origin:"Mumbai",      dest:"London",     status:"Delayed",    eta:"May 21", progress:28,  carrier:"Maersk",         weight:"11.2t", type:"FCL", value:63900,  containers:5,  lastUpdate:"Colombo Port, customs",       coords:[[72.8,19.0],[-0.12,51.5]]   },
  { id:"SHP-8388", origin:"New York",    dest:"Sao Paulo",  status:"At Port",    eta:"May 15", progress:95,  carrier:"CMA CGM",        weight:"9.8t",  type:"LCL", value:47600,  containers:4,  lastUpdate:"Santos Port, unloading",      coords:[[-74.0,40.7],[-46.6,-23.5]] },
  { id:"SHP-8312", origin:"Rotterdam",   dest:"Nairobi",    status:"In Transit", eta:"May 25", progress:18,  carrier:"MSC",            weight:"7.4t",  type:"FCL", value:39200,  containers:3,  lastUpdate:"Med Sea, 12h ago",            coords:[[4.5,51.9],[36.8,-1.3]]     },
];
const FLEET = [
  { id:"VS-COSMOS",   name:"MV Cosmos Star",    type:"Container", capacity:"18,000 TEU", status:"Underway",    location:"South China Sea", utilization:84, fuel:72, speed:"18.4 kn", nextPort:"Rotterdam",  eta:"Jun 3",  flag:"Panama"          },
  { id:"VS-ARCTIC",   name:"MV Arctic Bridge",  type:"Bulk",      capacity:"82,000 DWT", status:"Loading",     location:"Houston, TX",     utilization:100,fuel:91, speed:"0 kn",    nextPort:"Rotterdam",  eta:"May 21", flag:"Marshall Islands" },
  { id:"VS-SOLARIS",  name:"MV Solaris",        type:"Container", capacity:"14,500 TEU", status:"Underway",    location:"Atlantic Ocean",  utilization:71, fuel:55, speed:"19.1 kn", nextPort:"New York",   eta:"May 22", flag:"Singapore"       },
  { id:"VS-MERIDIAN", name:"MV Meridian Trade", type:"Tanker",    capacity:"110,000 DWT",status:"At Anchor",   location:"Fujairah, UAE",   utilization:0,  fuel:88, speed:"0 kn",    nextPort:"Mumbai",     eta:"May 19", flag:"Liberia"         },
  { id:"VS-ORION",    name:"MV Orion Express",  type:"Container", capacity:"8,500 TEU",  status:"Underway",    location:"Indian Ocean",    utilization:92, fuel:43, speed:"20.2 kn", nextPort:"Singapore",  eta:"May 17", flag:"Hong Kong"       },
  { id:"VS-POLARIS",  name:"MV Polaris",        type:"RoRo",      capacity:"6,800 cars", status:"Unloading",   location:"Bremerhaven, DE", utilization:100,fuel:78, speed:"0 kn",    nextPort:"Sheerness",  eta:"May 18", flag:"Cyprus"          },
  { id:"VS-THUNDER",  name:"MV Thunder Bay",    type:"Bulk",      capacity:"65,000 DWT", status:"Underway",    location:"Pacific Ocean",   utilization:88, fuel:61, speed:"14.7 kn", nextPort:"Vancouver",  eta:"May 25", flag:"Bahamas"         },
  { id:"VS-AURORA",   name:"MV Aurora",         type:"Container", capacity:"22,000 TEU", status:"Maintenance", location:"Gdansk, PL",      utilization:0,  fuel:100,speed:"0 kn",    nextPort:"Hamburg",    eta:"Jun 1",  flag:"Panama"          },
];
const CARRIERS = [
  { name:"MSC",            rating:4.7, onTime:93, shipments:41, revenue:840000, incidents:1, avgDays:22, trend:"+8%",  tier:"Gold"   },
  { name:"Maersk",         rating:4.5, onTime:91, shipments:28, revenue:612000, incidents:2, avgDays:21, trend:"+3%",  tier:"Gold"   },
  { name:"Hapag-Lloyd",    rating:4.3, onTime:89, shipments:22, revenue:481000, incidents:3, avgDays:24, trend:"+1%",  tier:"Silver" },
  { name:"Evergreen",      rating:4.1, onTime:87, shipments:18, revenue:352000, incidents:2, avgDays:20, trend:"-2%",  tier:"Silver" },
  { name:"CMA CGM",        rating:4.4, onTime:90, shipments:16, revenue:298000, incidents:1, avgDays:23, trend:"+5%",  tier:"Silver" },
  { name:"FedEx Freight",  rating:4.6, onTime:95, shipments:14, revenue:187000, incidents:0, avgDays:3,  trend:"+12%", tier:"Gold"   },
  { name:"NYK Line",       rating:4.2, onTime:88, shipments:12, revenue:221000, incidents:2, avgDays:19, trend:"+4%",  tier:"Silver" },
  { name:"DP World",       rating:4.0, onTime:85, shipments:9,  revenue:143000, incidents:3, avgDays:8,  trend:"-5%",  tier:"Bronze" },
  { name:"Lufthansa Cargo",rating:4.8, onTime:97, shipments:7,  revenue:98000,  incidents:0, avgDays:2,  trend:"+15%", tier:"Gold"   },
];
const ROUTES = [
  { route:"Asia-Europe",   volume:38, trend:"+12%", shipments:108, avgDays:24, revenue:"$2.1M", carriers:["MSC","Maersk","Hapag-Lloyd"] },
  { route:"Trans-Pacific", volume:27, trend:"+5%",  shipments:76,  avgDays:18, revenue:"$1.4M", carriers:["Evergreen","NYK Line","CMA CGM"] },
  { route:"US Domestic",   volume:19, trend:"-3%",  shipments:54,  avgDays:4,  revenue:"$0.6M", carriers:["FedEx Freight","UPS","XPO"] },
  { route:"Middle East",   volume:10, trend:"+18%", shipments:28,  avgDays:9,  revenue:"$0.5M", carriers:["DP World","Maersk"] },
  { route:"Other",         volume:6,  trend:"+2%",  shipments:18,  avgDays:14, revenue:"$0.3M", carriers:["Various"] },
];
const WEEKLY = [
  { day:"Mon", shipments:42, revenue:128, onTime:91, cost:84 },
  { day:"Tue", shipments:58, revenue:174, onTime:88, cost:112 },
  { day:"Wed", shipments:51, revenue:153, onTime:94, cost:96 },
  { day:"Thu", shipments:67, revenue:201, onTime:86, cost:138 },
  { day:"Fri", shipments:73, revenue:219, onTime:92, cost:151 },
  { day:"Sat", shipments:38, revenue:114, onTime:95, cost:72 },
  { day:"Sun", shipments:29, revenue:87,  onTime:97, cost:58 },
];
const ALERTS_INIT = [
  { id:1, type:"DELAY",    sev:"high",   msg:"SHP-8745 delayed 2 days — severe weather on I-40",           time:"14m ago", sid:"SHP-8745", resolved:false },
  { id:2, type:"CUSTOMS",  sev:"high",   msg:"SHP-8612 held at Hamburg customs — documents required",      time:"1h ago",  sid:"SHP-8612", resolved:false },
  { id:3, type:"CAPACITY", sev:"medium", msg:"Rotterdam hub 94% capacity — rerouting recommended",         time:"2h ago",  sid:null,        resolved:false },
  { id:4, type:"INFO",     sev:"low",    msg:"SHP-8510 departed Frankfurt International on schedule",       time:"3h ago",  sid:"SHP-8510", resolved:true  },
  { id:5, type:"WEATHER",  sev:"medium", msg:"Typhoon watch: South China Sea — 3 shipments affected",      time:"5h ago",  sid:null,        resolved:false },
  { id:6, type:"INFO",     sev:"low",    msg:"SHP-8699 delivered to Nhava Sheva Port, Mumbai",              time:"8h ago",  sid:"SHP-8699", resolved:true  },
  { id:7, type:"RATE",     sev:"medium", msg:"Fuel surcharge +4.2% effective June 1",                      time:"1d ago",  sid:null,        resolved:false },
];
const NOTIF_FEED = [
  { id:1, icon:"🚢", text:"SHP-8821 passed Suez Canal checkpoint",   time:"2m ago",  read:false },
  { id:2, icon:"⚠️", text:"SHP-8745 ETA updated: +2 days",           time:"14m ago", read:false },
  { id:3, icon:"✅", text:"SHP-8699 delivered successfully",          time:"1h ago",  read:false },
  { id:4, icon:"📋", text:"Hamburg customs: SHP-8612 hold issued",    time:"1h ago",  read:true  },
  { id:5, icon:"⛽", text:"VS-ORION fuel level below 50% threshold",  time:"2h ago",  read:true  },
  { id:6, icon:"🌩", text:"Weather alert: South China Sea route",     time:"5h ago",  read:true  },
  { id:7, icon:"📦", text:"SHP-8388 unloading commenced at Santos",   time:"6h ago",  read:true  },
];

// Finance data
const MONTHLY_FINANCE = [
  { month:"Jan", revenue:1420, cost:980,  profit:440, shipments:312 },
  { month:"Feb", revenue:1580, cost:1060, profit:520, shipments:341 },
  { month:"Mar", revenue:1750, cost:1140, profit:610, shipments:378 },
  { month:"Apr", revenue:1690, cost:1090, profit:600, shipments:362 },
  { month:"May", revenue:1847, cost:1180, profit:667, shipments:390 },
  { month:"Jun", revenue:1920, cost:1210, profit:710, shipments:405 }, // forecast
  { month:"Jul", revenue:2010, cost:1250, profit:760, shipments:421 }, // forecast
  { month:"Aug", revenue:2080, cost:1280, profit:800, shipments:435 }, // forecast
];
const INVOICES = [
  { id:"INV-2441", client:"GlobalTrade Co.",  amount:142800, status:"Paid",     due:"May 1",  issued:"Apr 15", shipment:"SHP-8821" },
  { id:"INV-2440", client:"Meridian Imports", amount:98700,  status:"Pending",  due:"May 20", issued:"Apr 30", shipment:"SHP-8612" },
  { id:"INV-2439", client:"Pacific Hub Ltd.", amount:87300,  status:"Pending",  due:"May 22", issued:"May 2",  shipment:"SHP-8490" },
  { id:"INV-2438", client:"Euro Cargo GmbH",  amount:63900,  status:"Overdue",  due:"May 10", issued:"Apr 20", shipment:"SHP-8441" },
  { id:"INV-2437", client:"SunTrade Asia",    amount:54200,  status:"Paid",     due:"Apr 28", issued:"Apr 10", shipment:"SHP-8699" },
  { id:"INV-2436", client:"AmeriFreight LLC", amount:47600,  status:"Paid",     due:"May 5",  issued:"Apr 18", shipment:"SHP-8388" },
  { id:"INV-2435", client:"RouteMax Inc.",    amount:39200,  status:"Pending",  due:"May 30", issued:"May 5",  shipment:"SHP-8312" },
  { id:"INV-2434", client:"AfroBridge Ltd.",  amount:31500,  status:"Paid",     due:"Apr 22", issued:"Apr 5",  shipment:"SHP-8570" },
];
const COST_BREAKDOWN = [
  { label:"Fuel & Bunker",    value:34, color:"#F0A500" },
  { label:"Port Fees",        value:18, color:"#4A9EFF" },
  { label:"Labor",            value:15, color:"#00C97A" },
  { label:"Insurance",        value:12, color:"#A855F7" },
  { label:"Customs & Duties", value:11, color:"#FF7D3B" },
  { label:"Maintenance",      value:6,  color:"#FF4B4B" },
  { label:"Other",            value:4,  color:"#4E5A6E" },
];
// Analytics data
const FORECAST_DATA = [
  { month:"Jan", actual:1420, forecast:null },
  { month:"Feb", actual:1580, forecast:null },
  { month:"Mar", actual:1750, forecast:null },
  { month:"Apr", actual:1690, forecast:null },
  { month:"May", actual:1847, forecast:1847 },
  { month:"Jun", actual:null, forecast:1940 },
  { month:"Jul", actual:null, forecast:2030 },
  { month:"Aug", actual:null, forecast:2120 },
  { month:"Sep", actual:null, forecast:2200 },
];
const HEATMAP_DATA = Array.from({length:7},(_,row)=>Array.from({length:24},(_,col)=>{
  const base = [30,25,20,18,22,35,48,62,74,81,85,88,84,82,80,76,70,65,58,50,44,40,36,32][col];
  const dayMult = [0.9,1.0,1.1,1.0,1.05,0.7,0.6][row];
  return Math.round(base*dayMult + (Math.random()*10-5));
}));

// ─── Primitives ───────────────────────────────────────────────────────────────
function Num({ v, d=900 }) {
  const [n,setN]=useState(0); const r=useRef(null);
  useEffect(()=>{ r.current=null; const t=parseFloat(v)||0; const f=(ts)=>{ if(!r.current)r.current=ts; const p=Math.min((ts-r.current)/d,1); setN(Math.round((1-Math.pow(1-p,3))*t)); if(p<1)requestAnimationFrame(f); }; requestAnimationFrame(f); },[v]);
  return <>{n.toLocaleString()}</>;
}
function Spark({ data, color, w=72, h=28 }) {
  const mn=Math.min(...data),mx=Math.max(...data),rng=mx-mn||1;
  const pts=data.map((v,i)=>`${(i/(data.length-1))*w},${h-((v-mn)/rng)*(h-5)-2}`).join(" ");
  const [lx,ly]=pts.split(" ").pop().split(",");
  return (<svg width={w} height={h} style={{overflow:"visible"}}><polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.65"/><circle cx={lx} cy={ly} r="2.5" fill={color}/></svg>);
}
function PBar({ v, c, h=3, dim }) {
  return (<div style={{height:h,background:dim,borderRadius:h}}><div style={{width:`${Math.min(v,100)}%`,height:"100%",background:c,borderRadius:h,transition:"width 1s ease"}}/></div>);
}
function Tag({ children, color }) {
  return (<span style={{fontSize:9,letterSpacing:1,padding:"2px 7px",borderRadius:2,border:`1px solid ${color}44`,color,background:`${color}12`,fontFamily:"'Space Mono',monospace"}}>{children}</span>);
}
function Badge({ status, C }) {
  const m={"In Transit":{c:C.blue,l:"IN TRANSIT"},"Delayed":{c:C.red,l:"DELAYED"},"Delivered":{c:C.green,l:"DELIVERED"},"At Port":{c:C.accent,l:"AT PORT"},"Underway":{c:C.blue,l:"UNDERWAY"},"Loading":{c:C.accent,l:"LOADING"},"Unloading":{c:C.orange,l:"UNLOADING"},"At Anchor":{c:C.purple,l:"AT ANCHOR"},"Maintenance":{c:C.muted,l:"MAINTENANCE"},"Paid":{c:C.green,l:"PAID"},"Pending":{c:C.accent,l:"PENDING"},"Overdue":{c:C.red,l:"OVERDUE"}};
  const cfg=m[status]||{c:C.muted,l:status.toUpperCase()};
  return (<span style={{display:"inline-flex",alignItems:"center",gap:5,background:`${cfg.c}14`,borderRadius:3,padding:"3px 8px"}}><span style={{width:5,height:5,borderRadius:"50%",background:cfg.c,display:"inline-block"}}/><span style={{fontSize:9,color:cfg.c,letterSpacing:1.2,fontFamily:"'Space Mono',monospace"}}>{cfg.l}</span></span>);
}
function Card({ children, C, style={} }) {
  return (<div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"14px 16px",...style}}>{children}</div>);
}
function SectionLabel({ children, C }) {
  return (<div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>{children}</div>);
}

// ─── Bar Chart ────────────────────────────────────────────────────────────────
function BarChart({ data, metric, color, label, height=90, C }) {
  const max=Math.max(...data.map(d=>d[metric])); const [hov,setHov]=useState(null);
  return (<div><SectionLabel C={C}>{label}</SectionLabel><div style={{display:"flex",alignItems:"flex-end",gap:5,height}}>{data.map((d,i)=>{const h=Math.max((d[metric]/max)*(height-20),3),iH=hov===i;return(<div key={i} onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)} style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1,gap:4,cursor:"default"}}>{iH&&<span style={{fontSize:9,fontFamily:"'Space Mono',monospace",color:C.text,background:C.card,border:`1px solid ${C.border}`,borderRadius:2,padding:"2px 5px",whiteSpace:"nowrap"}}>{d[metric]}{metric==="onTime"?"%":""}</span>}<div style={{width:"100%",height:h,background:iH?color:`${color}55`,borderRadius:"2px 2px 0 0",transition:"all 0.2s"}}/><span style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace"}}>{d.day}</span></div>);})}</div></div>);
}

// ─── World Map ────────────────────────────────────────────────────────────────
function WorldMap({ shipments, C }) {
  const W=700,H=340,proj=([lon,lat])=>[((lon+180)/360)*W,((90-lat)/180)*H];
  const [off,setOff]=useState(0);
  useEffect(()=>{let f;const t=()=>{setOff(p=>(p+0.5)%120);f=requestAnimationFrame(t);};f=requestAnimationFrame(t);return()=>cancelAnimationFrame(f);},[]);
  const lands=["M 80,60 L 160,50 L 200,80 L 210,130 L 170,160 L 120,180 L 80,160 L 60,100 Z","M 155,195 L 185,185 L 200,220 L 190,290 L 160,305 L 140,270 L 140,230 Z","M 320,50 L 380,45 L 400,65 L 380,90 L 330,95 L 310,75 Z","M 320,105 L 385,100 L 400,140 L 390,210 L 355,240 L 320,210 L 305,160 L 315,125 Z","M 400,40 L 560,35 L 590,70 L 580,120 L 520,145 L 460,140 L 410,110 L 395,70 Z","M 530,220 L 590,215 L 610,245 L 595,275 L 555,280 L 525,255 Z","M 200,20 L 250,15 L 265,40 L 235,55 L 195,45 Z"];
  const active=shipments.filter(s=>s.status!=="Delivered");
  const sc={"In Transit":C.blue,"Delayed":C.red,"At Port":C.accent};
  return (<div style={{position:"relative",background:"#05070A",borderRadius:4,overflow:"hidden"}}><svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:"auto",display:"block"}}>{Array.from({length:7},(_,i)=><line key={`h${i}`} x1={0} y1={(i/6)*H} x2={W} y2={(i/6)*H} stroke={C.border} strokeWidth="0.4"/>)}{Array.from({length:13},(_,i)=><line key={`v${i}`} x1={(i/12)*W} y1={0} x2={(i/12)*W} y2={H} stroke={C.border} strokeWidth="0.4"/>)}{lands.map((d,i)=><path key={i} d={d} fill={C.dim} stroke={C.border} strokeWidth="0.8"/>)}{active.map((s,i)=>{const [x1,y1]=proj(s.coords[0]),[x2,y2]=proj(s.coords[1]),mx=(x1+x2)/2,my=Math.min(y1,y2)-38,path=`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`,col=sc[s.status]||C.blue;return(<g key={s.id}><path d={path} fill="none" stroke={col} strokeWidth="1" opacity="0.18"/><path d={path} fill="none" stroke={col} strokeWidth="1.5" opacity="0.75" strokeDasharray="8 180" strokeDashoffset={-(off*2.2+i*22)%188}/><circle cx={x1} cy={y1} r="3.5" fill={col} opacity="0.9"/><circle cx={x1} cy={y1} r="6.5" fill="none" stroke={col} strokeWidth="0.8" opacity="0.25"/><circle cx={x2} cy={y2} r="2.8" fill="#05070A" stroke={col} strokeWidth="1.5" opacity="0.9"/><text x={x2+5} y={y2-5} fill={C.muted} fontSize="6.5" fontFamily="'Space Mono',monospace">{s.id}</text></g>);})}</svg><div style={{position:"absolute",bottom:8,right:10,display:"flex",gap:14}}>{[["In Transit",C.blue],["Delayed",C.red],["At Port",C.accent]].map(([l,col])=>(<div key={l} style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:10,height:2,background:col}}/><span style={{fontSize:8,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:1}}>{l.toUpperCase()}</span></div>))}</div></div>);
}

// ─── Detail Panel ──────────────────────────────────────────────────────────────
function DetailPanel({ shipment, onClose, C }) {
  const sc={"In Transit":C.blue,"Delayed":C.red,"Delivered":C.green,"At Port":C.accent};
  const col=sc[shipment.status]||C.muted;
  const steps=["Order Placed","Pickup","Origin Port","In Transit","Destination Port","Delivered"];
  const dates=["May 2","May 4","May 6","May 8",shipment.eta,"—"];
  const done=[true,true,true,shipment.progress>=50,shipment.progress>=90,shipment.status==="Delivered"];
  return (
    <div style={{position:"fixed",top:0,right:0,bottom:0,width:400,background:C.surface,borderLeft:`1px solid ${C.border}`,zIndex:200,display:"flex",flexDirection:"column",animation:"slideInRight 0.22s ease"}}>
      <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:4}}>SHIPMENT DETAIL</div><div style={{fontSize:22,fontWeight:900,color:C.accent,fontFamily:"'Space Mono',monospace"}}>{shipment.id}</div></div>
        <button onClick={onClose} style={{background:C.dim,border:"none",color:C.muted,cursor:"pointer",width:30,height:30,borderRadius:4,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"16px 20px",display:"flex",flexDirection:"column",gap:10}}>
        <Card C={C}><SectionLabel C={C}>ROUTE</SectionLabel><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}><div style={{textAlign:"center"}}><div style={{fontSize:14,fontWeight:700,color:C.text}}>{shipment.origin}</div><div style={{fontSize:8,color:C.muted,fontFamily:"'Space Mono',monospace",marginTop:2}}>ORIGIN</div></div><div style={{flex:1,position:"relative",height:2,background:C.dim}}><div style={{position:"absolute",left:0,top:0,height:"100%",width:`${shipment.progress}%`,background:col}}/><div style={{position:"absolute",top:"50%",left:`${shipment.progress}%`,transform:"translate(-50%,-50%)",width:10,height:10,background:col,borderRadius:"50%",boxShadow:`0 0 8px ${col}`}}/></div><div style={{textAlign:"center"}}><div style={{fontSize:14,fontWeight:700,color:C.text}}>{shipment.dest}</div><div style={{fontSize:8,color:C.muted,fontFamily:"'Space Mono',monospace",marginTop:2}}>DEST</div></div></div><div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace"}}>Progress</span><span style={{fontSize:9,color:col,fontFamily:"'Space Mono',monospace"}}>{shipment.progress}%</span></div></Card>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>{[["Status",<Badge status={shipment.status} C={C}/>],["ETA",<span style={{fontFamily:"'Space Mono',monospace",fontSize:13,color:C.text}}>{shipment.eta}</span>],["Carrier",<span style={{fontSize:12,color:C.text}}>{shipment.carrier}</span>],["Type",<Tag color={C.blue}>{shipment.type}</Tag>],["Weight",<span style={{fontFamily:"'Space Mono',monospace",fontSize:13,color:C.text}}>{shipment.weight}</span>],["Value",<span style={{fontFamily:"'Space Mono',monospace",fontSize:13,color:C.green}}>${shipment.value.toLocaleString()}</span>],["Containers",<span style={{fontFamily:"'Space Mono',monospace",fontSize:13,color:C.text}}>{shipment.containers}</span>]].map(([l,v])=>(<div key={l} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:4,padding:"10px 12px"}}><div style={{fontSize:8,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,marginBottom:5}}>{l.toUpperCase()}</div>{v}</div>))}</div>
        <div style={{background:C.accentLo,border:`1px solid ${C.accentMid}`,borderRadius:4,padding:"10px 14px",display:"flex",gap:8}}><span style={{fontSize:14}}>📍</span><div><div style={{fontSize:8,color:C.accent,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,marginBottom:3}}>LAST UPDATE</div><div style={{fontSize:12,color:C.text}}>{shipment.lastUpdate}</div></div></div>
        <Card C={C}><SectionLabel C={C}>JOURNEY TIMELINE</SectionLabel>{steps.map((step,i)=>(<div key={i} style={{display:"flex",gap:10}}><div style={{display:"flex",flexDirection:"column",alignItems:"center"}}><div style={{width:10,height:10,borderRadius:"50%",border:`2px solid ${done[i]?col:C.border}`,background:done[i]?col:C.dim,zIndex:1}}/>{i<steps.length-1&&<div style={{width:1,height:22,background:done[i]?`${col}44`:C.border}}/>}</div><div style={{paddingBottom:i<steps.length-1?12:0,flex:1,display:"flex",justifyContent:"space-between"}}><span style={{fontSize:12,color:done[i]?C.text:C.muted}}>{step}</span><span style={{fontSize:10,color:C.muted,fontFamily:"'Space Mono',monospace"}}>{dates[i]}</span></div></div>))}</Card>
      </div>
      <div style={{padding:"12px 20px",borderTop:`1px solid ${C.border}`,display:"flex",gap:8}}>
        <button style={{flex:1,background:C.accentLo,border:`1px solid ${C.accentMid}`,color:C.accent,borderRadius:4,padding:"9px",fontSize:12,fontWeight:700,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:1,cursor:"pointer"}}>TRACK LIVE</button>
        <button style={{flex:1,background:C.dim,border:`1px solid ${C.border}`,color:C.text,borderRadius:4,padding:"9px",fontSize:12,fontWeight:700,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:1,cursor:"pointer"}}>EXPORT DOC</button>
      </div>
    </div>
  );
}

// ─── Metric Card Row ──────────────────────────────────────────────────────────
function MetricCards({ metrics, C }) {
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
      {metrics.map((m,i)=>(
        <div key={i} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"16px 18px",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${m.color},transparent)`}}/>
          <div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>{m.label}</div>
          <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between"}}>
            <div>
              <div style={{fontSize:28,fontWeight:900,fontFamily:"'Space Mono',monospace",lineHeight:1,color:C.text}}>{m.prefix||""}<Num v={m.value}/>{m.suffix}</div>
              <div style={{fontSize:10,color:m.trendUp===false?C.red:C.green,fontFamily:"'Space Mono',monospace",marginTop:5}}>{m.trendUp===false?"↓":"↑"} {m.trend}<span style={{color:C.muted}}> vs last wk</span></div>
            </div>
            <Spark data={m.spark} color={m.color}/>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────
function OverviewTab({ liveRevenue, C }) {
  const metrics=[
    {label:"Active Shipments",value:284,suffix:"",trend:"+12",color:C.accent,spark:[210,230,245,260,270,280,284]},
    {label:"On-Time Rate",value:91,suffix:"%",trend:"+2.1",color:C.green,spark:[86,88,87,90,89,91,91]},
    {label:"Avg Transit Days",value:8,suffix:"d",trend:"-0.4",color:C.blue,spark:[9,9,8,9,8,8,8]},
    {label:"Weekly Revenue",value:liveRevenue,suffix:"",trend:"+8.3",color:C.accent,spark:[42,58,51,67,73,38,29],prefix:"$"},
  ];
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <MetricCards metrics={metrics} C={C}/>
      <Card C={C} style={{padding:"14px 16px"}}>
        <div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:10}}>GLOBAL SHIPMENT TRACKER&nbsp;·&nbsp;<span style={{color:C.green}}>{SHIPMENTS.filter(s=>s.status!=="Delivered").length} ACTIVE ROUTES</span></div>
        <WorldMap shipments={SHIPMENTS} C={C}/>
      </Card>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 260px",gap:10}}>
        {[{label:"Shipments / Day",metric:"shipments",color:C.accent},{label:"Revenue (×$1K)",metric:"revenue",color:C.blue},{label:"On-Time Rate %",metric:"onTime",color:C.green}].map((ch,i)=>(
          <Card key={i} C={C}><BarChart data={WEEKLY} metric={ch.metric} color={ch.color} label={ch.label} C={C}/></Card>
        ))}
        <Card C={C}>
          <SectionLabel C={C}>PERFORMANCE KPIs</SectionLabel>
          {[["Fleet Util.",84,C.accent],["Warehouse Fill",67,C.blue],["Claims Rate",2,C.green],["Carbon Offset",41,C.purple]].map(([l,v,c])=>(
            <div key={l} style={{marginBottom:10}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:11,color:C.text}}>{l}</span><span style={{fontSize:10,color:c,fontFamily:"'Space Mono',monospace"}}>{v}%</span></div><PBar v={v} c={c} dim={C.dim}/></div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ─── Shipments Tab ────────────────────────────────────────────────────────────
function ShipmentsTab({ onSelect, selected, C }) {
  const [filter,setFilter]=useState("All");
  const [search,setSearch]=useState("");
  const [sort,setSort]=useState({col:null,dir:1});
  let rows=SHIPMENTS.filter(s=>filter==="All"||s.status===filter).filter(s=>!search||[s.id,s.origin,s.dest,s.carrier].some(v=>v.toLowerCase().includes(search.toLowerCase())));
  if(sort.col)rows=[...rows].sort((a,b)=>(typeof a[sort.col]==="number"?a[sort.col]-b[sort.col]:String(a[sort.col]).localeCompare(String(b[sort.col])))*sort.dir);
  const Th=({col,ch})=>(<th onClick={()=>setSort(s=>({col,dir:s.col===col?-s.dir:1}))} style={{padding:"8px 14px",textAlign:"left",fontSize:9,letterSpacing:2,color:sort.col===col?C.accent:C.muted,fontFamily:"'Space Mono',monospace",textTransform:"uppercase",fontWeight:400,cursor:"pointer",userSelect:"none",whiteSpace:"nowrap"}}>{ch}{sort.col===col?(sort.dir===1?" ↑":" ↓"):""}</th>);
  const exportCSV=()=>{const hdr=["ID","Origin","Destination","Carrier","Type","Weight","Value","ETA","Progress","Status"];const body=rows.map(s=>[s.id,s.origin,s.dest,s.carrier,s.type,s.weight,`$${s.value}`,s.eta,`${s.progress}%`,s.status].join(","));const blob=new Blob([[hdr,...body].join("\n")],{type:"text/csv"});const url=URL.createObjectURL(blob);Object.assign(document.createElement("a"),{href:url,download:"nexus-shipments.csv"}).click();};
  return (
    <div>
      <div style={{display:"flex",gap:10,marginBottom:12,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{flex:1,minWidth:200,position:"relative"}}><span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:C.muted,fontSize:14,pointerEvents:"none"}}>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search shipments…" style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"8px 12px 8px 32px",color:C.text,fontSize:13,fontFamily:"'Barlow Condensed',sans-serif",outline:"none"}}/></div>
        {["All","In Transit","Delayed","At Port","Delivered"].map(f=>(<button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?C.accentLo:"none",border:`1px solid ${filter===f?C.accentMid:C.border}`,borderRadius:3,padding:"6px 12px",fontSize:11,fontWeight:600,letterSpacing:1,color:filter===f?C.accent:C.muted,cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",transition:"all 0.15s",whiteSpace:"nowrap"}}>{f}</button>))}
        <span style={{fontSize:10,color:C.muted,fontFamily:"'Space Mono',monospace",whiteSpace:"nowrap"}}>{rows.length} results</span>
        <button onClick={exportCSV} style={{background:C.dim,border:`1px solid ${C.border}`,borderRadius:3,padding:"6px 12px",fontSize:11,fontWeight:600,letterSpacing:1,color:C.muted,cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",display:"flex",alignItems:"center",gap:5}}>⬇ CSV</button>
      </div>
      <Card C={C} style={{padding:0,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:`1px solid ${C.border}`,background:C.card}}><Th col="id" ch="ID"/><Th col="origin" ch="Origin"/><Th col="dest" ch="Dest."/><Th col="carrier" ch="Carrier"/><Th col="type" ch="Type"/><Th col="weight" ch="Weight"/><Th col="value" ch="Value"/><Th col="eta" ch="ETA"/><Th col="progress" ch="Progress"/><Th col="status" ch="Status"/></tr></thead>
          <tbody>{rows.map(s=>(<tr key={s.id} onClick={()=>onSelect(s)} style={{borderBottom:`1px solid ${C.border}`,cursor:"pointer",background:selected?.id===s.id?C.dim:"transparent",transition:"background 0.1s"}} onMouseEnter={e=>{if(selected?.id!==s.id)e.currentTarget.style.background=C.card;}} onMouseLeave={e=>{e.currentTarget.style.background=selected?.id===s.id?C.dim:"transparent";}}><td style={{padding:"10px 14px",fontFamily:"'Space Mono',monospace",fontSize:11,color:C.accent}}>{s.id}</td><td style={{padding:"10px 14px",fontSize:12,color:C.text}}>{s.origin}</td><td style={{padding:"10px 14px",fontSize:12,color:C.text}}>{s.dest}</td><td style={{padding:"10px 14px",fontSize:11,color:C.muted}}>{s.carrier}</td><td style={{padding:"10px 14px"}}><Tag color={C.blue}>{s.type}</Tag></td><td style={{padding:"10px 14px",fontSize:11,fontFamily:"'Space Mono',monospace",color:C.muted}}>{s.weight}</td><td style={{padding:"10px 14px",fontSize:11,fontFamily:"'Space Mono',monospace",color:C.green}}>${s.value.toLocaleString()}</td><td style={{padding:"10px 14px",fontSize:11,fontFamily:"'Space Mono',monospace",color:C.text}}>{s.eta}</td><td style={{padding:"10px 14px",minWidth:120}}><div style={{display:"flex",alignItems:"center",gap:7}}><div style={{flex:1}}><PBar v={s.progress} c={s.progress===100?C.green:C.accent} dim={C.dim}/></div><span style={{fontSize:9,fontFamily:"'Space Mono',monospace",color:C.muted}}>{s.progress}%</span></div></td><td style={{padding:"10px 14px"}}><Badge status={s.status} C={C}/></td></tr>))}</tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── Routes Tab ───────────────────────────────────────────────────────────────
function RoutesTab({ C }) {
  const colors=[C.accent,C.blue,C.green,C.purple,C.muted],[hov,setHov]=useState(null);
  const months=["J","F","M","A","M","J","J","A","S","O","N","D"];
  const trends={"Asia-Europe":[88,92,97,103,108,115,119,122,115,118,112,108],"Trans-Pacific":[60,63,68,71,74,76,79,78,75,77,73,76],"US Domestic":[58,56,55,57,55,54,56,55,53,55,52,54],"Middle East":[18,19,21,22,24,25,27,26,27,28,26,28],"Other":[12,13,14,14,15,16,16,17,16,17,17,18]};
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10}}>
        {ROUTES.map((r,i)=>(<div key={i} onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)} style={{background:C.surface,border:`1px solid ${hov===i?colors[i]+"55":C.border}`,borderRadius:4,padding:"14px 16px",cursor:"default",transition:"border-color 0.2s",position:"relative",overflow:"hidden"}}><div style={{position:"absolute",bottom:0,left:0,right:0,height:2,background:hov===i?colors[i]:"transparent",transition:"background 0.2s"}}/><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,marginBottom:8}}>{r.route.toUpperCase()}</div><div style={{fontSize:28,fontWeight:900,fontFamily:"'Space Mono',monospace",color:colors[i]}}>{r.volume}<span style={{fontSize:12,color:C.muted}}>%</span></div><div style={{fontSize:10,color:r.trend.startsWith("+")?C.green:C.red,fontFamily:"'Space Mono',monospace",marginTop:4}}>{r.trend} MoM</div><div style={{marginTop:10}}>{[["Shipments",r.shipments],["Avg Days",r.avgDays+"d"],["Revenue",r.revenue]].map(([l,v])=>(<div key={l} style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:9,color:C.muted}}>{l}</span><span style={{fontSize:9,fontFamily:"'Space Mono',monospace",color:C.text}}>{v}</span></div>))}</div></div>))}
      </div>
      <Card C={C}>
        <SectionLabel C={C}>MONTHLY SHIPMENT VOLUME BY ROUTE (2025)</SectionLabel>
        <div style={{display:"flex",gap:24}}><div style={{flex:1}}><svg viewBox="0 0 600 180" style={{width:"100%",overflow:"visible"}}>{[0,1,2,3,4].map(i=><line key={i} x1={0} y1={i*45} x2={600} y2={i*45} stroke={C.border} strokeWidth="0.5"/>)}{ROUTES.map((r,ri)=>{const data=trends[r.route],pts=data.map((v,i)=>`${(i/11)*580+10},${180-(v/130)*170}`).join(" ");return(<g key={ri}><polyline points={pts} fill="none" stroke={colors[ri]} strokeWidth="1.5" strokeLinejoin="round" opacity={hov===null||hov===ri?0.85:0.12} style={{transition:"opacity 0.2s"}}/>{data.map((v,i)=>(<circle key={i} cx={(i/11)*580+10} cy={180-(v/130)*170} r="2" fill={colors[ri]} opacity={hov===null||hov===ri?0.9:0.12} style={{transition:"opacity 0.2s"}}/>))}</g>);})} {months.map((m,i)=><text key={i} x={(i/11)*580+10} y={195} textAnchor="middle" fill={C.muted} fontSize="9" fontFamily="'Space Mono',monospace">{m}</text>)}</svg></div><div style={{display:"flex",flexDirection:"column",justifyContent:"center",gap:10,minWidth:130}}>{ROUTES.map((r,i)=>(<div key={i} onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)} style={{display:"flex",alignItems:"center",gap:8,cursor:"default",opacity:hov===null||hov===i?1:0.35,transition:"opacity 0.2s"}}><div style={{width:18,height:2,background:colors[i]}}/><span style={{fontSize:11,color:C.text}}>{r.route}</span></div>))}</div></div>
      </Card>
    </div>
  );
}

// ─── Fleet Tab ────────────────────────────────────────────────────────────────
function FleetTab({ C }) {
  const [filter,setFilter]=useState("All");
  const typeColors={"Container":C.blue,"Bulk":C.accent,"Tanker":C.purple,"RoRo":C.green};
  const filtered=FLEET.filter(v=>filter==="All"||v.type===filter);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        {[["Total Vessels",FLEET.length,C.text],[" Underway",FLEET.filter(v=>v.status==="Underway").length,C.blue],["In Port",FLEET.filter(v=>["Loading","Unloading","At Anchor"].includes(v.status)).length,C.accent],["Maintenance",FLEET.filter(v=>v.status==="Maintenance").length,C.red]].map(([l,v,c])=>(<div key={l} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"14px 16px",position:"relative",overflow:"hidden"}}><div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${c},transparent)`}}/><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:6}}>{String(l).trim().toUpperCase()}</div><div style={{fontSize:32,fontWeight:900,fontFamily:"'Space Mono',monospace",color:c}}>{v}</div></div>))}
      </div>
      <div style={{display:"flex",gap:8}}>
        {["All","Container","Bulk","Tanker","RoRo"].map(t=>(<button key={t} onClick={()=>setFilter(t)} style={{background:filter===t?C.accentLo:"none",border:`1px solid ${filter===t?C.accentMid:C.border}`,borderRadius:3,padding:"6px 12px",fontSize:11,fontWeight:600,letterSpacing:1,color:filter===t?C.accent:C.muted,cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",transition:"all 0.15s"}}>{t}</button>))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
        {filtered.map(v=>{const tc=typeColors[v.type]||C.blue;const fuelC=v.fuel<30?C.red:v.fuel<55?C.accent:C.green;const r=18,circ=2*Math.PI*r;return(
          <div key={v.id} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"16px",position:"relative",overflow:"hidden",transition:"border-color 0.2s"}} onMouseEnter={e=>e.currentTarget.style.borderColor=tc+"66"} onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
            <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${tc},transparent)`}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
              <div><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,marginBottom:4}}>{v.id}</div><div style={{fontSize:15,fontWeight:700,color:C.text,lineHeight:1.2}}>{v.name}</div></div>
              <Badge status={v.status} C={C}/>
            </div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <div><Tag color={tc}>{v.type}</Tag><span style={{fontSize:10,color:C.muted,fontFamily:"'Space Mono',monospace",marginLeft:8}}>{v.flag}</span></div>
              <div style={{position:"relative",width:44,height:44,flexShrink:0}}><svg width={44} height={44}><circle cx={22} cy={22} r={r} fill="none" stroke={C.dim} strokeWidth={5}/><circle cx={22} cy={22} r={r} fill="none" stroke={fuelC} strokeWidth={5} strokeDasharray={circ} strokeDashoffset={circ*(1-v.fuel/100)} strokeLinecap="round" transform="rotate(-90 22 22)"/></svg><div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontFamily:"'Space Mono',monospace",color:fuelC,fontWeight:700}}>{v.fuel}%</div></div>
            </div>
            <div style={{fontSize:11,color:C.muted,marginBottom:10}}>📍 {v.location}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:v.utilization>0?10:0}}>{[["Capacity",v.capacity],["Speed",v.speed],["Next Port",v.nextPort],["ETA",v.eta]].map(([l,val])=>(<div key={l}><div style={{fontSize:8,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,marginBottom:2}}>{l}</div><div style={{fontSize:11,color:C.text,fontFamily:"'Space Mono',monospace"}}>{val}</div></div>))}</div>
            {v.utilization>0&&(<div><div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:9,color:C.muted}}>Cargo Utilization</span><span style={{fontSize:9,fontFamily:"'Space Mono',monospace",color:v.utilization>90?C.green:C.accent}}>{v.utilization}%</span></div><PBar v={v.utilization} c={v.utilization>90?C.green:C.accent} dim={C.dim}/></div>)}
          </div>
        );})}
      </div>
    </div>
  );
}

// ─── Carriers Tab ─────────────────────────────────────────────────────────────
function CarriersTab({ C }) {
  const [sort,setSort]=useState({col:"revenue",dir:-1});
  const tiers={Gold:{c:C.accent,icon:"🥇"},Silver:{c:C.muted,icon:"🥈"},Bronze:{c:C.orange,icon:"🥉"}};
  const maxRev=Math.max(...CARRIERS.map(c=>c.revenue));
  let rows=[...CARRIERS].sort((a,b)=>(typeof a[sort.col]==="number"?a[sort.col]-b[sort.col]:String(a[sort.col]).localeCompare(String(b[sort.col])))*sort.dir);
  const Th=({col,ch})=>(<th onClick={()=>setSort(s=>({col,dir:s.col===col?-s.dir:1}))} style={{padding:"8px 14px",textAlign:"left",fontSize:9,letterSpacing:2,color:sort.col===col?C.accent:C.muted,fontFamily:"'Space Mono',monospace",textTransform:"uppercase",fontWeight:400,cursor:"pointer",userSelect:"none",whiteSpace:"nowrap"}}>{ch}{sort.col===col?(sort.dir===1?" ↑":" ↓"):""}</th>);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        {[["Total Carriers",CARRIERS.length,C.text],["Gold Tier",CARRIERS.filter(c=>c.tier==="Gold").length,C.accent],["Avg On-Time","91%",C.green],["Total Shipments",CARRIERS.reduce((s,c)=>s+c.shipments,0),C.blue]].map(([l,v,c])=>(<Card key={l} C={C}><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:6}}>{String(l).toUpperCase()}</div><div style={{fontSize:32,fontWeight:900,fontFamily:"'Space Mono',monospace",color:c}}>{v}</div></Card>))}
      </div>
      <Card C={C}>
        <SectionLabel C={C}>CARRIER REVENUE COMPARISON (THIS MONTH)</SectionLabel>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>{[...CARRIERS].sort((a,b)=>b.revenue-a.revenue).map(c=>{const tier=tiers[c.tier],pct=(c.revenue/maxRev)*100;return(<div key={c.name} style={{display:"flex",alignItems:"center",gap:12}}><div style={{width:130,fontSize:12,fontWeight:600,color:C.text,textAlign:"right",whiteSpace:"nowrap"}}>{c.name}</div><div style={{flex:1,position:"relative",height:22,background:C.dim,borderRadius:3,overflow:"hidden"}}><div style={{position:"absolute",left:0,top:0,bottom:0,width:`${pct}%`,background:`linear-gradient(90deg,${C.blue},${C.blue}88)`,borderRadius:3,transition:"width 1s ease"}}/><div style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",fontSize:10,fontFamily:"'Space Mono',monospace",color:C.text,zIndex:1}}>${(c.revenue/1000).toFixed(0)}K</div></div><span style={{fontSize:11,color:tier.c,width:20}}>{tier.icon}</span><span style={{fontSize:10,fontFamily:"'Space Mono',monospace",color:c.trend.startsWith("+")?C.green:C.red,width:40}}>{c.trend}</span></div>);})}</div>
      </Card>
      <Card C={C} style={{padding:0,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:`1px solid ${C.border}`,background:C.card}}><Th col="name" ch="Carrier"/><Th col="tier" ch="Tier"/><Th col="onTime" ch="On-Time"/><Th col="shipments" ch="Shipments"/><Th col="revenue" ch="Revenue"/><Th col="incidents" ch="Incidents"/><Th col="avgDays" ch="Avg Days"/><Th col="trend" ch="Trend"/></tr></thead>
          <tbody>{rows.map(c=>{const tier=tiers[c.tier];return(<tr key={c.name} style={{borderBottom:`1px solid ${C.border}`,transition:"background 0.1s"}} onMouseEnter={e=>e.currentTarget.style.background=C.card} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><td style={{padding:"11px 14px",fontSize:13,fontWeight:700,color:C.text}}>{c.name}</td><td style={{padding:"11px 14px"}}><span style={{fontSize:11,color:tier.c}}>{tier.icon} {c.tier}</span></td><td style={{padding:"11px 14px"}}><div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:60}}><PBar v={c.onTime} c={c.onTime>=93?C.green:c.onTime>=88?C.accent:C.red} dim={C.dim}/></div><span style={{fontSize:10,fontFamily:"'Space Mono',monospace",color:C.text}}>{c.onTime}%</span></div></td><td style={{padding:"11px 14px",fontFamily:"'Space Mono',monospace",fontSize:12,color:C.text}}>{c.shipments}</td><td style={{padding:"11px 14px",fontFamily:"'Space Mono',monospace",fontSize:12,color:C.green}}>${(c.revenue/1000).toFixed(0)}K</td><td style={{padding:"11px 14px"}}><span style={{fontSize:11,fontFamily:"'Space Mono',monospace",color:c.incidents===0?C.green:c.incidents<=2?C.accent:C.red}}>{c.incidents===0?"✓ None":c.incidents}</span></td><td style={{padding:"11px 14px",fontFamily:"'Space Mono',monospace",fontSize:12,color:C.text}}>{c.avgDays}d</td><td style={{padding:"11px 14px",fontSize:12,fontFamily:"'Space Mono',monospace",color:c.trend.startsWith("+")?C.green:C.red}}>{c.trend}</td></tr>);})}</tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── Alerts Tab ───────────────────────────────────────────────────────────────
function AlertsTab({ onSelect, C }) {
  const [alerts,setAlerts]=useState(ALERTS_INIT);
  const [sev,setSev]=useState("all");
  const [showRes,setShowRes]=useState(false);
  const icons={DELAY:"⏱",CUSTOMS:"📋",CAPACITY:"📦",INFO:"ℹ",WEATHER:"🌩",RATE:"💹"};
  const sc={high:{c:C.red,lo:C.redLo,l:"HIGH"},medium:{c:C.accent,lo:C.accentLo,l:"MEDIUM"},low:{c:C.blue,lo:C.blueLo,l:"LOW"}};
  const visible=alerts.filter(a=>(showRes||!a.resolved)&&(sev==="all"||a.sev===sev));
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        {[["Total",alerts.length,C.text],["Unresolved",alerts.filter(a=>!a.resolved).length,C.red],["High",alerts.filter(a=>a.sev==="high").length,C.red],["Medium",alerts.filter(a=>a.sev==="medium").length,C.accent]].map(([l,v,c])=>(<Card key={l} C={C}><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:6}}>{l.toUpperCase()} ALERTS</div><div style={{fontSize:32,fontWeight:900,fontFamily:"'Space Mono',monospace",color:c}}>{v}</div></Card>))}
      </div>
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        {["all","high","medium","low"].map(s=>(<button key={s} onClick={()=>setSev(s)} style={{background:sev===s?C.accentLo:"none",border:`1px solid ${sev===s?C.accentMid:C.border}`,borderRadius:3,padding:"6px 14px",fontSize:11,fontWeight:600,letterSpacing:1,textTransform:"uppercase",color:sev===s?C.accent:C.muted,cursor:"pointer",fontFamily:"'Space Mono',monospace"}}>{s}</button>))}
        <button onClick={()=>setShowRes(p=>!p)} style={{background:showRes?C.greenLo:"none",border:`1px solid ${showRes?C.green+"44":C.border}`,borderRadius:3,padding:"6px 14px",fontSize:11,letterSpacing:1,color:showRes?C.green:C.muted,cursor:"pointer",fontFamily:"'Space Mono',monospace"}}>{showRes?"HIDING RESOLVED":"SHOW RESOLVED"}</button>
        <span style={{marginLeft:"auto",fontSize:10,color:C.muted,fontFamily:"'Space Mono',monospace"}}>{visible.length} alerts</span>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {visible.map(a=>{const s=sc[a.sev];return(<div key={a.id} style={{background:a.resolved?C.surface:C.card,border:`1px solid ${a.resolved?C.border:s.c+"33"}`,borderRadius:4,padding:"14px 18px",display:"flex",gap:14,alignItems:"flex-start",opacity:a.resolved?0.55:1,transition:"opacity 0.2s"}}><div style={{width:36,height:36,borderRadius:"50%",background:`${s.c}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{icons[a.type]||"⚡"}</div><div style={{flex:1}}><div style={{display:"flex",gap:6,marginBottom:5,flexWrap:"wrap",alignItems:"center"}}><span style={{fontSize:9,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,color:s.c,background:s.lo,padding:"2px 7px",borderRadius:2}}>{a.type}</span><span style={{fontSize:9,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,color:s.c,background:s.lo,padding:"2px 7px",borderRadius:2}}>{s.l}</span>{a.resolved&&<span style={{fontSize:9,fontFamily:"'Space Mono',monospace",color:C.green,background:C.greenLo,padding:"2px 7px",borderRadius:2}}>RESOLVED</span>}<span style={{fontSize:9,fontFamily:"'Space Mono',monospace",color:C.muted,marginLeft:"auto"}}>{a.time}</span></div><div style={{fontSize:13,color:C.text}}>{a.msg}</div>{a.sid&&<button onClick={()=>{const sh=SHIPMENTS.find(x=>x.id===a.sid);if(sh)onSelect(sh);}} style={{marginTop:8,background:"none",border:"none",color:C.accent,fontSize:11,fontFamily:"'Space Mono',monospace",cursor:"pointer",padding:0,letterSpacing:1}}>→ VIEW {a.sid}</button>}</div>{!a.resolved&&<button onClick={()=>setAlerts(p=>p.map(x=>x.id===a.id?{...x,resolved:true}:x))} style={{background:C.greenLo,border:`1px solid ${C.green}44`,borderRadius:3,padding:"6px 14px",fontSize:11,color:C.green,cursor:"pointer",fontFamily:"'Space Mono',monospace",letterSpacing:1,flexShrink:0}}>RESOLVE</button>}</div>);})}
      </div>
    </div>
  );
}

// ─── Analytics Tab ────────────────────────────────────────────────────────────
function AnalyticsTab({ C }) {
  const [metric,setMetric]=useState("revenue");
  const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const hours=Array.from({length:24},(_,i)=>i%6===0?`${i}h`:"");
  const maxH=Math.max(...HEATMAP_DATA.flat());

  // Forecast chart
  const fMax=2200,fMin=1300;
  const fPts=(data,key)=>data.filter(d=>d[key]!==null).map((d,i,arr)=>{
    const idx=FORECAST_DATA.indexOf(d);
    return `${(idx/8)*560+10},${180-((d[key]-fMin)/(fMax-fMin))*160}`;
  }).join(" ");

  const splitIdx=FORECAST_DATA.findIndex(d=>d.actual===null);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {/* Forecast */}
      <Card C={C}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <SectionLabel C={C} style={{marginBottom:0}}>REVENUE FORECAST — ACTUAL vs PROJECTED ($K)</SectionLabel>
          <div style={{display:"flex",gap:12,fontSize:10,fontFamily:"'Space Mono',monospace"}}>
            <span style={{color:C.blue,display:"flex",alignItems:"center",gap:5}}><span style={{display:"inline-block",width:18,height:2,background:C.blue}}/> Actual</span>
            <span style={{color:C.accent,display:"flex",alignItems:"center",gap:5}}><span style={{display:"inline-block",width:18,height:2,background:C.accent,borderTop:`2px dashed ${C.accent}`,height:0}}/> Forecast</span>
          </div>
        </div>
        <svg viewBox="0 0 580 200" style={{width:"100%",overflow:"visible"}}>
          {[0,1,2,3,4].map(i=>{const y=180-(i/4)*160;return(<g key={i}><line x1={0} y1={y} x2={580} y2={y} stroke={C.border} strokeWidth="0.5"/><text x={-5} y={y+4} textAnchor="end" fill={C.muted} fontSize="8" fontFamily="'Space Mono',monospace">{Math.round(fMin+(i/4)*(fMax-fMin))}</text></g>);})}
          {/* Forecast area */}
          {(() => {
            const fData=FORECAST_DATA.filter(d=>d.forecast!==null);
            const areaTop=fData.map((d,i)=>{const idx=FORECAST_DATA.indexOf(d);return `${(idx/8)*560+10},${180-((d.forecast-fMin)/(fMax-fMin))*160}`;});
            const areaBot=fData.map((d,i)=>{const idx=FORECAST_DATA.indexOf(d);return `${(idx/8)*560+10},180`;}).reverse();
            return <polygon points={[...areaTop,...areaBot].join(" ")} fill={C.accent} opacity="0.06"/>;
          })()}
          {/* Actual line */}
          <polyline points={fPts(FORECAST_DATA,"actual")} fill="none" stroke={C.blue} strokeWidth="2" strokeLinejoin="round"/>
          {FORECAST_DATA.filter(d=>d.actual!==null).map((d,i)=>{const idx=FORECAST_DATA.indexOf(d);return(<circle key={i} cx={(idx/8)*560+10} cy={180-((d.actual-fMin)/(fMax-fMin))*160} r="3" fill={C.blue}/>);})}
          {/* Forecast dashed */}
          <polyline points={fPts(FORECAST_DATA,"forecast")} fill="none" stroke={C.accent} strokeWidth="2" strokeDasharray="6 4" strokeLinejoin="round"/>
          {FORECAST_DATA.filter(d=>d.forecast!==null).map((d,i)=>{const idx=FORECAST_DATA.indexOf(d);return(<circle key={i} cx={(idx/8)*560+10} cy={180-((d.forecast-fMin)/(fMax-fMin))*160} r="2.5" fill={C.accent}/>);})}
          {/* Divider */}
          {splitIdx>0&&<line x1={(splitIdx/8)*560+10} y1={0} x2={(splitIdx/8)*560+10} y2={185} stroke={C.border} strokeWidth="1" strokeDasharray="4 3"/>}
          {splitIdx>0&&<text x={(splitIdx/8)*560+14} y={15} fill={C.muted} fontSize="8" fontFamily="'Space Mono',monospace">FORECAST →</text>}
          {FORECAST_DATA.map((d,i)=><text key={i} x={(i/8)*560+10} y={200} textAnchor="middle" fill={C.muted} fontSize="9" fontFamily="'Space Mono',monospace">{d.month}</text>)}
        </svg>
      </Card>

      {/* KPI Trend + Heatmap */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        {/* Monthly finance bars */}
        <Card C={C}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <SectionLabel C={C} style={{marginBottom:0}}>MONTHLY P&amp;L ($K)</SectionLabel>
            <div style={{display:"flex",gap:6}}>
              {["revenue","cost","profit"].map(m=>(<button key={m} onClick={()=>setMetric(m)} style={{background:metric===m?C.accentLo:"none",border:`1px solid ${metric===m?C.accentMid:C.border}`,borderRadius:3,padding:"3px 9px",fontSize:10,color:metric===m?C.accent:C.muted,cursor:"pointer",fontFamily:"'Space Mono',monospace",letterSpacing:1,textTransform:"uppercase"}}>{m}</button>))}
            </div>
          </div>
          {(() => {
            const data=MONTHLY_FINANCE, max=Math.max(...data.map(d=>d[metric]));
            const colors={revenue:C.blue,cost:C.red,profit:C.green};
            const isForecast=(i)=>i>=5;
            return (
              <div style={{display:"flex",alignItems:"flex-end",gap:6,height:120}}>
                {data.map((d,i)=>{
                  const h=Math.max((d[metric]/max)*100,3),iF=isForecast(i);
                  return(<div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1,gap:4}}>
                    <div style={{width:"100%",height:h,background:iF?`${colors[metric]}44`:colors[metric],borderRadius:"2px 2px 0 0",border:iF?`1px dashed ${colors[metric]}`:undefined,boxSizing:"border-box"}}/>
                    <span style={{fontSize:9,color:iF?C.accent:C.muted,fontFamily:"'Space Mono',monospace"}}>{d.month}</span>
                  </div>);
                })}
              </div>
            );
          })()}
          <div style={{marginTop:8,display:"flex",gap:12,fontSize:9,fontFamily:"'Space Mono',monospace",color:C.muted}}><span>━ Actual</span><span style={{color:C.accent}}>╌ Forecast</span></div>
        </Card>

        {/* Activity Heatmap */}
        <Card C={C}>
          <SectionLabel C={C}>SHIPMENT ACTIVITY HEATMAP (HOUR × DAY)</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"32px 1fr",gap:6}}>
            <div style={{display:"flex",flexDirection:"column",justifyContent:"space-around"}}>
              {days.map(d=>(<span key={d} style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",textAlign:"right"}}>{d}</span>))}
            </div>
            <div>
              <div style={{display:"grid",gridTemplateColumns:`repeat(24,1fr)`,gap:2,marginBottom:4}}>
                {hours.map((h,i)=>(<span key={i} style={{fontSize:8,color:C.muted,fontFamily:"'Space Mono',monospace",textAlign:"center"}}>{h}</span>))}
              </div>
              {HEATMAP_DATA.map((row,ri)=>(
                <div key={ri} style={{display:"grid",gridTemplateColumns:"repeat(24,1fr)",gap:2,marginBottom:2}}>
                  {row.map((v,ci)=>{const intensity=v/maxH;return(<div key={ci} title={`${days[ri]} ${ci}h: ${v} shipments`} style={{height:12,background:intensity<0.2?C.dim:intensity<0.4?`${C.blue}44`:intensity<0.6?`${C.blue}88`:intensity<0.8?C.blue:`${C.accent}`,borderRadius:1,cursor:"default",transition:"transform 0.1s"}} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.3)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}/>);})}
                </div>
              ))}
              <div style={{display:"flex",justifyContent:"space-between",marginTop:6,alignItems:"center"}}>
                <span style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace"}}>Low</span>
                <div style={{display:"flex",gap:2}}>{[0.15,0.3,0.5,0.7,0.9].map(v=>(<div key={v} style={{width:14,height:8,background:v<0.2?C.dim:v<0.4?`${C.blue}44`:v<0.6?`${C.blue}88`:v<0.8?C.blue:C.accent,borderRadius:1}}/>))}</div>
                <span style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace"}}>High</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Cost breakdown + Stats */}
      <div style={{display:"grid",gridTemplateColumns:"260px 1fr",gap:14}}>
        <Card C={C}>
          <SectionLabel C={C}>COST BREAKDOWN</SectionLabel>
          {(() => {
            let cum=0;const r=52,cx=65,cy=65,sw=13,circ=2*Math.PI*r;
            return (<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
              <svg width={130} height={130}>
                <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.dim} strokeWidth={sw}/>
                {COST_BREAKDOWN.map((seg,i)=>{const pct=seg.value/100,rot=(cum/100)*360-90;cum+=seg.value;return(<circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color} strokeWidth={sw} strokeDasharray={circ} strokeDashoffset={circ*(1-pct)} strokeLinecap="butt" transform={`rotate(${rot} ${cx} ${cy})`}/>);})}
                <text x={cx} y={cy-4} textAnchor="middle" fill={C.text} fontSize="12" fontWeight="700" fontFamily="'Space Mono',monospace">$1.18M</text>
                <text x={cx} y={cy+11} textAnchor="middle" fill={C.muted} fontSize="7" fontFamily="'Space Mono',monospace">TOTAL COST</text>
              </svg>
              <div style={{width:"100%"}}>
                {COST_BREAKDOWN.map(seg=>(<div key={seg.label} style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:8,height:8,borderRadius:2,background:seg.color}}/><span style={{fontSize:11,color:C.text}}>{seg.label}</span></div>
                  <span style={{fontSize:10,fontFamily:"'Space Mono',monospace",color:seg.color}}>{seg.value}%</span>
                </div>))}
              </div>
            </div>);
          })()}
        </Card>
        <Card C={C}>
          <SectionLabel C={C}>OPERATIONAL STATS — LAST 30 DAYS</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            {[
              {label:"Shipments Completed",value:287,suffix:"",color:C.green,spark:[38,45,42,51,48,55,58,52,49,56]},
              {label:"Avg Cost per TEU",value:1240,suffix:"",prefix:"$",color:C.accent,spark:[1310,1290,1270,1255,1248,1240,1235,1228,1240,1240]},
              {label:"Claims Filed",value:4,suffix:"",color:C.red,spark:[8,7,6,5,6,4,5,4,4,4]},
              {label:"Fuel Consumed",value:18400,suffix:"t",color:C.blue,spark:[1900,1850,1820,1810,1800,1790,1780,1760,1750,1740]},
              {label:"Port Calls",value:142,suffix:"",color:C.purple,spark:[12,14,13,15,14,16,15,14,13,16]},
              {label:"CO₂ Saved",value:320,suffix:"t",color:C.green,spark:[28,30,32,34,36,34,36,38,36,40]},
            ].map((s,i)=>(<div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:4,padding:"12px 14px",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:1.5,background:`linear-gradient(90deg,${s.color},transparent)`}}/>
              <div style={{fontSize:8,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:1.5,marginBottom:6}}>{s.label.toUpperCase()}</div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                <div style={{fontSize:22,fontWeight:900,fontFamily:"'Space Mono',monospace",color:C.text}}>{s.prefix||""}<Num v={s.value}/>{s.suffix}</div>
                <Spark data={s.spark} color={s.color} w={56} h={24}/>
              </div>
            </div>))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Finance Tab ──────────────────────────────────────────────────────────────
function FinanceTab({ C }) {
  const [filter,setFilter]=useState("All");
  const filtered=INVOICES.filter(inv=>filter==="All"||inv.status===filter);
  const totalRevenue=INVOICES.reduce((s,i)=>s+i.amount,0);
  const paid=INVOICES.filter(i=>i.status==="Paid").reduce((s,i)=>s+i.amount,0);
  const pending=INVOICES.filter(i=>i.status==="Pending").reduce((s,i)=>s+i.amount,0);
  const overdue=INVOICES.filter(i=>i.status==="Overdue").reduce((s,i)=>s+i.amount,0);
  const exportInvoices=()=>{const hdr=["Invoice","Client","Amount","Status","Due","Issued","Shipment"];const body=filtered.map(i=>[i.id,i.client,`$${i.amount}`,i.status,i.due,i.issued,i.shipment].join(","));const blob=new Blob([[hdr,...body].join("\n")],{type:"text/csv"});Object.assign(document.createElement("a"),{href:URL.createObjectURL(blob),download:"nexus-invoices.csv"}).click();};
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {/* Summary */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        {[["Total Invoiced",totalRevenue,C.text],["Collected",paid,C.green],["Outstanding",pending,C.accent],["Overdue",overdue,C.red]].map(([l,v,c])=>(<div key={l} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"16px 18px",position:"relative",overflow:"hidden"}}><div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${c},transparent)`}}/><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:10}}>{String(l).toUpperCase()}</div><div style={{fontSize:26,fontWeight:900,fontFamily:"'Space Mono',monospace",color:c}}><Num v={v} d={1200}/></div><div style={{fontSize:10,color:C.muted,fontFamily:"'Space Mono',monospace",marginTop:4}}>${Math.round(v/1000)}K total</div></div>))}
      </div>

      {/* Monthly Revenue vs Cost */}
      <Card C={C}>
        <SectionLabel C={C}>MONTHLY REVENUE vs COST ($K)</SectionLabel>
        {(() => {
          const maxVal=Math.max(...MONTHLY_FINANCE.map(d=>d.revenue));
          return (
            <div style={{display:"flex",alignItems:"flex-end",gap:8,height:100}}>
              {MONTHLY_FINANCE.map((d,i)=>{
                const rh=(d.revenue/maxVal)*80,ch=(d.cost/maxVal)*80,iF=i>=5;
                return (<div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1,gap:3}}>
                  <div style={{width:"100%",display:"flex",gap:2,alignItems:"flex-end",height:80}}>
                    <div style={{flex:1,height:rh,background:iF?`${C.blue}44`:C.blue,borderRadius:"2px 2px 0 0",border:iF?`1px dashed ${C.blue}`:undefined}}/>
                    <div style={{flex:1,height:ch,background:iF?`${C.red}44`:C.red,borderRadius:"2px 2px 0 0",border:iF?`1px dashed ${C.red}`:undefined}}/>
                  </div>
                  <span style={{fontSize:9,color:iF?C.accent:C.muted,fontFamily:"'Space Mono',monospace"}}>{d.month}</span>
                </div>);
              })}
            </div>
          );
        })()}
        <div style={{display:"flex",gap:16,marginTop:8}}>
          {[["Revenue",C.blue],["Cost",C.red]].map(([l,c])=>(<div key={l} style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:12,height:3,background:c}}/><span style={{fontSize:10,color:C.muted,fontFamily:"'Space Mono',monospace"}}>{l}</span></div>))}
          <span style={{fontSize:10,color:C.accent,fontFamily:"'Space Mono',monospace",marginLeft:4}}>╌ Forecast</span>
        </div>
      </Card>

      {/* Invoice Table */}
      <div>
        <div style={{display:"flex",gap:10,marginBottom:12,alignItems:"center"}}>
          {["All","Paid","Pending","Overdue"].map(f=>(<button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?C.accentLo:"none",border:`1px solid ${filter===f?C.accentMid:C.border}`,borderRadius:3,padding:"6px 12px",fontSize:11,fontWeight:600,letterSpacing:1,color:filter===f?C.accent:C.muted,cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",transition:"all 0.15s"}}>{f}</button>))}
          <span style={{fontSize:10,color:C.muted,fontFamily:"'Space Mono',monospace",marginLeft:"auto"}}>{filtered.length} invoices</span>
          <button onClick={exportInvoices} style={{background:C.dim,border:`1px solid ${C.border}`,borderRadius:3,padding:"6px 12px",fontSize:11,fontWeight:600,letterSpacing:1,color:C.muted,cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",display:"flex",alignItems:"center",gap:5}}>⬇ CSV</button>
        </div>
        <Card C={C} style={{padding:0,overflow:"hidden"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{borderBottom:`1px solid ${C.border}`,background:C.card}}>{["Invoice","Client","Amount","Status","Due Date","Issued","Shipment"].map(h=>(<th key={h} style={{padding:"8px 14px",textAlign:"left",fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,textTransform:"uppercase",fontWeight:400,whiteSpace:"nowrap"}}>{h}</th>))}</tr></thead>
            <tbody>{filtered.map(inv=>(<tr key={inv.id} style={{borderBottom:`1px solid ${C.border}`,transition:"background 0.1s"}} onMouseEnter={e=>e.currentTarget.style.background=C.card} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><td style={{padding:"11px 14px",fontFamily:"'Space Mono',monospace",fontSize:11,color:C.accent}}>{inv.id}</td><td style={{padding:"11px 14px",fontSize:13,fontWeight:600,color:C.text}}>{inv.client}</td><td style={{padding:"11px 14px",fontFamily:"'Space Mono',monospace",fontSize:12,color:C.green}}>${inv.amount.toLocaleString()}</td><td style={{padding:"11px 14px"}}><Badge status={inv.status} C={C}/></td><td style={{padding:"11px 14px",fontFamily:"'Space Mono',monospace",fontSize:11,color:inv.status==="Overdue"?C.red:C.text}}>{inv.due}</td><td style={{padding:"11px 14px",fontFamily:"'Space Mono',monospace",fontSize:11,color:C.muted}}>{inv.issued}</td><td style={{padding:"11px 14px"}}><Tag color={C.blue}>{inv.shipment}</Tag></td></tr>))}</tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

// ─── Settings Panel ───────────────────────────────────────────────────────────
function SettingsPanel({ onClose, theme, setTheme, C, settings, setSettings }) {
  return (
    <div style={{position:"fixed",top:0,right:0,bottom:0,width:380,background:C.surface,borderLeft:`1px solid ${C.border}`,zIndex:200,display:"flex",flexDirection:"column",animation:"slideInRight 0.22s ease"}}>
      <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:4}}>CONFIGURATION</div><div style={{fontSize:20,fontWeight:900,color:C.text,fontFamily:"'Space Mono',monospace"}}>SETTINGS</div></div>
        <button onClick={onClose} style={{background:C.dim,border:"none",color:C.muted,cursor:"pointer",width:30,height:30,borderRadius:4,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"16px 20px",display:"flex",flexDirection:"column",gap:14}}>
        {/* Theme */}
        <Card C={C}>
          <SectionLabel C={C}>APPEARANCE</SectionLabel>
          <div style={{display:"flex",gap:8}}>
            {["dark","light"].map(t=>(<button key={t} onClick={()=>setTheme(t)} style={{flex:1,background:theme===t?C.accentLo:C.dim,border:`1px solid ${theme===t?C.accentMid:C.border}`,borderRadius:4,padding:"10px",fontSize:13,fontWeight:700,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:1,color:theme===t?C.accent:C.muted,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>{t==="dark"?"🌙":"☀️"} {t.toUpperCase()}</button>))}
          </div>
        </Card>
        {/* Toggles */}
        <Card C={C}>
          <SectionLabel C={C}>NOTIFICATIONS & ALERTS</SectionLabel>
          {[["Live ticker in header","ticker"],["Auto-refresh data","autoRefresh"],["Sound alerts","soundAlerts"],["Email digest","emailDigest"],["Push notifications","pushNotif"]].map(([l,k])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <span style={{fontSize:13,color:C.text}}>{l}</span>
              <div onClick={()=>setSettings(p=>({...p,[k]:!p[k]}))} style={{width:40,height:22,borderRadius:11,background:settings[k]?C.accent:C.dim,cursor:"pointer",position:"relative",transition:"background 0.2s"}}>
                <div style={{position:"absolute",top:3,left:settings[k]?20:3,width:16,height:16,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 3px #0003"}}/>
              </div>
            </div>
          ))}
        </Card>
        {/* Display */}
        <Card C={C}>
          <SectionLabel C={C}>DATA DISPLAY</SectionLabel>
          {[["Show forecasts","showForecast"],["Show cost data","showCost"],["Compact table view","compactTable"],["Show vessel flags","showFlags"]].map(([l,k])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <span style={{fontSize:13,color:C.text}}>{l}</span>
              <div onClick={()=>setSettings(p=>({...p,[k]:!p[k]}))} style={{width:40,height:22,borderRadius:11,background:settings[k]?C.accent:C.dim,cursor:"pointer",position:"relative",transition:"background 0.2s"}}>
                <div style={{position:"absolute",top:3,left:settings[k]?20:3,width:16,height:16,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 3px #0003"}}/>
              </div>
            </div>
          ))}
        </Card>
        {/* Keyboard shortcuts */}
        <Card C={C}>
          <SectionLabel C={C}>KEYBOARD SHORTCUTS</SectionLabel>
          {[["Switch to Overview","1"],["Switch to Shipments","2"],["Switch to Routes","3"],["Switch to Fleet","4"],["Switch to Carriers","5"],["Switch to Alerts","6"],["Switch to Analytics","7"],["Switch to Finance","8"],["Open AI Analyst","A"],["Toggle theme","T"],["Close panel","Esc"]].map(([l,k])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontSize:12,color:C.muted}}>{l}</span>
              <kbd style={{background:C.dim,border:`1px solid ${C.border}`,borderRadius:3,padding:"2px 8px",fontSize:10,fontFamily:"'Space Mono',monospace",color:C.text}}>{k}</kbd>
            </div>
          ))}
        </Card>
        {/* Profile */}
        <Card C={C}>
          <SectionLabel C={C}>USER PROFILE</SectionLabel>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
            <div style={{width:44,height:44,borderRadius:"50%",background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:900,color:"#000"}}>A</div>
            <div><div style={{fontSize:14,fontWeight:700,color:C.text}}>Admin User</div><div style={{fontSize:11,color:C.muted}}>admin@nexuslogistics.io</div></div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button style={{flex:1,background:C.dim,border:`1px solid ${C.border}`,color:C.muted,borderRadius:3,padding:"7px",fontSize:11,fontWeight:600,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:1,cursor:"pointer"}}>EDIT PROFILE</button>
            <button style={{flex:1,background:C.redLo,border:`1px solid ${C.red}33`,color:C.red,borderRadius:3,padding:"7px",fontSize:11,fontWeight:600,fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:1,cursor:"pointer"}}>SIGN OUT</button>
          </div>
        </Card>
      </div>
      <div style={{padding:"12px 20px",borderTop:`1px solid ${C.border}`,fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",display:"flex",justifyContent:"space-between"}}>
        <span>NEXUS LOGISTICS v3.1.0</span><span>© 2025 NEXUS CORP</span>
      </div>
    </div>
  );
}

// ─── AI Insights ──────────────────────────────────────────────────────────────
function AIPanel({ onClose, C }) {
  const [msgs,setMsgs]=useState([{role:"assistant",text:"Hello! I'm your logistics AI analyst. I have full visibility into your fleet, shipments, routes, and carrier performance. What would you like to analyze?"}]);
  const [inp,setInp]=useState("");
  const [loading,setLoading]=useState(false);
  const endRef=useRef(null);
  const sugg=["Which shipments are at risk?","Top performing carriers?","Route cost optimization","Fleet utilization summary","Revenue forecast accuracy","Delay pattern analysis"];
  useEffect(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),[msgs]);
  const ask=async(q)=>{
    const question=q||inp.trim();if(!question)return;
    setInp("");setMsgs(p=>[...p,{role:"user",text:question}]);setLoading(true);
    const ctx=`You are an AI logistics analyst for NEXUS LOGISTICS. Answer concisely (2-4 sentences). Data: ${SHIPMENTS.length} shipments, ${SHIPMENTS.filter(s=>s.status==="Delayed").length} delayed, ${FLEET.length} vessels, ${FLEET.filter(v=>v.status==="Underway").length} underway. Top carrier MSC $840K revenue. On-time rate 91%. Revenue YTD $1.847M. Routes: Asia-Europe +12% MoM, Middle East +18% MoM. End with one actionable recommendation.`;
    try{const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:300,system:ctx,messages:[{role:"user",content:question}]})});const data=await res.json();setMsgs(p=>[...p,{role:"assistant",text:data.content?.[0]?.text||"Unable to process."}]);}
    catch{setMsgs(p=>[...p,{role:"assistant",text:"Connection error. Please try again."}]);}
    setLoading(false);
  };
  return (
    <div style={{position:"fixed",top:0,right:0,bottom:0,width:420,background:C.surface,borderLeft:`1px solid ${C.border}`,zIndex:200,display:"flex",flexDirection:"column",animation:"slideInRight 0.22s ease"}}>
      <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:4}}>AI LOGISTICS ANALYST</div><div style={{fontSize:18,fontWeight:900,color:C.accent,fontFamily:"'Space Mono',monospace",display:"flex",alignItems:"center",gap:8}}><span>✦</span> NEXUS AI</div></div>
        <button onClick={onClose} style={{background:C.dim,border:"none",color:C.muted,cursor:"pointer",width:30,height:30,borderRadius:4,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
        {msgs.map((m,i)=>(<div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}><div style={{maxWidth:"85%",background:m.role==="user"?C.accentLo:C.card,border:`1px solid ${m.role==="user"?C.accentMid:C.border}`,borderRadius:m.role==="user"?"12px 12px 3px 12px":"12px 12px 12px 3px",padding:"10px 14px"}}>{m.role==="assistant"&&<div style={{fontSize:8,color:C.accent,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:6}}>✦ NEXUS AI</div>}<div style={{fontSize:13,color:C.text,lineHeight:1.6}}>{m.text}</div></div></div>))}
        {loading&&(<div style={{display:"flex",justifyContent:"flex-start"}}><div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:"12px 12px 12px 3px",padding:"10px 14px"}}><div style={{fontSize:8,color:C.accent,fontFamily:"'Space Mono',monospace",letterSpacing:2,marginBottom:6}}>✦ NEXUS AI</div><div style={{display:"flex",gap:5}}>{[0,1,2].map(i=><div key={i} style={{width:6,height:6,background:C.accent,borderRadius:"50%",animation:`pulse 1.2s ${i*0.2}s infinite`}}/>)}</div></div></div>)}
        <div ref={endRef}/>
      </div>
      <div style={{padding:"8px 16px",borderTop:`1px solid ${C.border}`,display:"flex",gap:6,flexWrap:"wrap"}}>
        {sugg.map(s=>(<button key={s} onClick={()=>ask(s)} style={{background:C.accentLo,border:`1px solid ${C.accentMid}`,borderRadius:12,padding:"4px 10px",fontSize:10,color:C.accent,cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",whiteSpace:"nowrap"}}>{s}</button>))}
      </div>
      <div style={{padding:"12px 16px",borderTop:`1px solid ${C.border}`,display:"flex",gap:8}}>
        <input value={inp} onChange={e=>setInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&ask()} placeholder="Ask about shipments, routes, carriers…" style={{flex:1,background:C.card,border:`1px solid ${C.border}`,borderRadius:4,padding:"9px 12px",color:C.text,fontSize:13,fontFamily:"'Barlow Condensed',sans-serif",outline:"none"}}/>
        <button onClick={()=>ask()} disabled={loading||!inp.trim()} style={{background:inp.trim()&&!loading?C.accentLo:C.dim,border:`1px solid ${inp.trim()&&!loading?C.accentMid:C.border}`,borderRadius:4,padding:"9px 16px",color:inp.trim()&&!loading?C.accent:C.muted,cursor:inp.trim()&&!loading?"pointer":"default",fontFamily:"'Barlow Condensed',sans-serif",fontSize:13,fontWeight:700,letterSpacing:1,transition:"all 0.15s"}}>SEND</button>
      </div>
    </div>
  );
}

// ─── Notification Drawer ──────────────────────────────────────────────────────
function NotifDrawer({ onClose, C }) {
  const [notifs,setNotifs]=useState(NOTIF_FEED);
  const unread=notifs.filter(n=>!n.read).length;
  return (
    <div style={{position:"fixed",top:50,right:0,width:320,background:C.surface,border:`1px solid ${C.border}`,borderRadius:"0 0 0 8px",zIndex:190,animation:"slideInRight 0.18s ease",boxShadow:`-4px 4px 24px #00000040`}}>
      <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontSize:11,fontFamily:"'Space Mono',monospace",letterSpacing:2,color:C.text}}>NOTIFICATIONS {unread>0&&<span style={{background:C.red,color:"#fff",borderRadius:10,padding:"0 5px",fontSize:9,marginLeft:6}}>{unread}</span>}</span><div style={{display:"flex",gap:8}}><button onClick={()=>setNotifs(p=>p.map(n=>({...n,read:true})))} style={{background:"none",border:"none",fontSize:10,color:C.accent,cursor:"pointer",fontFamily:"'Space Mono',monospace",letterSpacing:1}}>MARK ALL</button><button onClick={onClose} style={{background:C.dim,border:"none",color:C.muted,cursor:"pointer",width:22,height:22,borderRadius:3,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button></div></div>
      <div style={{maxHeight:360,overflowY:"auto"}}>{notifs.map(n=>(<div key={n.id} onClick={()=>setNotifs(p=>p.map(x=>x.id===n.id?{...x,read:true}:x))} style={{padding:"11px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",gap:10,cursor:"pointer",background:n.read?"transparent":C.accentLo,transition:"background 0.15s"}} onMouseEnter={e=>e.currentTarget.style.background=C.card} onMouseLeave={e=>e.currentTarget.style.background=n.read?"transparent":C.accentLo}><span style={{fontSize:16,flexShrink:0}}>{n.icon}</span><div style={{flex:1}}><div style={{fontSize:12,color:C.text,lineHeight:1.4}}>{n.text}</div><div style={{fontSize:9,color:C.muted,fontFamily:"'Space Mono',monospace",marginTop:3}}>{n.time}</div></div>{!n.read&&<div style={{width:6,height:6,background:C.accent,borderRadius:"50%",flexShrink:0,marginTop:4}}/>}</div>))}</div>
    </div>
  );
}

// ─── Ports Tab ────────────────────────────────────────────────────────────────
const PORTS = [
  { name:"Shanghai",    country:"China",       code:"CNSHA", congestion:87, vessels:142, waitTime:"18h", throughput:"4.2M TEU", status:"Congested",  lat:31.2,  lon:121.4, trend:"+4%" },
  { name:"Rotterdam",   country:"Netherlands", code:"NLRTM", congestion:52, vessels:84,  waitTime:"4h",  throughput:"1.8M TEU", status:"Normal",     lat:51.9,  lon:4.5,   trend:"-2%" },
  { name:"Singapore",   country:"Singapore",   code:"SGSIN", congestion:64, vessels:97,  waitTime:"7h",  throughput:"2.9M TEU", status:"Moderate",   lat:1.3,   lon:103.8, trend:"+1%" },
  { name:"Los Angeles", country:"USA",         code:"USLAX", congestion:78, vessels:118, waitTime:"14h", throughput:"3.1M TEU", status:"High",       lat:33.7,  lon:-118.3,trend:"+8%" },
  { name:"Hamburg",     country:"Germany",     code:"DEHAM", congestion:41, vessels:61,  waitTime:"3h",  throughput:"1.2M TEU", status:"Normal",     lat:53.5,  lon:9.99,  trend:"-1%" },
  { name:"Dubai (Jebel Ali)", country:"UAE",   code:"AEJEA", congestion:55, vessels:76,  waitTime:"6h",  throughput:"1.6M TEU", status:"Moderate",   lat:24.98, lon:55.07, trend:"+3%" },
  { name:"Busan",       country:"South Korea", code:"KRPUS", congestion:48, vessels:69,  waitTime:"5h",  throughput:"1.9M TEU", status:"Normal",     lat:35.1,  lon:129.0, trend:"+2%" },
  { name:"New York",    country:"USA",         code:"USNYC", congestion:71, vessels:103, waitTime:"11h", throughput:"2.1M TEU", status:"High",       lat:40.7,  lon:-74.0, trend:"+5%" },
  { name:"Tokyo",       country:"Japan",       code:"JPTYO", congestion:38, vessels:54,  waitTime:"2h",  throughput:"1.0M TEU", status:"Normal",     lat:35.7,  lon:139.7, trend:"-3%" },
  { name:"Santos",      country:"Brazil",      code:"BRSSZ", congestion:82, vessels:129, waitTime:"22h", throughput:"2.4M TEU", status:"Congested",  lat:-23.9, lon:-46.3, trend:"+11%"},
];

function PortsTab({ C }) {
  const [sort,setSort]=useState({col:"congestion",dir:-1});
  const [sel,setSel]=useState(null);
  const congColor=(v)=>v>=80?C.red:v>=60?C.accent:v>=40?C.blue:C.green;
  const statusColor={"Congested":C.red,"High":C.accent,"Moderate":C.blue,"Normal":C.green};
  let rows=[...PORTS].sort((a,b)=>(typeof a[sort.col]==="number"?a[sort.col]-b[sort.col]:String(a[sort.col]).localeCompare(String(b[sort.col])))*sort.dir);
  const Th=({col,ch})=>(<th onClick={()=>setSort(s=>({col,dir:s.col===col?-s.dir:1}))} style={{padding:"8px 14px",textAlign:"left",fontSize:9,letterSpacing:2,color:sort.col===col?C.accent:C.muted,fontFamily:C.mono,textTransform:"uppercase",fontWeight:400,cursor:"pointer",userSelect:"none",whiteSpace:"nowrap"}}>{ch}{sort.col===col?(sort.dir===1?" ↑":" ↓"):""}</th>);

  // Map
  const W=700,H=320,proj=([lon,lat])=>[((lon+180)/360)*W,((90-lat)/180)*H];
  const lands=["M 80,60 L 160,50 L 200,80 L 210,130 L 170,160 L 120,180 L 80,160 L 60,100 Z","M 155,195 L 185,185 L 200,220 L 190,290 L 160,305 L 140,270 L 140,230 Z","M 320,50 L 380,45 L 400,65 L 380,90 L 330,95 L 310,75 Z","M 320,105 L 385,100 L 400,140 L 390,210 L 355,240 L 320,210 L 305,160 L 315,125 Z","M 400,40 L 560,35 L 590,70 L 580,120 L 520,145 L 460,140 L 410,110 L 395,70 Z","M 530,220 L 590,215 L 610,245 L 595,275 L 555,280 L 525,255 Z"];

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {/* Summary cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        {[
          ["Total Ports",PORTS.length,C.text],
          ["Congested",PORTS.filter(p=>p.status==="Congested"||p.status==="High").length,C.red],
          ["Avg Wait Time","9.4h",C.accent],
          ["Total Throughput","22.2M TEU",C.green],
        ].map(([l,v,c])=>(<div key={l} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"14px 16px",position:"relative",overflow:"hidden"}}><div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${c},transparent)`}}/><div style={{fontSize:9,color:C.muted,fontFamily:C.mono,letterSpacing:2,marginBottom:6}}>{String(l).toUpperCase()}</div><div style={{fontSize:28,fontWeight:900,fontFamily:C.mono,color:c}}>{v}</div></div>))}
      </div>

      {/* Port map */}
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"14px 16px"}}>
        <div style={{fontSize:9,color:C.muted,fontFamily:C.mono,letterSpacing:2,marginBottom:10}}>PORT CONGESTION MAP — Click a port for details</div>
        <div style={{background:"#05070A",borderRadius:4,overflow:"hidden",position:"relative"}}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:"auto",display:"block"}}>
            {Array.from({length:6},(_,i)=><line key={`h${i}`} x1={0} y1={(i/5)*H} x2={W} y2={(i/5)*H} stroke={C.border} strokeWidth="0.4"/>)}
            {Array.from({length:13},(_,i)=><line key={`v${i}`} x1={(i/12)*W} y1={0} x2={(i/12)*W} y2={H} stroke={C.border} strokeWidth="0.4"/>)}
            {lands.map((d,i)=><path key={i} d={d} fill={C.dim} stroke={C.border} strokeWidth="0.8"/>)}
            {PORTS.map(p=>{
              const [x,y]=proj([p.lon,p.lat]),col=congColor(p.congestion),r=5+p.congestion/20;
              return (<g key={p.code} onClick={()=>setSel(sel?.code===p.code?null:p)} style={{cursor:"pointer"}}>
                <circle cx={x} cy={y} r={r+4} fill={col} opacity="0.12"/>
                <circle cx={x} cy={y} r={r} fill={col} opacity={sel?.code===p.code?1:0.75} stroke={sel?.code===p.code?"#fff":"transparent"} strokeWidth="1.5"/>
                <text x={x} y={y-r-3} textAnchor="middle" fill={C.muted} fontSize="6.5" fontFamily={C.mono}>{p.code}</text>
              </g>);
            })}
          </svg>
          {/* Legend */}
          <div style={{position:"absolute",bottom:8,right:10,display:"flex",gap:12}}>
            {[["Normal",C.green],["Moderate",C.blue],["High",C.accent],["Congested",C.red]].map(([l,c])=>(<div key={l} style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:8,height:8,borderRadius:"50%",background:c,opacity:0.8}}/><span style={{fontSize:8,color:C.muted,fontFamily:C.mono}}>{l.toUpperCase()}</span></div>))}
          </div>
        </div>
        {/* Selected port detail */}
        {sel&&(<div style={{marginTop:10,background:C.card,border:`1px solid ${congColor(sel.congestion)}44`,borderRadius:4,padding:"12px 16px",display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:12}}>
          <div style={{gridColumn:"1/3"}}><div style={{fontSize:9,color:C.muted,fontFamily:C.mono,letterSpacing:1.5,marginBottom:4}}>PORT</div><div style={{fontSize:16,fontWeight:700,color:C.text}}>{sel.name}</div><div style={{fontSize:10,color:C.muted}}>{sel.country} · {sel.code}</div></div>
          {[["Congestion",`${sel.congestion}%`,congColor(sel.congestion)],["Vessels",sel.vessels,C.blue],["Wait Time",sel.waitTime,C.accent],["Throughput",sel.throughput,C.green],["Trend",sel.trend,sel.trend.startsWith("+")?C.green:C.red]].map(([l,v,c])=>(<div key={l}><div style={{fontSize:8,color:C.muted,fontFamily:C.mono,letterSpacing:1.5,marginBottom:4}}>{l.toUpperCase()}</div><div style={{fontSize:14,fontWeight:700,fontFamily:C.mono,color:c}}>{v}</div></div>))}
        </div>)}
      </div>

      {/* Table */}
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:`1px solid ${C.border}`,background:C.card}}>
            <Th col="name" ch="Port"/><Th col="country" ch="Country"/><Th col="code" ch="Code"/>
            <Th col="congestion" ch="Congestion"/><Th col="vessels" ch="Vessels"/>
            <Th col="waitTime" ch="Wait Time"/><Th col="throughput" ch="Throughput"/>
            <Th col="trend" ch="Trend"/><Th col="status" ch="Status"/>
          </tr></thead>
          <tbody>{rows.map(p=>{
            const cc=congColor(p.congestion),sc=statusColor[p.status]||C.muted;
            return (<tr key={p.code} onClick={()=>setSel(sel?.code===p.code?null:p)}
              style={{borderBottom:`1px solid ${C.border}`,cursor:"pointer",background:sel?.code===p.code?C.dim:"transparent",transition:"background 0.1s"}}
              onMouseEnter={e=>{if(sel?.code!==p.code)e.currentTarget.style.background=C.card;}}
              onMouseLeave={e=>{e.currentTarget.style.background=sel?.code===p.code?C.dim:"transparent";}}>
              <td style={{padding:"10px 14px",fontSize:13,fontWeight:600,color:C.text}}>{p.name}</td>
              <td style={{padding:"10px 14px",fontSize:12,color:C.muted}}>{p.country}</td>
              <td style={{padding:"10px 14px"}}><Tag color={C.blue}>{p.code}</Tag></td>
              <td style={{padding:"10px 14px",minWidth:130}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{flex:1,height:4,background:C.dim,borderRadius:2}}><div style={{width:`${p.congestion}%`,height:"100%",background:cc,borderRadius:2}}/></div>
                  <span style={{fontSize:10,fontFamily:C.mono,color:cc,minWidth:28}}>{p.congestion}%</span>
                </div>
              </td>
              <td style={{padding:"10px 14px",fontFamily:C.mono,fontSize:12,color:C.text}}>{p.vessels}</td>
              <td style={{padding:"10px 14px",fontFamily:C.mono,fontSize:12,color:p.waitTime>"10h"?C.red:C.text}}>{p.waitTime}</td>
              <td style={{padding:"10px 14px",fontFamily:C.mono,fontSize:12,color:C.text}}>{p.throughput}</td>
              <td style={{padding:"10px 14px",fontFamily:C.mono,fontSize:12,color:p.trend.startsWith("+")?C.green:C.red}}>{p.trend}</td>
              <td style={{padding:"10px 14px"}}><span style={{display:"inline-flex",alignItems:"center",gap:5,background:`${sc}14`,borderRadius:3,padding:"3px 8px"}}><span style={{width:5,height:5,borderRadius:"50%",background:sc,display:"inline-block"}}/><span style={{fontSize:9,color:sc,letterSpacing:1.2,fontFamily:C.mono}}>{p.status.toUpperCase()}</span></span></td>
            </tr>);
          })}</tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Reports Tab ──────────────────────────────────────────────────────────────
const REPORT_TEMPLATES = [
  { id:"ops-weekly",   title:"Weekly Operations Summary",    desc:"Shipment KPIs, delays, on-time rates, fleet status", icon:"📊", category:"Operations", pages:8,  lastGen:"Today, 09:00"  },
  { id:"fin-monthly",  title:"Monthly Financial Report",     desc:"Revenue, costs, invoices, P&L breakdown by route",   icon:"💰", category:"Finance",    pages:14, lastGen:"May 1, 08:30"  },
  { id:"carrier-perf", title:"Carrier Performance Review",   desc:"On-time ratings, incidents, SLA compliance per carrier",icon:"🚛",category:"Operations", pages:6,  lastGen:"May 7, 14:20"  },
  { id:"fleet-util",   title:"Fleet Utilization Report",     desc:"Vessel utilization, fuel consumption, route efficiency",icon:"🚢",category:"Fleet",       pages:10, lastGen:"May 10, 11:00" },
  { id:"port-congestion",title:"Port Congestion Analysis",   desc:"Wait times, throughput, congestion trends by port",   icon:"⚓", category:"Ports",       pages:5,  lastGen:"Yesterday"      },
  { id:"co2-report",   title:"Carbon Emissions Report",      desc:"CO₂ per shipment, offsets, sustainability metrics",   icon:"🌿", category:"Compliance", pages:7,  lastGen:"May 3, 16:45"  },
  { id:"customs-log",  title:"Customs & Compliance Log",     desc:"Holds, duties, clearance times, regulatory flags",    icon:"📋", category:"Compliance", pages:12, lastGen:"May 12, 09:30" },
  { id:"route-analysis",title:"Route Cost Analysis",         desc:"Cost-per-TEU by lane, margin analysis, optimizations",icon:"🗺", category:"Finance",    pages:9,  lastGen:"May 8, 13:00"  },
];

function ReportsTab({ C }) {
  const [filter,setFilter]=useState("All");
  const [generating,setGenerating]=useState(null);
  const [generated,setGenerated]=useState({});
  const cats=["All",...[...new Set(REPORT_TEMPLATES.map(r=>r.category))]];
  const filtered=REPORT_TEMPLATES.filter(r=>filter==="All"||r.category===filter);
  const catColors={Operations:C.blue,Finance:C.green,Fleet:C.accent,Ports:C.purple,Compliance:C.orange};

  const generateReport=(r)=>{
    setGenerating(r.id);
    setTimeout(()=>{
      setGenerating(null);
      setGenerated(p=>({...p,[r.id]:true}));
      // Create a simple downloadable text report
      const now=new Date().toLocaleString();
      const content=`NEXUS LOGISTICS — ${r.title.toUpperCase()}\nGenerated: ${now}\n${"─".repeat(60)}\n\nEXECUTIVE SUMMARY\n\nThis report covers the period ending ${now}.\n\nKEY METRICS\n• Total Active Shipments: 284\n• On-Time Rate: 91%\n• Weekly Revenue: $1,847,200\n• Fleet Utilization: 84%\n• Delayed Shipments: 2 (SHP-8745, SHP-8441)\n\nOPERATIONAL HIGHLIGHTS\n• Asia-Europe route showing strongest growth: +12% MoM\n• Middle East corridor up 18% MoM — consider capacity expansion\n• US Domestic down 3% — investigate FedEx Freight partnership renewal\n• MSC remains top carrier by volume and revenue\n\nACTION ITEMS\n1. Resolve SHP-8612 Hamburg customs hold\n2. Reroute Rotterdam-bound vessels — port at 94% capacity\n3. Schedule VS-AURORA maintenance window for June 1\n4. Review fuel surcharge impact on Q2 margins\n\n${"─".repeat(60)}\nReport generated by NEXUS ANALYTICS v3.1\n© 2025 Nexus Logistics Corporation\n`;
      const blob=new Blob([content],{type:"text/plain"});
      Object.assign(document.createElement("a"),{href:URL.createObjectURL(blob),download:`nexus-${r.id}-${Date.now()}.txt`}).click();
    },1800);
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        {[["Report Templates",REPORT_TEMPLATES.length,C.text],["Generated Today",3,C.green],["Scheduled",5,C.accent],["Compliance Reports",REPORT_TEMPLATES.filter(r=>r.category==="Compliance").length,C.blue]].map(([l,v,c])=>(<div key={l} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"14px 16px"}}><div style={{fontSize:9,color:C.muted,fontFamily:C.mono,letterSpacing:2,marginBottom:6}}>{String(l).toUpperCase()}</div><div style={{fontSize:28,fontWeight:900,fontFamily:C.mono,color:c}}>{v}</div></div>))}
      </div>

      {/* Filter */}
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        {cats.map(cat=>(<button key={cat} onClick={()=>setFilter(cat)} style={{background:filter===cat?C.accentLo:"none",border:`1px solid ${filter===cat?C.accentMid:C.border}`,borderRadius:3,padding:"6px 14px",fontSize:11,fontWeight:600,letterSpacing:1,color:filter===cat?C.accent:C.muted,cursor:"pointer",fontFamily:C.sans,transition:"all 0.15s"}}>{cat}</button>))}
        <span style={{marginLeft:"auto",fontSize:10,color:C.muted,fontFamily:C.mono}}>{filtered.length} templates</span>
      </div>

      {/* Report cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:12}}>
        {filtered.map(r=>{
          const cc=catColors[r.category]||C.muted;
          const isGen=generating===r.id;
          const isDone=generated[r.id];
          return (
            <div key={r.id} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"18px",position:"relative",overflow:"hidden",transition:"border-color 0.2s"}} onMouseEnter={e=>e.currentTarget.style.borderColor=cc+"55"} onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${cc},transparent)`}}/>
              <div style={{display:"flex",gap:12,marginBottom:14}}>
                <div style={{width:40,height:40,borderRadius:8,background:`${cc}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{r.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:4}}>{r.title}</div>
                  <div style={{fontSize:11,color:C.muted,lineHeight:1.4}}>{r.desc}</div>
                </div>
              </div>
              <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap"}}>
                <Tag color={cc}>{r.category}</Tag>
                <Tag color={C.muted}>{r.pages} pages</Tag>
                <span style={{fontSize:9,color:C.muted,fontFamily:C.mono,marginLeft:"auto",alignSelf:"center"}}>Last: {r.lastGen}</span>
              </div>
              <button onClick={()=>generateReport(r)} disabled={isGen}
                style={{width:"100%",background:isGen?C.dim:isDone?C.greenLo:C.accentLo,border:`1px solid ${isGen?C.border:isDone?C.green+"44":C.accentMid}`,borderRadius:4,padding:"9px",fontSize:12,fontWeight:700,fontFamily:C.sans,letterSpacing:1,color:isGen?C.muted:isDone?C.green:C.accent,cursor:isGen?"default":"pointer",transition:"all 0.2s",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                {isGen?(<><span style={{display:"inline-block",width:12,height:12,border:`2px solid ${C.muted}`,borderTop:`2px solid ${C.accent}`,borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/> GENERATING…</>):isDone?"✓ GENERATED — DOWNLOAD AGAIN":"⬇ GENERATE REPORT"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Recent reports */}
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"16px"}}>
        <div style={{fontSize:9,color:C.muted,fontFamily:C.mono,letterSpacing:2,marginBottom:14}}>RECENT REPORT HISTORY</div>
        {[
          {title:"Weekly Operations Summary",   date:"Today, 09:00",   size:"2.4 MB",  user:"admin@nexus.io",   status:"ready"},
          {title:"Monthly Financial Report",    date:"May 1, 08:30",   size:"4.1 MB",  user:"finance@nexus.io", status:"ready"},
          {title:"Carrier Performance Review",  date:"May 7, 14:20",   size:"1.8 MB",  user:"admin@nexus.io",   status:"ready"},
          {title:"Port Congestion Analysis",    date:"Yesterday",      size:"1.2 MB",  user:"ops@nexus.io",     status:"ready"},
          {title:"Carbon Emissions Q1",         date:"Apr 30, 17:00",  size:"3.2 MB",  user:"admin@nexus.io",   status:"archived"},
        ].map((h,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:14,padding:"10px 0",borderBottom:i<4?`1px solid ${C.border}`:"none"}}>
          <span style={{fontSize:18}}>📄</span>
          <div style={{flex:1}}><div style={{fontSize:13,color:C.text,fontWeight:600}}>{h.title}</div><div style={{fontSize:10,color:C.muted,fontFamily:C.mono,marginTop:2}}>{h.user} · {h.date} · {h.size}</div></div>
          <span style={{fontSize:9,fontFamily:C.mono,color:h.status==="ready"?C.green:C.muted,background:h.status==="ready"?C.greenLo:C.dim,padding:"2px 8px",borderRadius:2}}>{h.status.toUpperCase()}</span>
          <button style={{background:C.dim,border:`1px solid ${C.border}`,borderRadius:3,padding:"5px 10px",fontSize:10,color:C.muted,cursor:"pointer",fontFamily:C.mono,letterSpacing:1}}>⬇</button>
        </div>))}
      </div>
    </div>
  );
}

// ─── Command Palette ──────────────────────────────────────────────────────────
const CMD_ITEMS = [
  {icon:"📊",label:"Go to Overview",         action:"tab:overview"},
  {icon:"📦",label:"Go to Shipments",         action:"tab:shipments"},
  {icon:"🗺", label:"Go to Routes",           action:"tab:routes"},
  {icon:"🚢",label:"Go to Fleet",             action:"tab:fleet"},
  {icon:"🤝",label:"Go to Carriers",          action:"tab:carriers"},
  {icon:"⚠️",label:"Go to Alerts",            action:"tab:alerts"},
  {icon:"📈",label:"Go to Analytics",         action:"tab:analytics"},
  {icon:"💰",label:"Go to Finance",           action:"tab:finance"},
  {icon:"⚓",label:"Go to Ports",             action:"tab:ports"},
  {icon:"📋",label:"Go to Reports",           action:"tab:reports"},
  {icon:"✦", label:"Open AI Analyst",         action:"ai"},
  {icon:"🌙",label:"Toggle Theme",            action:"theme"},
  {icon:"⚙️",label:"Open Settings",           action:"settings"},
  {icon:"⬇", label:"Export Shipments CSV",    action:"export:shipments"},
  {icon:"🔍",label:"Search SHP-8821",         action:"ship:SHP-8821"},
  {icon:"🔍",label:"Search SHP-8745 (Delayed)",action:"ship:SHP-8745"},
];

function CommandPalette({ onAction, onClose, C }) {
  const [q,setQ]=useState("");
  const [idx,setIdx]=useState(0);
  const inputRef=useRef(null);
  useEffect(()=>{ inputRef.current?.focus(); },[]);
  const results=q?CMD_ITEMS.filter(i=>i.label.toLowerCase().includes(q.toLowerCase())):CMD_ITEMS;
  useEffect(()=>setIdx(0),[q]);

  const handleKey=(e)=>{
    if(e.key==="ArrowDown"){e.preventDefault();setIdx(p=>Math.min(p+1,results.length-1));}
    if(e.key==="ArrowUp"){e.preventDefault();setIdx(p=>Math.max(p-1,0));}
    if(e.key==="Enter"&&results[idx]){onAction(results[idx].action);onClose();}
    if(e.key==="Escape")onClose();
  };

  return (
    <div style={{position:"fixed",inset:0,zIndex:300,background:"#000000AA",display:"flex",alignItems:"flex-start",justifyContent:"center",paddingTop:"15vh"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:540,background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",boxShadow:"0 24px 80px #00000060",animation:"fadeScaleIn 0.15s ease"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderBottom:`1px solid ${C.border}`}}>
          <span style={{fontSize:16,color:C.muted}}>⌘</span>
          <input ref={inputRef} value={q} onChange={e=>setQ(e.target.value)} onKeyDown={handleKey}
            placeholder="Type a command or search…"
            style={{flex:1,background:"none",border:"none",color:C.text,fontSize:14,fontFamily:C.sans,outline:"none",letterSpacing:0.5}}/>
          <kbd style={{background:C.dim,border:`1px solid ${C.border}`,borderRadius:3,padding:"2px 6px",fontSize:10,fontFamily:C.mono,color:C.muted}}>ESC</kbd>
        </div>
        <div style={{maxHeight:340,overflowY:"auto"}}>
          {results.length===0&&(<div style={{padding:"24px",textAlign:"center",color:C.muted,fontSize:13}}>No commands found</div>)}
          {results.map((item,i)=>(<div key={i} onClick={()=>{onAction(item.action);onClose();}}
            style={{display:"flex",alignItems:"center",gap:12,padding:"10px 16px",cursor:"pointer",background:i===idx?C.accentLo:"transparent",transition:"background 0.1s"}}
            onMouseEnter={()=>setIdx(i)}>
            <span style={{fontSize:16,width:24,textAlign:"center"}}>{item.icon}</span>
            <span style={{fontSize:13,color:i===idx?C.accent:C.text,flex:1}}>{item.label}</span>
            {i===idx&&<span style={{fontSize:9,color:C.accent,fontFamily:C.mono}}>↵ ENTER</span>}
          </div>))}
        </div>
        <div style={{padding:"8px 16px",borderTop:`1px solid ${C.border}`,display:"flex",gap:16,fontSize:9,color:C.muted,fontFamily:C.mono}}>
          <span>↑↓ navigate</span><span>↵ select</span><span>esc close</span><span style={{marginLeft:"auto"}}>⌘K to open</span>
        </div>
      </div>
    </div>
  );
}

// ─── World Clock Bar ──────────────────────────────────────────────────────────
const CLOCKS=[
  {city:"New York",   tz:"America/New_York",   flag:"🇺🇸"},
  {city:"London",     tz:"Europe/London",       flag:"🇬🇧"},
  {city:"Dubai",      tz:"Asia/Dubai",          flag:"🇦🇪"},
  {city:"Singapore",  tz:"Asia/Singapore",      flag:"🇸🇬"},
  {city:"Tokyo",      tz:"Asia/Tokyo",          flag:"🇯🇵"},
  {city:"Sydney",     tz:"Australia/Sydney",    flag:"🇦🇺"},
];
function WorldClockBar({ C }) {
  const [times,setTimes]=useState({});
  useEffect(()=>{
    const update=()=>{
      const t={};
      CLOCKS.forEach(c=>{try{t[c.city]=new Date().toLocaleTimeString("en-US",{timeZone:c.tz,hour:"2-digit",minute:"2-digit",hour12:false});}catch{t[c.city]="--:--";}});
      setTimes(t);
    };
    update();
    const id=setInterval(update,10000);
    return()=>clearInterval(id);
  },[]);
  return (
    <div style={{borderBottom:`1px solid ${C.border}`,background:C.bg,padding:"0 20px",display:"flex",alignItems:"center",gap:0,overflowX:"auto",height:32}}>
      <span style={{fontSize:8,color:C.muted,fontFamily:C.mono,letterSpacing:2,marginRight:16,flexShrink:0}}>WORLD CLOCK</span>
      {CLOCKS.map((c,i)=>(<div key={c.city} style={{display:"flex",alignItems:"center",gap:6,padding:"0 14px",borderRight:i<CLOCKS.length-1?`1px solid ${C.border}`:undefined,flexShrink:0}}>
        <span style={{fontSize:12}}>{c.flag}</span>
        <span style={{fontSize:10,color:C.muted,letterSpacing:1}}>{c.city}</span>
        <span style={{fontSize:11,fontFamily:C.mono,color:C.text,fontWeight:700}}>{times[c.city]||"--:--"}</span>
      </div>))}
      <div style={{marginLeft:"auto",fontSize:9,color:C.muted,fontFamily:C.mono,flexShrink:0,paddingLeft:16}}>
        {new Date().toUTCString().slice(0,22).toUpperCase()} UTC
      </div>
    </div>
  );
}

// ─── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [theme,setTheme]=useState("dark");
  const C=theme==="dark"?DARK:LIGHT;
  const [tab,setTab]=useState("overview");
  const [sel,setSel]=useState(null);
  const [showAI,setShowAI]=useState(false);
  const [showNotif,setShowNotif]=useState(false);
  const [showSettings,setShowSettings]=useState(false);
  const [showCmd,setShowCmd]=useState(false);
  const [tick,setTick]=useState(0);
  const [settings,setSettings]=useState({ticker:true,autoRefresh:true,soundAlerts:false,emailDigest:true,pushNotif:false,showForecast:true,showCost:true,compactTable:false,showFlags:true,showClock:true});
  const liveRevenue=1847200+tick*340;
  const unreadNotifs=NOTIF_FEED.filter(n=>!n.read).length;
  const unresolvedAlerts=ALERTS_INIT.filter(a=>!a.resolved).length;

  useEffect(()=>{const t=setInterval(()=>setTick(p=>p+1),3000);return()=>clearInterval(t);},[]);

  // Keyboard shortcuts
  useEffect(()=>{
    const tabMap={"1":"overview","2":"shipments","3":"routes","4":"fleet","5":"carriers","6":"alerts","7":"analytics","8":"finance","9":"ports","0":"reports"};
    const handler=(e)=>{
      if(e.target.tagName==="INPUT")return;
      // Cmd/Ctrl+K → command palette
      if((e.metaKey||e.ctrlKey)&&e.key==="k"){e.preventDefault();setShowCmd(p=>!p);return;}
      if(showCmd)return;
      const t=tabMap[e.key];
      if(t){setTab(t);setSel(null);setShowAI(false);setShowSettings(false);}
      if(e.key==="a"||e.key==="A"){setShowAI(p=>!p);setShowSettings(false);}
      if(e.key==="t"||e.key==="T")setTheme(th=>th==="dark"?"light":"dark");
      if(e.key==="Escape"){setSel(null);setShowAI(false);setShowNotif(false);setShowSettings(false);setShowCmd(false);}
    };
    window.addEventListener("keydown",handler);
    return()=>window.removeEventListener("keydown",handler);
  },[showCmd]);

  const handleCmdAction=(action)=>{
    if(action.startsWith("tab:")){const t=action.split(":")[1];setTab(t);setSel(null);setShowAI(false);setShowSettings(false);}
    else if(action==="ai"){setShowAI(p=>!p);setShowSettings(false);}
    else if(action==="theme")setTheme(t=>t==="dark"?"light":"dark");
    else if(action==="settings"){setShowSettings(p=>!p);setShowAI(false);}
    else if(action==="export:shipments"){const hdr="ID,Origin,Dest,Carrier,Type,Value,ETA,Status";const body=SHIPMENTS.map(s=>`${s.id},${s.origin},${s.dest},${s.carrier},${s.type},$${s.value},${s.eta},${s.status}`).join("\n");const blob=new Blob([[hdr,body].join("\n")],{type:"text/csv"});Object.assign(document.createElement("a"),{href:URL.createObjectURL(blob),download:"nexus-shipments.csv"}).click();}
    else if(action.startsWith("ship:")){const id=action.split(":")[1];const s=SHIPMENTS.find(x=>x.id===id);if(s){setTab("shipments");setSel(s);}}
  };

  const TABS=[
    {id:"overview",  label:"OVERVIEW",  key:"1"},
    {id:"shipments", label:"SHIPMENTS", key:"2"},
    {id:"routes",    label:"ROUTES",    key:"3"},
    {id:"fleet",     label:"FLEET",     key:"4"},
    {id:"carriers",  label:"CARRIERS",  key:"5"},
    {id:"alerts",    label:"ALERTS",    key:"6", badge:unresolvedAlerts},
    {id:"analytics", label:"ANALYTICS", key:"7"},
    {id:"finance",   label:"FINANCE",   key:"8"},
    {id:"ports",     label:"PORTS",     key:"9"},
    {id:"reports",   label:"REPORTS",   key:"0"},
  ];

  const css=`
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Barlow+Condensed:wght@300;400;600;700;900&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    body{background:${C.bg};}
    ::-webkit-scrollbar{width:4px;height:4px;}
    ::-webkit-scrollbar-track{background:${C.surface};}
    ::-webkit-scrollbar-thumb{background:${C.dim};border-radius:2px;}
    input::placeholder{color:${C.muted};}
    input:focus{border-color:${C.accentMid}!important;outline:none;}
    @keyframes slideInRight{from{transform:translateX(40px);opacity:0}to{transform:translateX(0);opacity:1}}
    @keyframes fadeScaleIn{from{opacity:0;transform:scale(0.96)}to{opacity:1;transform:scale(1)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}
    @keyframes spin{to{transform:rotate(360deg)}}
    .ldot{animation:pulse 2s infinite;}
    button:focus{outline:none;}
  `;

  const overlay=(showAI||showSettings||sel)&&!showNotif;

  return (
    <div style={{fontFamily:C.sans,background:C.bg,minHeight:"100vh",color:C.text}} onClick={e=>{if(showNotif&&!e.target.closest("[data-notif]"))setShowNotif(false);}}>
      <style>{css}</style>

      {/* Header */}
      <div style={{borderBottom:`1px solid ${C.border}`,padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:50,position:"sticky",top:0,zIndex:150,background:C.bg}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:4,height:26,background:C.accent}}/>
            <span style={{fontSize:18,fontWeight:900,letterSpacing:4,color:C.text}}>NEXUS</span>
            <span style={{fontSize:18,fontWeight:300,letterSpacing:3,color:C.muted}}>LOGISTICS</span>
          </div>
          <div style={{width:1,height:18,background:C.border}}/>
          <span style={{fontSize:10,color:C.muted,fontFamily:C.mono,letterSpacing:1}}>ANALYTICS v4.0</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {/* Command Palette trigger */}
          <button onClick={()=>setShowCmd(true)} style={{background:C.dim,border:`1px solid ${C.border}`,borderRadius:4,padding:"5px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:8,color:C.muted,fontFamily:C.mono,fontSize:10,transition:"all 0.15s"}} title="Open Command Palette (⌘K)">
            <span>⌘</span><span style={{letterSpacing:1}}>K</span>
          </button>
          <div style={{display:"flex",alignItems:"center",gap:6}}><div className="ldot" style={{width:6,height:6,borderRadius:"50%",background:C.green}}/><span style={{fontSize:10,color:C.green,fontFamily:C.mono}}>LIVE</span></div>
          {settings.ticker&&(<div style={{background:C.accentLo,border:`1px solid ${C.accentMid}`,borderRadius:4,padding:"4px 12px"}}><span style={{fontSize:11,color:C.accent,fontFamily:C.mono}}>$<Num v={liveRevenue} d={700}/></span><span style={{fontSize:9,color:C.muted,fontFamily:C.mono}}> YTD</span></div>)}
          <button onClick={()=>{setShowAI(p=>!p);setShowSettings(false);setSel(null);}} style={{background:showAI?C.accentLo:C.dim,border:`1px solid ${showAI?C.accentMid:C.border}`,borderRadius:4,padding:"5px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:6,color:showAI?C.accent:C.muted,fontFamily:C.sans,fontSize:12,fontWeight:700,letterSpacing:1,transition:"all 0.15s"}}>✦ AI</button>
          <div style={{position:"relative"}} data-notif>
            <button onClick={e=>{e.stopPropagation();setShowNotif(p=>!p);setShowAI(false);setShowSettings(false);}} style={{background:showNotif?C.accentLo:C.dim,border:`1px solid ${showNotif?C.accentMid:C.border}`,borderRadius:4,padding:"5px 10px",cursor:"pointer",color:showNotif?C.accent:C.muted,fontSize:16,display:"flex",alignItems:"center",position:"relative",transition:"all 0.15s"}}>🔔{unreadNotifs>0&&<span style={{position:"absolute",top:2,right:2,width:8,height:8,background:C.red,borderRadius:"50%"}}/>}</button>
            {showNotif&&<NotifDrawer onClose={()=>setShowNotif(false)} C={C}/>}
          </div>
          <button onClick={()=>{setShowSettings(p=>!p);setShowAI(false);setSel(null);}} style={{background:showSettings?C.accentLo:C.dim,border:`1px solid ${showSettings?C.accentMid:C.border}`,borderRadius:4,padding:"5px 10px",cursor:"pointer",color:showSettings?C.accent:C.muted,fontSize:16,transition:"all 0.15s"}}>⚙️</button>
          <button onClick={()=>setTheme(t=>t==="dark"?"light":"dark")} style={{background:C.dim,border:`1px solid ${C.border}`,borderRadius:4,padding:"5px 10px",cursor:"pointer",fontSize:16,color:C.muted,transition:"all 0.15s"}}>{theme==="dark"?"☀️":"🌙"}</button>
          <div style={{width:28,height:28,borderRadius:"50%",background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:900,color:"#000",cursor:"pointer"}}>A</div>
        </div>
      </div>

      {/* World Clock Bar */}
      {settings.showClock&&<WorldClockBar C={C}/>}

      {/* Tab bar */}
      <div style={{borderBottom:`1px solid ${C.border}`,padding:"0 20px",display:"flex",position:"sticky",top:settings.showClock?82:50,zIndex:149,background:C.bg,overflowX:"auto"}}>
        {TABS.map(t=>(<button key={t.id} onClick={()=>{setTab(t.id);setSel(null);}} style={{background:"none",border:"none",cursor:"pointer",padding:"10px 16px",fontSize:11,fontWeight:700,letterSpacing:2,fontFamily:C.sans,color:tab===t.id?C.accent:C.muted,borderBottom:tab===t.id?`2px solid ${C.accent}`:"2px solid transparent",marginBottom:-1,transition:"color 0.15s",display:"flex",alignItems:"center",gap:6,whiteSpace:"nowrap"}}>
          {t.label}
          {t.badge>0&&<span style={{background:C.red,color:"#fff",borderRadius:10,padding:"0 5px",fontSize:9,fontFamily:C.mono}}>{t.badge}</span>}
          <span style={{fontSize:8,color:C.dim,fontFamily:C.mono,opacity:0.6}}>{t.key}</span>
        </button>))}
      </div>

      {/* Content */}
      <div style={{padding:"18px 20px",maxWidth:1440,margin:"0 auto",paddingRight:(showAI||showSettings)?440:20,transition:"padding-right 0.25s ease"}}>
        {tab==="overview"  && <OverviewTab  liveRevenue={liveRevenue} C={C}/>}
        {tab==="shipments" && <ShipmentsTab onSelect={s=>{setSel(s);setShowAI(false);setShowSettings(false);}} selected={sel} C={C}/>}
        {tab==="routes"    && <RoutesTab    C={C}/>}
        {tab==="fleet"     && <FleetTab     C={C}/>}
        {tab==="carriers"  && <CarriersTab  C={C}/>}
        {tab==="alerts"    && <AlertsTab    onSelect={s=>{setSel(s);setTab("shipments");}} C={C}/>}
        {tab==="analytics" && <AnalyticsTab C={C}/>}
        {tab==="finance"   && <FinanceTab   C={C}/>}
        {tab==="ports"     && <PortsTab     C={C}/>}
        {tab==="reports"   && <ReportsTab   C={C}/>}
      </div>

      {/* Overlays */}
      {overlay&&<div onClick={()=>{setSel(null);setShowAI(false);setShowSettings(false);}} style={{position:"fixed",inset:0,background:"#00000055",zIndex:199}}/>}
      {sel&&!showAI&&!showSettings&&<DetailPanel shipment={sel} onClose={()=>setSel(null)} C={C}/>}
      {showAI&&<AIPanel onClose={()=>setShowAI(false)} C={C}/>}
      {showSettings&&<SettingsPanel onClose={()=>setShowSettings(false)} theme={theme} setTheme={setTheme} C={C} settings={settings} setSettings={setSettings}/>}
      {showCmd&&<CommandPalette onAction={handleCmdAction} onClose={()=>setShowCmd(false)} C={C}/>}
    </div>
  );
}
