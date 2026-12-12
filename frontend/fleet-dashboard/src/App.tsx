import {useCallback,useEffect,useMemo,useRef,useState} from 'react'
import type {FormEvent,ReactNode} from 'react'
import {
  Activity,AlertTriangle,ArrowDownRight,ArrowRight,ArrowUpRight,Battery,BatteryCharging,
  Bell,Check,CheckCircle2,ChevronDown,ChevronRight,CircleAlert,Clock3,Crosshair,
  Gauge,LogOut,MapPin,Menu,Navigation,Plus,PlugZap,Radio,RefreshCw,Route,
  Search,Send,ShieldCheck,Signal,Truck,Wrench,X,Zap,CarFront,ClipboardList
} from 'lucide-react'

type Tab='overview'|'vehicles'|'missions'|'telemetry'|'charging'|'maintenance'|'alerts'
type Connection='checking'|'waking'|'connected'|'degraded'|'offline'
type Vehicle={id:string;vehicleNumber:string;vin?:string|null;manufacturer?:string|null;model?:string|null;vehicleType:string;status:string;batteryPercentage:number;latitude:number|null;longitude:number|null;lastTelemetryAt:string|null}
type Mission={id:string;missionNumber:string;missionType:string;status:string;priority:number;assignedVehicleId:string|null;pickupLatitude:number;pickupLongitude:number;destinationLatitude:number;destinationLongitude:number;requestedAt?:string}
type ChargingSession={id:string;vehicleId:string;status:string;startedAt:string;endedAt?:string|null;startBatteryPercentage:number;endBatteryPercentage?:number|null;energyDeliveredKwh?:number|null}
type WorkOrder={id:string;vehicleId:string;category:string;status:string;description?:string|null;openedAt:string;closedAt?:string|null}
type VehicleAlert={id:string;vehicleId:string;alertType:string;severity:string;status:string;message:string;createdAt:string;acknowledgedAt?:string|null}
type DispatchCandidate={vehicleId:string;vehicleNumber:string;batteryPercentage:number;distanceKm:number;score:number}
type VehicleDraft={vehicleNumber:string;vin:string;manufacturer:string;model:string;vehicleType:string;batteryPercentage:number}
type MissionDraft={missionNumber:string;missionType:string;priority:number;pickupLatitude:string;pickupLongitude:string;destinationLatitude:string;destinationLongitude:string}
type TelemetryDraft={vehicleId:string;latitude:string;longitude:string;batteryPercentage:string;speedKph:string}

const API_ORIGIN=(import.meta.env.VITE_API_BASE_URL||'').trim().replace(/\/+$/,'')
const API=API_ORIGIN?API_ORIGIN+'/api/v1':''
const HERO='https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/ZOOX_Autonomous_Car_%285126294711%29.jpg/1280px-ZOOX_Autonomous_Car_%285126294711%29.jpg'
const transitionMap:Record<string,string[]>={AVAILABLE:['RESERVED','CHARGING','MAINTENANCE','OFFLINE','RETIRED'],RESERVED:['ASSIGNED','AVAILABLE','OFFLINE'],ASSIGNED:['ON_MISSION','AVAILABLE','OFFLINE'],ON_MISSION:['AVAILABLE','CHARGING','MAINTENANCE','OFFLINE'],CHARGING:['AVAILABLE','MAINTENANCE','OFFLINE'],MAINTENANCE:['AVAILABLE','OFFLINE'],OFFLINE:['AVAILABLE','MAINTENANCE','RETIRED'],RETIRED:[]}
const tabs:{id:Tab;label:string;icon:typeof Activity;group:string}[]=[
 {id:'overview',label:'Overview',icon:Gauge,group:'COMMAND'},
 {id:'vehicles',label:'Vehicles',icon:CarFront,group:'COMMAND'},
 {id:'missions',label:'Missions & dispatch',icon:Route,group:'COMMAND'},
 {id:'telemetry',label:'Telemetry',icon:Radio,group:'INTELLIGENCE'},
 {id:'charging',label:'Charging',icon:PlugZap,group:'INTELLIGENCE'},
 {id:'maintenance',label:'Maintenance',icon:Wrench,group:'INTELLIGENCE'},
 {id:'alerts',label:'Alerts',icon:Bell,group:'INTELLIGENCE'}
]
function toArray<T,>(value:unknown):T[]{if(Array.isArray(value))return value as T[];if(value&&typeof value==='object'){const v=value as {content?:unknown;data?:unknown;items?:unknown};if(Array.isArray(v.content))return v.content as T[];if(Array.isArray(v.data))return v.data as T[];if(Array.isArray(v.items))return v.items as T[]}return []}
function fmtDate(value?:string|null){if(!value)return '—';const d=new Date(value);return Number.isNaN(d.getTime())?'—':d.toLocaleString(undefined,{month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'})}
function ageLabel(value?:string|null){if(!value)return 'No telemetry';const mins=Math.max(0,Math.floor((Date.now()-new Date(value).getTime())/60000));if(mins<1)return 'Just now';if(mins<60)return mins+'m ago';const hours=Math.floor(mins/60);if(hours<24)return hours+'h ago';return Math.floor(hours/24)+'d ago'}
function fresh(value?:string|null){return !!value&&Date.now()-new Date(value).getTime()<=5*60*1000}
function n(value:number|undefined|null,digits=0){return typeof value==='number'&&Number.isFinite(value)?value.toFixed(digits):'—'}
function errorText(error:unknown){return error instanceof Error?error.message:String(error)}
function shortId(value?:string|null){return value?value.slice(0,8).toUpperCase():'—'}
function StatusPill({value}:{value:string}){const cls=value.toLowerCase().replaceAll('_','-');return <span className={'status-pill '+cls}><i/>{value.replaceAll('_',' ')}</span>}
function Metric({label,value,detail,icon:Icon,accent='blue',onClick}:{label:string;value:string|number;detail:string;icon:typeof Activity;accent?:string;onClick?:()=>void}){return <button type="button" className={'metric-card '+accent} onClick={onClick} disabled={!onClick}><span className="metric-label">{label}<Icon size={17}/></span><strong>{value}</strong><span className="metric-detail">{detail}<ArrowUpRight size={13}/></span></button>}
function SectionHeading({eyebrow,title,description,action}:{eyebrow:string;title:string;description?:string;action?:ReactNode}){return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description&&<p>{description}</p>}</div>{action}</div>}
function Empty({title,detail,action}:{title:string;detail:string;action?:ReactNode}){return <div className="empty-state"><span className="empty-icon"><Activity size={22}/></span><b>{title}</b><p>{detail}</p>{action}</div>}
function Field({label,children,help}:{label:string;children:ReactNode;help?:string}){return <label className="field"><span>{label}</span>{children}{help&&<small>{help}</small>}</label>}

export default function App(){
 const [credentials,setCredentials]=useState(()=>sessionStorage.getItem('fleetos-auth')||'')
 const [operator,setOperator]=useState('fleet-demo-operator')
 const [password,setPassword]=useState('')
 const [loginError,setLoginError]=useState('')
 const [tab,setTab]=useState<Tab>('overview')
 const [menuOpen,setMenuOpen]=useState(false)
 const [connection,setConnection]=useState<Connection>('checking')
 const [loading,setLoading]=useState(false)
 const [saving,setSaving]=useState(false)
 const [lastSynced,setLastSynced]=useState<string|null>(null)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [vehicles,setVehicles]=useState<Vehicle[]>([])
 const [missions,setMissions]=useState<Mission[]>([])
 const [charging,setCharging]=useState<ChargingSession[]>([])
 const [maintenance,setMaintenance]=useState<WorkOrder[]>([])
 const [alerts,setAlerts]=useState<VehicleAlert[]>([])
 const [vehicleQuery,setVehicleQuery]=useState('')
 const [missionQuery,setMissionQuery]=useState('')
 const [vehicleStatus,setVehicleStatus]=useState('ALL')
 const [missionStatus,setMissionStatus]=useState('ALL')
 const [showVehicleForm,setShowVehicleForm]=useState(false)
 const [showMissionForm,setShowMissionForm]=useState(false)
 const [vehicleDraft,setVehicleDraft]=useState<VehicleDraft>({vehicleNumber:'',vin:'',manufacturer:'',model:'',vehicleType:'ELECTRIC',batteryPercentage:85})
 const [missionDraft,setMissionDraft]=useState<MissionDraft>({missionNumber:'',missionType:'REBALANCE',priority:3,pickupLatitude:'',pickupLongitude:'',destinationLatitude:'',destinationLongitude:''})
 const [telemetryDraft,setTelemetryDraft]=useState<TelemetryDraft>({vehicleId:'',latitude:'',longitude:'',batteryPercentage:'80',speedKph:'0'})
 const [workDraft,setWorkDraft]=useState({vehicleId:'',category:'INSPECTION',description:''})
 const [chargeVehicle,setChargeVehicle]=useState('')
 const [chargeFinish,setChargeFinish]=useState({sessionId:'',batteryPercentage:'',energyDeliveredKwh:''})
 const [candidateMission,setCandidateMission]=useState<Mission|null>(null)
 const [candidates,setCandidates]=useState<DispatchCandidate[]>([])
 const [candidateLoading,setCandidateLoading]=useState(false)
 const refreshLock=useRef(false)
 const mutationLock=useRef(false)
 const timerRef=useRef<number|undefined>(undefined)
 const headers=useMemo(()=>({'Accept':'application/json','Content-Type':'application/json',...(credentials?{Authorization:'Basic '+credentials}:{})}),[credentials])
 const pageTitle=tabs.find(t=>t.id===tab)?.label||'Overview'

 const request=useCallback(async(path:string,options:RequestInit={})=>{
  if(!API)throw new Error('VITE_API_BASE_URL is missing. Set it to the Render API origin in Vercel and redeploy.')
  const h=new Headers(headers);new Headers(options.headers).forEach((v,k)=>h.set(k,v))
  const controller=new AbortController()
  const timeout=window.setTimeout(()=>controller.abort(),30000)
  let response:Response
  try{response=await fetch(API+path,{...options,headers:h,signal:controller.signal,cache:'no-store'})}
  catch(e){if(e instanceof Error&&e.name==='AbortError')throw new Error('The API request timed out. Render may be waking up; retry after the health check completes.');throw new Error('The API request could not reach Render or was blocked by browser CORS. Check API health and the allowed Vercel origin.')}
  finally{window.clearTimeout(timeout)}
  if(response.status===401)throw new Error('AUTH_REQUIRED: The operator username or password was rejected.')
  const raw=response.status===204?'':await response.text()
  if(!response.ok){let message='HTTP '+response.status+' on '+path;try{const body=JSON.parse(raw);message=body.message||body.detail||body.error||body.title||message}catch{if(raw)message=raw.slice(0,200)}throw new Error(message)}
  if(!raw)return null
  const type=response.headers.get('content-type')||''
  if(type.includes('application/json')){try{return JSON.parse(raw)}catch{throw new Error('The API returned invalid JSON for '+path)}}
  return raw
 },[headers])

 const waitForApi=useCallback(async()=>{
  if(!API_ORIGIN)throw new Error('API URL is missing. Configure VITE_API_BASE_URL in Vercel.')
  const deadline=Date.now()+210000
  let tries=0,last='Render did not respond to the health check.'
  while(Date.now()<deadline){
   const controller=new AbortController()
   const timeout=window.setTimeout(()=>controller.abort(),12000)
   try{
    const response=await fetch(API_ORIGIN+'/actuator/health',{method:'GET',headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal})
    const body=await response.json().catch(()=>null)
    if(response.ok&&body?.status==='UP')return
    last=response.ok?'The health endpoint did not report UP.':'Health check returned HTTP '+response.status+'.'
   }catch(e){last=e instanceof Error&&e.name==='AbortError'?'The health endpoint timed out while Render was starting.':'The browser could not reach the health endpoint. This may be a network or CORS issue.'}
   finally{window.clearTimeout(timeout)}
   setConnection(tries<2?'checking':'waking')
   if(Date.now()<deadline)await new Promise(resolve=>window.setTimeout(resolve,tries<3?2500:5000))
   tries++
  }
  throw new Error('The FleetOS API did not become healthy within 210 seconds. '+last+' Render Free services can sleep while idle; select Reconnect API to retry.')
 },[])

 const refresh=useCallback(async()=>{
  if(!credentials||refreshLock.current)return false
  refreshLock.current=true;setLoading(true);setError('');setConnection('checking')
  try{
   await waitForApi()
   const results=await Promise.allSettled([
    request('/vehicles'),request('/missions'),request('/charging'),request('/maintenance'),request('/alerts')
   ])
   const [v,m,c,w,a]=results
   if(v.status==='rejected')throw new Error('Vehicle data: '+errorText(v.reason))
   if(m.status==='rejected')throw new Error('Mission data: '+errorText(m.reason))
   setVehicles(toArray<Vehicle>(v.value));setMissions(toArray<Mission>(m.value))
   if(c.status==='fulfilled')setCharging(toArray<ChargingSession>(c.value))
   if(w.status==='fulfilled')setMaintenance(toArray<WorkOrder>(w.value))
   if(a.status==='fulfilled')setAlerts(toArray<VehicleAlert>(a.value))
   const optionalFailures=[c,w,a].filter(x=>x.status==='rejected').length
   setConnection(optionalFailures?'degraded':'connected')
   if(optionalFailures)setError('Fleet and mission data are connected, but '+optionalFailures+' supporting module(s) could not be loaded. Their last successful data is retained.')
   setLastSynced(new Date().toISOString())
   setLoginError('')
   setPassword('')
   return true
  }catch(e){
   const message=errorText(e)
   if(message.startsWith('AUTH_REQUIRED:')){sessionStorage.removeItem('fleetos-auth');setCredentials('');setLoginError('Sign-in rejected. The Operator ID must exactly match FLEETOS_ADMIN_USER in Render, and the password must match FLEETOS_ADMIN_PASSWORD. Check capitalization and remove accidental spaces.')}
   setConnection('offline');setError(message.replace('AUTH_REQUIRED: ',''))
   return false
  }finally{refreshLock.current=false;setLoading(false)}
 },[credentials,request,waitForApi])

 useEffect(()=>{
  if(!credentials)return
  void refresh()
  timerRef.current=window.setInterval(()=>{if(!refreshLock.current)void refresh()},45000)
  return()=>{if(timerRef.current)window.clearInterval(timerRef.current)}
 },[credentials,refresh])

 const logout=()=>{sessionStorage.removeItem('fleetos-auth');setCredentials('');setPassword('');setVehicles([]);setMissions([]);setCharging([]);setMaintenance([]);setAlerts([]);setConnection('checking')}
 const login=(event:FormEvent)=>{event.preventDefault();setLoginError('');setError('');const token=btoa(unescape(encodeURIComponent(operator+':'+password)));sessionStorage.setItem('fleetos-auth',token);setCredentials(token);setPassword('')}
 const act=async(fn:()=>Promise<unknown>,success:string,verify?:(result:unknown)=>Promise<void>)=>{
  if(mutationLock.current)return false
  mutationLock.current=true;setSaving(true);setNotice('');setError('')
  try{
   // Render's free instance can sleep. Wake it before sending a non-idempotent write.
   await waitForApi()
   const result=await fn()
   if(verify)await verify(result)
   // Never show success or clear a form until the updated API state can be read back.
   const synced=await refresh()
   if(!synced)throw new Error('The request was sent, but FleetOS could not verify the updated records with a follow-up API read. The form has been kept; refresh and check the vehicle list before retrying.')
   setNotice(success)
   return true
  }catch(e){setError(errorText(e));return false}
  finally{mutationLock.current=false;setSaving(false)}
 }
 const createVehicle=async(event:FormEvent)=>{
  event.preventDefault()
  const draft={...vehicleDraft,vehicleNumber:vehicleDraft.vehicleNumber.trim().toUpperCase(),vin:vehicleDraft.vin.trim().toUpperCase(),manufacturer:vehicleDraft.manufacturer.trim(),model:vehicleDraft.model.trim()}
  if(!draft.vehicleNumber){setError('Vehicle number is required.');return}
  const ok=await act(
   ()=>request('/vehicles',{method:'POST',body:JSON.stringify({...draft,vin:draft.vin||null})}),
   'Vehicle registered. The new record was confirmed in the database-backed vehicle list.',
   async result=>{
    const persisted=toArray<Vehicle>(await request('/vehicles'))
    const createdId=result&&typeof result==='object'?(result as Partial<Vehicle>).id:undefined
    const found=persisted.some(v=>createdId?v.id===createdId:v.vehicleNumber?.trim().toUpperCase()===draft.vehicleNumber)
    if(!found)throw new Error('The registration endpoint returned successfully, but the new vehicle was not present in the follow-up GET /vehicles response. The form was kept and no success was reported.')
    setVehicles(persisted)
   }
  )
  if(ok){setVehicleDraft({vehicleNumber:'',vin:'',manufacturer:'',model:'',vehicleType:'ELECTRIC',batteryPercentage:85});setShowVehicleForm(false)}
 }
 const createMission=async(event:FormEvent)=>{
  event.preventDefault()
  const payload={missionNumber:missionDraft.missionNumber,missionType:missionDraft.missionType,priority:Number(missionDraft.priority),pickupLatitude:Number(missionDraft.pickupLatitude),pickupLongitude:Number(missionDraft.pickupLongitude),destinationLatitude:Number(missionDraft.destinationLatitude),destinationLongitude:Number(missionDraft.destinationLongitude)}
  const ok=await act(()=>request('/missions',{method:'POST',body:JSON.stringify(payload)}),'Mission created and persisted.')
  if(ok){setMissionDraft({missionNumber:'',missionType:'REBALANCE',priority:3,pickupLatitude:'',pickupLongitude:'',destinationLatitude:'',destinationLongitude:''});setShowMissionForm(false)}
 }
 const createWorkOrder=async(event:FormEvent)=>{
  event.preventDefault()
  const ok=await act(()=>request('/maintenance',{method:'POST',body:JSON.stringify(workDraft)}),'Maintenance work order opened. Vehicle moved to maintenance.')
  if(ok)setWorkDraft({vehicleId:'',category:'INSPECTION',description:''})
 }
 const startCharging=async(event:FormEvent)=>{
  event.preventDefault()
  const ok=await act(()=>request('/charging/start',{method:'POST',body:JSON.stringify({vehicleId:chargeVehicle})}),'Charging session started.')
  if(ok)setChargeVehicle('')
 }
 const completeCharging=async(event:FormEvent)=>{
  event.preventDefault()
  const ok=await act(()=>request('/charging/'+chargeFinish.sessionId+'/complete',{method:'POST',body:JSON.stringify({batteryPercentage:Number(chargeFinish.batteryPercentage),energyDeliveredKwh:Number(chargeFinish.energyDeliveredKwh)})}),'Charging session completed. Vehicle battery state updated.')
  if(ok)setChargeFinish({sessionId:'',batteryPercentage:'',energyDeliveredKwh:''})
 }
 const submitTelemetry=async(event:FormEvent)=>{
  event.preventDefault()
  if(!telemetryDraft.vehicleId)return
  const payload={eventId:crypto.randomUUID(),vehicleId:telemetryDraft.vehicleId,observedAt:new Date().toISOString(),latitude:Number(telemetryDraft.latitude),longitude:Number(telemetryDraft.longitude),batteryPercentage:Number(telemetryDraft.batteryPercentage),speedKph:Number(telemetryDraft.speedKph)}
  const ok=await act(()=>request('/telemetry',{method:'POST',body:JSON.stringify(payload)}),'Synthetic telemetry accepted. Vehicle state and applicable alerts were updated in the database.')
  if(ok)setTelemetryDraft({...telemetryDraft,latitude:'',longitude:'',speedKph:'0'})
 }
 const dispatchAuto=async(mission:Mission)=>{await act(()=>request('/dispatch/missions/'+mission.id,{method:'POST'}),'Mission automatically assigned to the highest-ranked eligible vehicle.')}
 const loadCandidates=async(mission:Mission)=>{
  setCandidateMission(mission);setCandidates([]);setCandidateLoading(true);setError('')
  try{const result=await request('/dispatch/candidates?latitude='+encodeURIComponent(String(mission.pickupLatitude))+'&longitude='+encodeURIComponent(String(mission.pickupLongitude)));setCandidates(toArray<DispatchCandidate>(result))}
  catch(e){setError(errorText(e))}
  finally{setCandidateLoading(false)}
 }
 const assignCandidate=async(vehicleId:string)=>{
  if(!candidateMission)return
  const ok=await act(()=>request('/missions/'+candidateMission.id+'/assign',{method:'POST',body:JSON.stringify({vehicleId})}),'Selected vehicle assigned to mission.')
  if(ok){setCandidateMission(null);setCandidates([])}
 }
 const transitionVehicle=async(vehicle:Vehicle,status:string)=>{
  await act(()=>request('/vehicles/'+vehicle.id+'/status',{method:'PATCH',body:JSON.stringify({status})}),'Vehicle '+vehicle.vehicleNumber+' status updated.')
 }
 const closeWorkOrder=async(order:WorkOrder)=>{await act(()=>request('/maintenance/'+order.id+'/close',{method:'POST'}),'Work order closed. Vehicle released to available status.')}
 const acknowledgeAlert=async(alert:VehicleAlert)=>{await act(()=>request('/alerts/'+alert.id+'/acknowledge',{method:'POST'}),'Alert acknowledged.')}

 const available=vehicles.filter(v=>v.status==='AVAILABLE').length
 const activeMissions=missions.filter(m=>m.status==='ASSIGNED'||m.status==='IN_PROGRESS').length
 const averageBattery=vehicles.length?Math.round(vehicles.reduce((sum,v)=>sum+Number(v.batteryPercentage||0),0)/vehicles.length):0
 const lowBattery=vehicles.filter(v=>v.status!=='RETIRED'&&v.batteryPercentage<20).length
 const freshTelemetry=vehicles.filter(v=>fresh(v.lastTelemetryAt)).length
 const openAlerts=alerts.filter(a=>a.status==='OPEN').length
 const openWork=maintenance.filter(w=>w.status==='OPEN').length
 const filteredVehicles=vehicles.filter(v=>(vehicleStatus==='ALL'||v.status===vehicleStatus)&&[v.vehicleNumber,v.vin||'',v.manufacturer||'',v.model||''].join(' ').toLowerCase().includes(vehicleQuery.toLowerCase()))
 const filteredMissions=missions.filter(m=>(missionStatus==='ALL'||m.status===missionStatus)&&[m.missionNumber,m.missionType,m.status].join(' ').toLowerCase().includes(missionQuery.toLowerCase()))
 const activeCharging=charging.filter(s=>s.status==='ACTIVE')
 const connectionLabel=connection==='connected'?'SYSTEM CONNECTED':connection==='degraded'?'PARTIAL DATA':connection==='waking'?'WAKING RENDER':connection==='checking'?'CHECKING API':'API OFFLINE'
 const syncLabel=lastSynced?'Synced '+fmtDate(lastSynced):'No successful sync yet'

 const navigate=(next:Tab)=>{setTab(next);setMenuOpen(false)}
 const reconnect=()=>{void refresh()}
 if(!credentials)return <main className="login-shell"><section className="login-art"><div className="login-brand"><span className="logo-mark"><Truck size={19}/></span><span>FLEET<span>OS</span><small>OPERATIONS INTELLIGENCE</small></span></div><div className="login-copy"><span className="eyebrow">MOVE WITH PRECISION / OPERATE WITH CLARITY</span><h1>BUILT FOR<br/><em>THE NEXT MOVE.</em></h1><p>One connected command surface for fleet health, mission execution and energy operations.</p><div className="login-stats"><span><b>01</b> PLATFORM</span><span><b>24/7</b> OPERATIONS VIEW</span><span><b>API</b> FIRST</span></div></div><div className="login-vehicle" style={{backgroundImage:'url('+HERO+')'}}/><div className="login-credit">MOBILITY DESIGN REFERENCE · INDEPENDENT PROJECT</div></section><section className="login-side"><div className="login-top"><span className="eyebrow">FLEETOS / SECURE ACCESS</span><span className="secure-indicator"><ShieldCheck size={14}/> ENCRYPTED SESSION</span></div><form className="login-card" onSubmit={login}><div className="login-icon"><ShieldCheck size={21}/></div><span className="eyebrow">OPERATOR PORTAL</span><h2>Welcome back.</h2><p>Sign in with your FleetOS operator account.</p>{loginError&&<div className="alert-box error-box"><CircleAlert size={16}/>{loginError}</div>}<Field label="OPERATOR ID"><input autoComplete="username" value={operator} onChange={e=>setOperator(e.target.value)} required/></Field><Field label="PASSWORD"><input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></Field><button className="button-primary full" type="submit">ENTER COMMAND CENTER <ArrowRight size={16}/></button><div className="login-note"><ShieldCheck size={14}/> Use the exact FLEETOS_ADMIN_USER and FLEETOS_ADMIN_PASSWORD values configured in Render.</div></form><footer className="login-footer"><span>FLEETOS DEMO PLATFORM</span><span>BUILD 0.2</span></footer></section></main>

 return <main className="app-shell">
  <aside className={'sidebar '+(menuOpen?'open':'')}>
   <div className="side-brand"><span className="logo-mark"><Truck size={18}/></span><span>FLEET<span>OS</span><small>OPERATIONS INTELLIGENCE</small></span><button className="mobile-close" onClick={()=>setMenuOpen(false)}><X size={18}/></button></div>
   <div className="workspace-label">WORKSPACE <span>DEMO / 01</span></div>
   {(['COMMAND','INTELLIGENCE'] as const).map(group=><div className="nav-group" key={group}><span className="nav-group-title">{group}</span>{tabs.filter(t=>t.group===group).map(item=>{const Icon=item.icon;const count=item.id==='vehicles'?vehicles.length:item.id==='missions'?missions.filter(m=>m.status==='PENDING').length:item.id==='alerts'?openAlerts:undefined;return <button key={item.id} className={'nav-item '+(tab===item.id?'selected':'')} onClick={()=>navigate(item.id)}><Icon size={17}/><span>{item.label}</span>{typeof count==='number'&&<small>{count}</small>}</button>})}</div>)}
   <div className="sidebar-bottom"><div className={'connection-card '+connection}><div className="connection-top"><span className="connection-dot"/>{connectionLabel}</div><p>{connection==='connected'?'Database-backed APIs are responding.':connection==='degraded'?'Core APIs work; one or more modules need attention.':connection==='waking'?'Render is starting the sleeping API. This can take a little time on the free plan.':connection==='checking'?'Checking backend health and database connectivity.':'The dashboard cannot currently confirm backend health.'}</p><small><Clock3 size={12}/>{syncLabel}</small><button className="connection-button" onClick={reconnect} disabled={loading}>{loading?'CONNECTING…':'RECONNECT API'} <RefreshCw size={12}/></button></div><button className="nav-item signout" onClick={logout}><LogOut size={17}/><span>Sign out</span></button><div className="sidebar-meta"><span>FLEETOS / DEMO</span><span>V0.2.0</span></div></div>
  </aside>
  <button className={'mobile-scrim '+(menuOpen?'visible':'')} onClick={()=>setMenuOpen(false)} aria-label="Close navigation"/>
  <section className="main-column">
   <header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={()=>setMenuOpen(true)} aria-label="Open navigation"><Menu size={20}/></button><div><span className="crumb">FLEETOS <b>/</b> OPERATIONS</span><strong>{pageTitle}</strong></div></div><div className="topbar-right"><div className={'system-chip '+connection}><span className="connection-dot"/>{connectionLabel}</div><button className="icon-button" onClick={reconnect} title="Refresh data" disabled={loading}><RefreshCw size={16} className={loading?'spin':''}/></button><div className="operator-chip"><span>OP</span><div><b>{operator||'Operator'}</b><small>ADMINISTRATOR</small></div></div></div></header>
   <div className="page-content">
    {(error||notice)&&<div className={'toast '+(error?'toast-error':'toast-success')} role="status">{error?<CircleAlert size={16}/>:<CheckCircle2 size={16}/>}<span>{error||notice}</span><button onClick={()=>{setError('');setNotice('')}} aria-label="Dismiss message"><X size={15}/></button></div>}
    <section className="page-intro"><div><span className="eyebrow">FLEETOS / LIVE OPERATIONS</span><h1>{tab==='overview'?'SEE THE WHOLE BOARD.':tab==='vehicles'?'THE FLEET, AT A GLANCE.':tab==='missions'?'TURN ROUTES INTO ACTION.':tab==='telemetry'?'SIGNAL, NOT GUESSWORK.':tab==='charging'?'KEEP ENERGY MOVING.':tab==='maintenance'?'PROTECT UPTIME.':'EVERY ALERT HAS AN OWNER.'}</h1><p>{tab==='overview'?'A single view of vehicles, missions, energy and operational health.':tab==='vehicles'?'Review asset status, battery health and the latest database-backed position.':tab==='missions'?'Dispatch eligible vehicles and track the complete mission lifecycle.':tab==='telemetry'?'Ingest clearly labelled synthetic readings and update the persisted vehicle state.':tab==='charging'?'Manage charging sessions and keep vehicle battery state in sync.':tab==='maintenance'?'Open and close work orders with matching vehicle status transitions.':'Review automatically generated vehicle alerts and acknowledge them.'}</p></div><div className="intro-actions"><span className="sync-stamp"><Clock3 size={13}/>{syncLabel}</span><button className="button-secondary" onClick={reconnect} disabled={loading}><RefreshCw size={14} className={loading?'spin':''}/> Sync data</button></div></section>

    {tab==='overview'&&<><section className="feature-banner"><div className="feature-copy"><span className="eyebrow">OPERATIONS / CONTROL ROOM</span><h2>OWN THE<br/><em>NEXT MOVE.</em></h2><p>Live operational records are loaded from the FleetOS API. Empty states mean the database has no records yet—not placeholder data.</p><div className="feature-actions"><button className="button-primary" onClick={()=>{navigate('vehicles');setShowVehicleForm(true)}}><Plus size={15}/> Register vehicle</button><button className="button-ghost" onClick={()=>navigate('missions')}>View mission queue <ArrowRight size={14}/></button></div></div><div className="feature-image" style={{backgroundImage:'url('+HERO+')'}}><span>INDEPENDENT MOBILITY REFERENCE</span></div><div className="feature-index">F / 01</div></section>
     <div className="metric-grid"><Metric label="REGISTERED VEHICLES" value={vehicles.length.toString().padStart(2,'0')} detail="Persisted assets" icon={CarFront} onClick={()=>navigate('vehicles')}/><Metric label="AVAILABLE TO DISPATCH" value={available.toString().padStart(2,'0')} detail="Valid status" icon={CheckCircle2} accent="cyan" onClick={()=>navigate('vehicles')}/><Metric label="ACTIVE MISSIONS" value={activeMissions.toString().padStart(2,'0')} detail="Assigned / in progress" icon={Route} accent="violet" onClick={()=>navigate('missions')}/><Metric label="FLEET BATTERY AVG." value={averageBattery+'%'} detail={lowBattery+' below 20%'} icon={BatteryCharging} accent="lime" onClick={()=>navigate('vehicles')}/></div>
     <div className="overview-grid"><section className="surface"><SectionHeading eyebrow="FLEET HEALTH" title="Operational pulse" description="Latest state read from the backend." action={<button className="text-button" onClick={()=>navigate('vehicles')}>All vehicles <ArrowRight size={13}/></button>}/><div className="pulse-list"><div><span className="pulse-symbol cyan"><Radio size={16}/></span><div><b>Fresh telemetry</b><small>Updated within the last five minutes</small></div><strong>{freshTelemetry}/{vehicles.length}</strong></div><div><span className="pulse-symbol lime"><Battery size={16}/></span><div><b>Low battery</b><small>Vehicles below 20% battery</small></div><strong>{lowBattery}</strong></div><div><span className="pulse-symbol violet"><Wrench size={16}/></span><div><b>Open work orders</b><small>Maintenance holds not yet closed</small></div><strong>{openWork}</strong></div><div><span className="pulse-symbol red"><Bell size={16}/></span><div><b>Open alerts</b><small>Requires operator acknowledgement</small></div><strong>{openAlerts}</strong></div></div></section><section className="surface"><SectionHeading eyebrow="MISSION CONTROL" title="Queue overview" description="Work waiting for assignment or completion." action={<button className="text-button" onClick={()=>navigate('missions')}>Open queue <ArrowRight size={13}/></button>}/><div className="queue-summary"><div><span>PENDING</span><b>{missions.filter(m=>m.status==='PENDING').length}</b></div><div><span>ASSIGNED</span><b>{missions.filter(m=>m.status==='ASSIGNED').length}</b></div><div><span>IN PROGRESS</span><b>{missions.filter(m=>m.status==='IN_PROGRESS').length}</b></div></div><div className="mini-list">{missions.slice(0,4).map(m=><div key={m.id}><span className="mini-code">{m.missionNumber}</span><StatusPill value={m.status}/><small>Priority {m.priority}/5</small></div>)}{!missions.length&&<div className="mini-empty">No mission records in PostgreSQL yet.</div>}</div></section></div>
     <section className="surface"><SectionHeading eyebrow="ASSET STATUS" title="Vehicle snapshot" description="Latest database state and telemetry freshness." action={<button className="text-button" onClick={()=>navigate('telemetry')}>Update telemetry <ArrowRight size={13}/></button>}/><div className="table-scroll"><table className="data-table"><thead><tr><th>VEHICLE</th><th>STATUS</th><th>BATTERY</th><th>LOCATION</th><th>LAST SIGNAL</th></tr></thead><tbody>{vehicles.slice(0,6).map(v=><tr key={v.id}><td><b>{v.vehicleNumber}</b><small>{[v.manufacturer,v.model].filter(Boolean).join(' ')||v.vehicleType}</small></td><td><StatusPill value={v.status}/></td><td><BatteryBar value={v.batteryPercentage}/></td><td>{v.latitude==null?'No location':n(v.latitude,3)+', '+n(v.longitude,3)}</td><td><Freshness value={v.lastTelemetryAt}/></td></tr>)}{!vehicles.length&&<tr><td colSpan={5}><Empty title="No vehicles registered" detail="Register your first asset. FleetOS will store it in the connected PostgreSQL database."/></td></tr>}</tbody></table></div></section>
    </>}

    {tab==='vehicles'&&<><SectionHeading eyebrow="ASSET REGISTER" title="Vehicle registry" description="Every change is submitted to the backend and reloaded from PostgreSQL." action={<button className="button-primary" onClick={()=>setShowVehicleForm(v=>!v)}><Plus size={15}/>{showVehicleForm?'Close form':'Add vehicle'}</button>}/>{showVehicleForm&&<section className="surface form-surface"><SectionHeading eyebrow="NEW ASSET" title="Register a vehicle" description="The server validates unique vehicle numbers and persists the new record."/><form className="form-grid" onSubmit={createVehicle}><Field label="VEHICLE NUMBER"><input required maxLength={40} value={vehicleDraft.vehicleNumber} onChange={e=>setVehicleDraft({...vehicleDraft,vehicleNumber:e.target.value.toUpperCase()})} placeholder="FLEET-001"/></Field><Field label="VIN (OPTIONAL)"><input maxLength={40} value={vehicleDraft.vin} onChange={e=>setVehicleDraft({...vehicleDraft,vin:e.target.value.toUpperCase()})} placeholder="Vehicle identification number"/></Field><Field label="MANUFACTURER"><input value={vehicleDraft.manufacturer} onChange={e=>setVehicleDraft({...vehicleDraft,manufacturer:e.target.value})} maxLength={100} placeholder="e.g. Demo Motors"/></Field><Field label="MODEL"><input value={vehicleDraft.model} onChange={e=>setVehicleDraft({...vehicleDraft,model:e.target.value})} maxLength={100} placeholder="e.g. EV-01"/></Field><Field label="VEHICLE TYPE"><select value={vehicleDraft.vehicleType} onChange={e=>setVehicleDraft({...vehicleDraft,vehicleType:e.target.value})}><option value="ELECTRIC">Electric</option><option value="AUTONOMOUS">Autonomous</option><option value="SUPPORT">Support</option></select></Field><Field label="BATTERY LEVEL"><input required type="number" min="0" max="100" step="0.1" value={vehicleDraft.batteryPercentage} onChange={e=>setVehicleDraft({...vehicleDraft,batteryPercentage:Number(e.target.value)})}/></Field><div className="form-actions"><button className="button-primary" type="submit" disabled={saving}><Check size={15}/> {saving ? "Saving & verifying…" : "Save vehicle"}</button></div></form></section>}<section className="surface"><div className="filter-row"><div className="search-box"><Search size={15}/><input value={vehicleQuery} onChange={e=>setVehicleQuery(e.target.value)} placeholder="Search vehicle, VIN or model"/></div><select value={vehicleStatus} onChange={e=>setVehicleStatus(e.target.value)}><option value="ALL">All statuses</option>{Object.keys(transitionMap).map(s=><option key={s}>{s}</option>)}</select><span className="result-count">{filteredVehicles.length} / {vehicles.length} ASSETS</span></div><div className="table-scroll"><table className="data-table"><thead><tr><th>VEHICLE / VIN</th><th>TYPE</th><th>STATUS</th><th>BATTERY</th><th>LOCATION</th><th>TELEMETRY</th><th>UPDATE STATUS</th></tr></thead><tbody>{filteredVehicles.map(v=><tr key={v.id}><td><b>{v.vehicleNumber}</b><small>{v.vin||[v.manufacturer,v.model].filter(Boolean).join(' ')||'VIN not provided'}</small></td><td>{v.vehicleType}</td><td><StatusPill value={v.status}/></td><td><BatteryBar value={v.batteryPercentage}/></td><td>{v.latitude==null?'Not reported':n(v.latitude,4)+', '+n(v.longitude,4)}</td><td><Freshness value={v.lastTelemetryAt}/></td><td><select className="compact-select" value="" disabled={!transitionMap[v.status]?.length} onChange={e=>void transitionVehicle(v,e.target.value)}><option value="">{transitionMap[v.status]?.length?'Change…':'Locked'}</option>{(transitionMap[v.status]||[]).map(s=><option key={s}>{s}</option>)}</select></td></tr>)}{!filteredVehicles.length&&<tr><td colSpan={7}><Empty title="No matching vehicles" detail={vehicles.length?'Adjust your search or status filter.':'Register a vehicle to populate this view.'}/></td></tr>}</tbody></table></div></section></>}

    {tab==='missions'&&<><SectionHeading eyebrow="DISPATCH DESK" title="Mission queue" description="Create, evaluate, assign and execute missions against live vehicle eligibility." action={<button className="button-primary" onClick={()=>setShowMissionForm(v=>!v)}><Plus size={15}/>{showMissionForm?'Close form':'Create mission'}</button>}/>{showMissionForm&&<section className="surface form-surface"><SectionHeading eyebrow="NEW MISSION" title="Mission parameters" description="Coordinates must be valid decimal degrees. The backend stores the mission in PostgreSQL."/><form className="form-grid" onSubmit={createMission}><Field label="MISSION NUMBER"><input required value={missionDraft.missionNumber} onChange={e=>setMissionDraft({...missionDraft,missionNumber:e.target.value.toUpperCase()})} placeholder="MISSION-001"/></Field><Field label="MISSION TYPE"><select value={missionDraft.missionType} onChange={e=>setMissionDraft({...missionDraft,missionType:e.target.value})}><option>REBALANCE</option><option>RIDE_SERVICE</option><option>DELIVERY</option><option>DEPOT_TRANSFER</option></select></Field><Field label="PRIORITY (1–5)"><input required type="number" min="1" max="5" value={missionDraft.priority} onChange={e=>setMissionDraft({...missionDraft,priority:Number(e.target.value)})}/></Field><Field label="PICKUP LATITUDE"><input required type="number" min="-90" max="90" step="any" value={missionDraft.pickupLatitude} onChange={e=>setMissionDraft({...missionDraft,pickupLatitude:e.target.value})}/></Field><Field label="PICKUP LONGITUDE"><input required type="number" min="-180" max="180" step="any" value={missionDraft.pickupLongitude} onChange={e=>setMissionDraft({...missionDraft,pickupLongitude:e.target.value})}/></Field><Field label="DESTINATION LATITUDE"><input required type="number" min="-90" max="90" step="any" value={missionDraft.destinationLatitude} onChange={e=>setMissionDraft({...missionDraft,destinationLatitude:e.target.value})}/></Field><Field label="DESTINATION LONGITUDE"><input required type="number" min="-180" max="180" step="any" value={missionDraft.destinationLongitude} onChange={e=>setMissionDraft({...missionDraft,destinationLongitude:e.target.value})}/></Field><div className="form-actions"><button className="button-primary"><Plus size={15}/> Save mission</button></div></form></section>}<section className="surface"><div className="filter-row"><div className="search-box"><Search size={15}/><input value={missionQuery} onChange={e=>setMissionQuery(e.target.value)} placeholder="Search mission number or type"/></div><select value={missionStatus} onChange={e=>setMissionStatus(e.target.value)}><option value="ALL">All statuses</option>{['PENDING','ASSIGNED','IN_PROGRESS','COMPLETED','CANCELLED'].map(s=><option key={s}>{s}</option>)}</select><span className="result-count">{filteredMissions.length} / {missions.length} MISSIONS</span></div><div className="table-scroll"><table className="data-table"><thead><tr><th>MISSION</th><th>TYPE</th><th>PRIORITY</th><th>STATUS</th><th>ASSIGNED VEHICLE</th><th>WORKFLOW</th></tr></thead><tbody>{filteredMissions.map(m=><tr key={m.id}><td><b>{m.missionNumber}</b><small>{shortId(m.id)}</small></td><td>{m.missionType}</td><td><Priority value={m.priority}/></td><td><StatusPill value={m.status}/></td><td>{m.assignedVehicleId?shortId(m.assignedVehicleId):'Unassigned'}</td><td><div className="row-actions">{m.status==='PENDING'&&<><button className="mini-button" onClick={()=>void loadCandidates(m)}>Find vehicles</button><button className="mini-button primary-mini" onClick={()=>void dispatchAuto(m)}>Auto dispatch</button></>}{m.status==='ASSIGNED'&&<button className="mini-button primary-mini" onClick={()=>void act(()=>request('/missions/'+m.id+'/start',{method:'POST'}),'Mission started.')}>Start mission</button>}{m.status==='IN_PROGRESS'&&<button className="mini-button primary-mini" onClick={()=>void act(()=>request('/missions/'+m.id+'/complete',{method:'POST'}),'Mission completed.')}>Complete</button>}</div></td></tr>)}{!filteredMissions.length&&<tr><td colSpan={6}><Empty title="Mission queue is clear" detail={missions.length?'No missions match the selected filter.':'Create a mission to start planning dispatch.'}/></td></tr>}</tbody></table></div></section>{candidateMission&&<section className="surface candidates-panel"><SectionHeading eyebrow="DISPATCH CANDIDATES" title={'Eligible vehicles for '+candidateMission.missionNumber} description="The API ranks vehicles by fresh telemetry, dispatch reserve and pickup distance." action={<button className="icon-button" onClick={()=>{setCandidateMission(null);setCandidates([])}}><X size={16}/></button>}/>{candidateLoading?<LoadingLine label="Checking available vehicles…"/>:candidates.length?<div className="candidate-grid">{candidates.map(v=><div className="candidate-card" key={v.vehicleId}><div><b>{v.vehicleNumber}</b><span>{n(v.distanceKm,2)} km from pickup</span></div><div className="candidate-stats"><span>BATTERY <strong>{n(v.batteryPercentage)}%</strong></span><span>RANK SCORE <strong>{n(v.score,2)}</strong></span></div><button className="button-primary" onClick={()=>void assignCandidate(v.vehicleId)}>Assign vehicle <ArrowRight size={14}/></button></div>)}</div>:<Empty title="No eligible vehicles found" detail="Dispatch requires AVAILABLE status, at least 25% battery and telemetry received in the last five minutes. Use the Telemetry screen to submit an explicitly synthetic demo reading." action={<button className="button-secondary" onClick={()=>navigate('telemetry')}>Open telemetry <ArrowRight size={14}/></button>}/>}</section>}</>}

    {tab==='telemetry'&&<><SectionHeading eyebrow="CONNECTED VEHICLE DATA" title="Telemetry ingestion" description="The cloud demo does not run the local simulator. Submit a clearly marked synthetic event to update the database and make a vehicle eligible for dispatch."/><section className="telemetry-callout"><span><Radio size={18}/></span><div><b>SYNTHETIC DEMO INPUT</b><p>These readings are sample values you enter manually. They are not live signals from a physical vehicle or a Zoox/Tesla system.</p></div></section><div className="telemetry-layout"><section className="surface form-surface"><SectionHeading eyebrow="POST /API/V1/TELEMETRY" title="Submit a telemetry event" description="The API validates event ID, vehicle, timestamp, GPS, battery and speed. It then updates latest vehicle state."/><form className="form-grid telemetry-form" onSubmit={submitTelemetry}><Field label="VEHICLE"><select required value={telemetryDraft.vehicleId} onChange={e=>setTelemetryDraft({...telemetryDraft,vehicleId:e.target.value})}><option value="">Select a vehicle</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.vehicleNumber} · {v.status}</option>)}</select></Field><Field label="LATITUDE"><input required type="number" min="-90" max="90" step="any" value={telemetryDraft.latitude} onChange={e=>setTelemetryDraft({...telemetryDraft,latitude:e.target.value})} placeholder="37.7749"/></Field><Field label="LONGITUDE"><input required type="number" min="-180" max="180" step="any" value={telemetryDraft.longitude} onChange={e=>setTelemetryDraft({...telemetryDraft,longitude:e.target.value})} placeholder="-122.4194"/></Field><Field label="BATTERY (%)"><input required type="number" min="0" max="100" step="0.1" value={telemetryDraft.batteryPercentage} onChange={e=>setTelemetryDraft({...telemetryDraft,batteryPercentage:e.target.value})}/></Field><Field label="SPEED (KM/H)"><input required type="number" min="0" step="0.1" value={telemetryDraft.speedKph} onChange={e=>setTelemetryDraft({...telemetryDraft,speedKph:e.target.value})}/></Field><div className="telemetry-payload-note"><CheckCircle2 size={14}/> Event ID and timestamp are generated on submit. Duplicate event IDs are ignored by the backend.</div><div className="form-actions"><button className="button-primary" disabled={!vehicles.length}><Send size={15}/> Send synthetic telemetry</button></div></form></section><section className="surface"><SectionHeading eyebrow="LATEST VEHICLE SIGNAL" title="Telemetry freshness" description="Derived from lastTelemetryAt on the vehicle records."/><div className="telemetry-list">{vehicles.map(v=><div key={v.id}><span className="vehicle-avatar"><CarFront size={16}/></span><div><b>{v.vehicleNumber}</b><small>{v.latitude==null?'GPS not reported':n(v.latitude,4)+', '+n(v.longitude,4)}</small></div><Freshness value={v.lastTelemetryAt}/></div>)}{!vehicles.length&&<Empty title="No vehicle records" detail="Register a vehicle before sending telemetry."/>}</div></section></div></>}

    {tab==='charging'&&<><SectionHeading eyebrow="ENERGY OPERATIONS" title="Charging sessions" description="Charging actions update the session record and the corresponding vehicle status/battery in one backend transaction."/><div className="metric-grid compact-metrics"><Metric label="ACTIVE SESSIONS" value={activeCharging.length} detail="Currently charging" icon={PlugZap}/><Metric label="COMPLETED SESSIONS" value={charging.filter(s=>s.status==='COMPLETED').length} detail="Stored sessions" icon={CheckCircle2} accent="cyan"/></div><section className="surface"><SectionHeading eyebrow="SESSION LEDGER" title="Charging history"/><div className="table-scroll"><table className="data-table"><thead><tr><th>SESSION</th><th>VEHICLE</th><th>STATUS</th><th>START BATTERY</th><th>END BATTERY</th><th>ENERGY</th><th>ACTION</th></tr></thead><tbody>{charging.map(s=><tr key={s.id}><td><b>{shortId(s.id)}</b><small>{fmtDate(s.startedAt)}</small></td><td>{vehicles.find(v=>v.id===s.vehicleId)?.vehicleNumber||shortId(s.vehicleId)}</td><td><StatusPill value={s.status}/></td><td>{n(s.startBatteryPercentage)}%</td><td>{s.endBatteryPercentage==null?'—':n(s.endBatteryPercentage)+'%'}</td><td>{s.energyDeliveredKwh==null?'—':n(s.energyDeliveredKwh,2)+' kWh'}</td><td>{s.status==='ACTIVE'&&<button className="mini-button primary-mini" onClick={()=>setChargeFinish({sessionId:s.id,batteryPercentage:String(s.startBatteryPercentage),energyDeliveredKwh:''})}>Complete session</button>}</td></tr>)}{!charging.length&&<tr><td colSpan={7}><Empty title="No charging sessions" detail="Start a session for an eligible vehicle below."/></td></tr>}</tbody></table></div></section>{chargeFinish.sessionId&&<section className="surface form-surface"><SectionHeading eyebrow="SESSION COMPLETION" title="Record actual charge result" description="The final battery must be at least the session start battery and no more than 100%."/><form className="form-grid" onSubmit={completeCharging}><Field label="FINAL BATTERY (%)"><input required type="number" min={charging.find(s=>s.id===chargeFinish.sessionId)?.startBatteryPercentage??0} max="100" step="0.1" value={chargeFinish.batteryPercentage} onChange={e=>setChargeFinish({...chargeFinish,batteryPercentage:e.target.value})}/></Field><Field label="ENERGY DELIVERED (KWH)"><input required type="number" min="0" step="0.01" value={chargeFinish.energyDeliveredKwh} onChange={e=>setChargeFinish({...chargeFinish,energyDeliveredKwh:e.target.value})}/></Field><div className="form-actions"><button className="button-primary">Save completion</button><button type="button" className="button-secondary" onClick={()=>setChargeFinish({sessionId:'',batteryPercentage:'',energyDeliveredKwh:''})}>Cancel</button></div></form></section>}<section className="surface form-surface"><SectionHeading eyebrow="START A SESSION" title="New charging session" description="Only vehicles that can legally transition to CHARGING are offered."/><form className="form-grid" onSubmit={startCharging}><Field label="AVAILABLE VEHICLE"><select required value={chargeVehicle} onChange={e=>setChargeVehicle(e.target.value)}><option value="">Select vehicle</option>{vehicles.filter(v=>(transitionMap[v.status]||[]).includes('CHARGING')).map(v=><option key={v.id} value={v.id}>{v.vehicleNumber} · {v.batteryPercentage}% · {v.status}</option>)}</select></Field><div className="form-actions"><button className="button-primary" disabled={!vehicles.some(v=>(transitionMap[v.status]||[]).includes('CHARGING'))}><PlugZap size={15}/> Start charging</button></div></form></section></>}

    {tab==='maintenance'&&<><SectionHeading eyebrow="ASSET UPTIME" title="Maintenance center" description="Opening an order puts its vehicle into MAINTENANCE. Closing it releases the vehicle to AVAILABLE."/><section className="surface"><SectionHeading eyebrow="WORK ORDER LEDGER" title="Service records" action={<span className="result-count">{openWork} OPEN</span>}/><div className="table-scroll"><table className="data-table"><thead><tr><th>WORK ORDER</th><th>VEHICLE</th><th>CATEGORY</th><th>DESCRIPTION</th><th>STATUS</th><th>OPENED</th><th>ACTION</th></tr></thead><tbody>{maintenance.map(w=><tr key={w.id}><td><b>{shortId(w.id)}</b></td><td>{vehicles.find(v=>v.id===w.vehicleId)?.vehicleNumber||shortId(w.vehicleId)}</td><td>{w.category}</td><td>{w.description||'—'}</td><td><StatusPill value={w.status}/></td><td>{fmtDate(w.openedAt)}</td><td>{w.status==='OPEN'&&<button className="mini-button primary-mini" onClick={()=>void closeWorkOrder(w)}>Close work order</button>}</td></tr>)}{!maintenance.length&&<tr><td colSpan={7}><Empty title="No work orders" detail="Create a service record when a vehicle requires maintenance."/></td></tr>}</tbody></table></div></section><section className="surface form-surface"><SectionHeading eyebrow="CREATE WORK ORDER" title="Schedule maintenance" description="The selected vehicle must support a transition into MAINTENANCE."/><form className="form-grid" onSubmit={createWorkOrder}><Field label="VEHICLE"><select required value={workDraft.vehicleId} onChange={e=>setWorkDraft({...workDraft,vehicleId:e.target.value})}><option value="">Select vehicle</option>{vehicles.filter(v=>(transitionMap[v.status]||[]).includes('MAINTENANCE')).map(v=><option key={v.id} value={v.id}>{v.vehicleNumber} · {v.status}</option>)}</select></Field><Field label="CATEGORY"><select value={workDraft.category} onChange={e=>setWorkDraft({...workDraft,category:e.target.value})}><option>INSPECTION</option><option>REPAIR</option><option>PREVENTIVE</option><option>BATTERY</option><option>SOFTWARE</option></select></Field><Field label="DESCRIPTION"><input value={workDraft.description} onChange={e=>setWorkDraft({...workDraft,description:e.target.value})} placeholder="Describe the work"/></Field><div className="form-actions"><button className="button-primary" disabled={!vehicles.some(v=>(transitionMap[v.status]||[]).includes('MAINTENANCE'))}><Wrench size={15}/> Open work order</button></div></form></section></>}

    {tab==='alerts'&&<><SectionHeading eyebrow="SAFETY & OPERATIONS" title="Vehicle alerts" description="Low-battery rules are generated by the telemetry ingestion service. Open alerts require operator acknowledgement."/><div className="metric-grid compact-metrics"><Metric label="OPEN ALERTS" value={openAlerts} detail="Need acknowledgement" icon={AlertTriangle} accent="red"/><Metric label="ACKNOWLEDGED" value={alerts.filter(a=>a.status==='ACKNOWLEDGED').length} detail="Resolved by operator" icon={CheckCircle2} accent="cyan" onClick={()=>{}}/></div><section className="surface"><SectionHeading eyebrow="ALERT REGISTER" title="Alert history"/><div className="table-scroll"><table className="data-table"><thead><tr><th>ALERT</th><th>VEHICLE</th><th>SEVERITY</th><th>MESSAGE</th><th>CREATED</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{alerts.map(a=><tr key={a.id}><td><b>{a.alertType}</b><small>{shortId(a.id)}</small></td><td>{vehicles.find(v=>v.id===a.vehicleId)?.vehicleNumber||shortId(a.vehicleId)}</td><td><StatusPill value={a.severity}/></td><td>{a.message}</td><td>{fmtDate(a.createdAt)}</td><td><StatusPill value={a.status}/></td><td>{a.status==='OPEN'&&<button className="mini-button primary-mini" onClick={()=>void acknowledgeAlert(a)}><Check size={13}/> Acknowledge</button>}</td></tr>)}{!alerts.length&&<tr><td colSpan={7}><Empty title="No alerts on record" detail="Low-battery alerts are automatically generated when telemetry reports a battery level below 20%."/></td></tr>}</tbody></table></div></section></>}
    <footer className="app-footer"><span><span className="footer-dot"/> FLEETOS / CONNECTED OPERATIONS</span><span>{vehicles.length} VEHICLES · {missions.length} MISSIONS · POSTGRESQL SOURCE</span><span>DEMO DATA ONLY · NOT CONNECTED TO REAL VEHICLES</span></footer>
   </div>
  </section>
 </main>
}

function BatteryBar({value}:{value:number}){return <div className="battery-cell"><span className="battery-track"><i style={{width:Math.max(0,Math.min(100,value||0))+'%'}}/></span><b>{n(value)}%</b></div>}
function Freshness({value}:{value?:string|null}){const isFresh=fresh(value);return <span className={'freshness '+(isFresh?'fresh':'stale')}><i/>{ageLabel(value)}</span>}
function Priority({value}:{value:number}){return <span className={'priority p'+value}>{value}<small>/5</small></span>}
function LoadingLine({label}:{label:string}){return <div className="loading-line"><RefreshCw size={15} className="spin"/>{label}</div>}
