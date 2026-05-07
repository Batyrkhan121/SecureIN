import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import ReactFlow, {
  Background, Handle, Position, MarkerType, useNodesState, useEdgesState,
} from 'reactflow';
import type { NodeProps, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Server, Database, Globe, Zap, LayoutDashboard, Network, Settings,
  FileText, User, Activity, ChevronRight, AlertTriangle, Lock, Eye, EyeOff,
  LogOut, X, Copy, Check, Zap as ZapIcon,
} from 'lucide-react';

/* ═══════════════════════════════════════
   TYPES
   ═══════════════════════════════════════ */
type DemoState = 'SAFE' | 'ATTACK' | 'RESOLVED';
type LogType = 'INFO' | 'CRITICAL' | 'SUCCESS';
type LogEntry = { id: string; type: LogType; message: string; timestamp: string; edgeId?: string };

const ts = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}.${String(d.getMilliseconds()).padStart(3, '0')}`;
};

/* ═══════════════════════════════════════
   CSS
   ═══════════════════════════════════════ */
const Styles = () => (
  <style>{`
    @keyframes laserPulse {
      from { filter: drop-shadow(0 0 6px rgba(225,29,72,.5)); }
      to   { filter: drop-shadow(0 0 22px rgba(225,29,72,1)) drop-shadow(0 0 45px rgba(225,29,72,.4)); }
    }
    @keyframes laserIntense {
      from { filter: drop-shadow(0 0 10px rgba(225,29,72,.7)); }
      to   { filter: drop-shadow(0 0 30px rgba(225,29,72,1)) drop-shadow(0 0 60px rgba(225,29,72,.6)); }
    }
    .edge-atk .react-flow__edge-path {
      stroke: #e11d48 !important; stroke-width: 4 !important;
      animation: laserPulse 1.2s ease-in-out infinite alternate;
    }
    .edge-atk-intense .react-flow__edge-path {
      stroke: #fb7185 !important; stroke-width: 8 !important;
      animation: laserIntense .8s ease-in-out infinite alternate;
    }
    @keyframes ledBlink { 0%,100%{opacity:1;box-shadow:0 0 8px currentColor}50%{opacity:.1} }
    .blink-led { animation: ledBlink .6s ease-in-out infinite; }
    @keyframes hPulse { 0%,100%{box-shadow:0 0 6px rgba(16,185,129,.4)}50%{box-shadow:0 0 14px rgba(16,185,129,.7)} }
    .h-pulse { animation: hPulse 2s ease-in-out infinite; }
    
    @keyframes textPulseRed {
      0%, 100% { text-shadow: 0 0 8px rgba(225,29,72,0.8); color: #e11d48; }
      50% { text-shadow: 0 0 16px rgba(225,29,72,1); color: #fb7185; }
    }
    .text-pulse-red { animation: textPulseRed 1.5s ease-in-out infinite; }

    @keyframes textGlowEmerald {
      0%, 100% { text-shadow: 0 0 8px rgba(16,185,129,0.7); color: #10b981; }
      50% { text-shadow: 0 0 16px rgba(16,185,129,1); color: #34d399; }
    }
    .text-glow-emerald { animation: textGlowEmerald 1.5s ease-in-out infinite; }

    .glitch{position:relative;animation:gS 2.5s ease-in-out infinite}
    .glitch::before,.glitch::after{content:attr(data-text);position:absolute;top:0;left:0;width:100%;height:100%}
    .glitch::before{color:#0ff;z-index:-1;animation:gL 3s ease-in-out infinite}
    .glitch::after{color:#f04;z-index:-1;animation:gR 2s ease-in-out infinite}
    @keyframes gS{0%,90%,100%{transform:translate(0)}92%{transform:translate(-2px,1px)}96%{transform:translate(1px,-1px)}}
    @keyframes gL{0%,88%,100%{clip-path:inset(0);transform:translate(0)}90%{clip-path:inset(20% 0 60% 0);transform:translate(-3px,0)}}
    @keyframes gR{0%,85%,100%{clip-path:inset(0);transform:translate(0)}87%{clip-path:inset(60% 0 10% 0);transform:translate(3px,0)}}
    .crt{background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.04) 2px,rgba(0,0,0,.04) 4px);pointer-events:none}
    .scrl::-webkit-scrollbar{width:4px}.scrl::-webkit-scrollbar-track{background:transparent}.scrl::-webkit-scrollbar-thumb{background:rgba(255,255,255,.06);border-radius:4px}
    .react-flow__attribution{display:none!important}.react-flow__handle{opacity:0}
  `}</style>
);

/* ═══════════════════════════════════════
   LOGIN
   ═══════════════════════════════════════ */
function Login({ onAuth }: { onAuth: () => void }) {
  const [u, su] = useState(''); const [p, sp] = useState('');
  const [show, setShow] = useState(false); const [err, setErr] = useState(''); const [ld, sld] = useState(false);
  const go = (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); sld(true);
    setTimeout(() => { if (u === 'admin' && p === 'admin') onAuth(); else { setErr('ACCESS DENIED'); sld(false); } }, 800);
  };
  return (
    <div className="relative w-full h-screen bg-[#030712] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(16,185,129,.06)_0%,_transparent_60%)]" />
      <div className="absolute inset-0" style={{ backgroundSize: '50px 50px', backgroundImage: 'linear-gradient(to right,rgba(255,255,255,.02) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.02) 1px,transparent 1px)' }} />
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: [.16, 1, .3, 1] }} className="relative z-10 w-[440px]">
        <div className="flex items-center justify-center gap-3 mb-12">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20" style={{ filter: 'drop-shadow(0 0 20px rgba(16,185,129,.3))' }}><Shield className="w-9 h-9 text-emerald-400" /></div>
          <div><div className="text-2xl font-bold text-white">SecureGuard <span className="text-emerald-400">Drift</span></div>
            <div className="text-[11px] text-white/30 font-mono tracking-[.25em] mt-0.5">RUNTIME SECURITY ANALYZER</div></div>
        </div>
        <div className="bg-white/[.03] backdrop-blur-2xl border border-white/10 rounded-2xl p-8 shadow-[0_8px_64px_rgba(0,0,0,.5)]">
          <div className="flex items-center gap-2 mb-7"><Lock size={14} className="text-white/30" /><h2 className="text-xs font-semibold text-white/50 uppercase tracking-[.2em]">Secure Access</h2></div>
          <form onSubmit={go} className="space-y-5">
            <div><label className="block text-[10px] font-mono text-white/25 uppercase tracking-[.2em] mb-2">Username</label>
              <input type="text" value={u} onChange={e => su(e.target.value)} placeholder="admin" autoFocus className="w-full bg-white/[.04] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white font-mono placeholder:text-white/15 focus:outline-none focus:border-emerald-500/40 transition-all" /></div>
            <div><label className="block text-[10px] font-mono text-white/25 uppercase tracking-[.2em] mb-2">Password</label>
              <div className="relative"><input type={show ? 'text' : 'password'} value={p} onChange={e => sp(e.target.value)} placeholder="admin" className="w-full bg-white/[.04] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white font-mono placeholder:text-white/15 focus:outline-none focus:border-emerald-500/40 transition-all pr-12" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></div>
            <AnimatePresence>{err && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-400 text-xs font-mono bg-rose-500/10 border border-rose-500/20 rounded-lg px-4 py-3"><AlertTriangle size={14} />{err}</motion.div>}</AnimatePresence>
            <button type="submit" disabled={ld || !u || !p} className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/5 disabled:text-white/20 text-black font-bold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 disabled:cursor-not-allowed" style={{ filter: !ld && u && p ? 'drop-shadow(0 0 15px rgba(16,185,129,.4))' : 'none' }}>
              {ld ? <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : <><Lock size={14} /> Authenticate</>}</button>
          </form>
          <div className="mt-7 pt-5 border-t border-white/5 text-center"><p className="text-[10px] text-white/15 font-mono">v1.4.2 • TLS 1.3 • AES-256</p></div>
        </div>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════
   YAML MODAL
   ═══════════════════════════════════════ */
const YAML = `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-order-to-payments-db
  namespace: data-ns
spec:
  podSelector:
    matchLabels:
      app: payments-db
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: payment-service
      ports:
        - protocol: TCP
          port: 5432`;

function YamlModal({ onClose }: { onClose: () => void }) {
  const [cp, scp] = useState(false);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: .92, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .92 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }} onClick={e => e.stopPropagation()}
        className="w-[540px] max-h-[80vh] bg-white/[.04] backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <div className="flex items-center gap-2"><Shield size={16} className="text-emerald-400" /><span className="text-sm font-semibold text-white/80">NetworkPolicy</span>
            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md">YAML</span></div>
          <div className="flex gap-2">
            <button onClick={() => { navigator.clipboard.writeText(YAML); scp(true); setTimeout(() => scp(false), 2000); }}
              className="flex items-center gap-1.5 text-xs font-mono text-white/40 hover:text-white/80 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-all">
              {cp ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}{cp ? 'Copied!' : 'Copy'}</button>
            <button onClick={onClose} className="text-white/20 hover:text-white/60 p-1.5 rounded-lg hover:bg-white/5"><X size={16} /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-5 scrl">
          <pre className="font-mono text-[13px] leading-relaxed text-white/50 whitespace-pre">{YAML.split('\n').map((l, i) =>
            <div key={i} className="flex hover:bg-white/[.02] -mx-2 px-2 rounded">
              <span className="text-white/15 w-6 text-right mr-3 select-none shrink-0">{i + 1}</span>
              <span>{l.includes(':') ? <><span className="text-emerald-400/80">{l.split(':')[0]}</span><span className="text-white/20">:</span><span className="text-amber-300/60">{l.slice(l.indexOf(':') + 1)}</span></> :
                l.trimStart().startsWith('-') ? <><span className="text-white/10">{l.slice(0, l.indexOf('-'))}</span><span className="text-rose-400/60">- </span><span className="text-white/40">{l.slice(l.indexOf('-') + 2)}</span></> :
                  <span className="text-white/25">{l}</span>}</span>
            </div>)}</pre>
        </div>
        <div className="px-5 py-4 border-t border-white/5 flex justify-between items-center">
          <p className="text-[11px] text-white/15 font-mono">kubectl apply -f policy.yaml</p>
          <button onClick={onClose} className="bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold px-6 py-2 rounded-lg" style={{ filter: 'drop-shadow(0 0 10px rgba(16,185,129,.3))' }}>Done</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════
   SERVICE NODE
   ═══════════════════════════════════════ */
const SvcNode = ({ id, data }: NodeProps) => {
  const ds: DemoState = data.ds;
  const isRed = ds === 'ATTACK' && (id === 'order-service' || id === 'payments-db');
  const isGreen = ds === 'RESOLVED' && (id === 'order-service' || id === 'payments-db');
  return (<>
    <Handle type="target" position={Position.Top} className="!bg-white/10 !w-2 !h-2 !border-0" />
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 min-w-[200px]
      bg-white/[.04] backdrop-blur-xl border cursor-default
      ${isRed ? 'border-rose-500/50' : isGreen ? 'border-emerald-500/30' : 'border-white/10'}`}
      style={isRed ? { filter: 'drop-shadow(0 0 25px rgba(225,29,72,.3))' } : isGreen ? { filter: 'drop-shadow(0 0 15px rgba(16,185,129,.15))' } : { filter: 'drop-shadow(0 4px 16px rgba(0,0,0,.3))' }}>
      <div className={`p-2 rounded-lg transition-colors duration-500
        ${isRed ? 'bg-rose-500/10 text-rose-400' : isGreen ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-white/40'}`}>{data.icon}</div>
      <div className="flex flex-col gap-0.5 flex-1">
        <span className="font-mono text-[13px] font-semibold text-white/80 leading-none">{data.label}</span>
        {data.sub && <span className="font-mono text-[10px] text-white/25 leading-none mt-0.5">{data.sub}</span>}
        {data.crit && <span className="mt-1.5 text-[8px] font-bold uppercase tracking-[.15em] bg-amber-500/10 text-amber-400/80 border border-amber-500/20 px-1.5 py-0.5 rounded w-fit">Critical</span>}
      </div>
      <div className={`w-2.5 h-2.5 rounded-full shrink-0 transition-all duration-500
        ${isRed ? 'bg-rose-500 blink-led' : 'bg-emerald-400 h-pulse'}`}
        style={{ color: isRed ? '#e11d48' : '#10b981', filter: isRed ? 'drop-shadow(0 0 8px rgba(225,29,72,.8))' : 'drop-shadow(0 0 6px rgba(16,185,129,.5))' }} />
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-white/10 !w-2 !h-2 !border-0" />
  </>);
};
const nodeTypes = { svc: SvcNode };

/* ═══════════════════════════════════════
   GRAPH DATA BUILDERS (Pure functions)
   ═══════════════════════════════════════ */
function mkNodes(ds: DemoState) {
  return [
    { id: 'api-gateway', type: 'svc', position: { x: 300, y: 20 }, data: { label: 'api-gateway', sub: 'frontend-ns', icon: <Globe size={18} />, ds } },
    { id: 'order-service', type: 'svc', position: { x: 80, y: 190 }, data: { label: 'order-service', sub: 'app-ns', icon: <Server size={18} />, ds } },
    { id: 'payment-service', type: 'svc', position: { x: 490, y: 190 }, data: { label: 'payment-service', sub: 'app-ns', icon: <Server size={18} />, ds } },
    { id: 'payments-db', type: 'svc', position: { x: 490, y: 360 }, data: { label: 'payments-db', sub: 'data-ns', icon: <Database size={18} />, ds, crit: ds !== 'SAFE' } },
  ];
}

const BASE_EDGES: Edge[] = [
  { id: 'e1', source: 'api-gateway', target: 'order-service', animated: true, style: { stroke: 'rgba(255,255,255,.12)', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(255,255,255,.12)' } },
  { id: 'e2', source: 'api-gateway', target: 'payment-service', animated: true, style: { stroke: 'rgba(255,255,255,.12)', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(255,255,255,.12)' } },
  { id: 'e3', source: 'payment-service', target: 'payments-db', animated: true, style: { stroke: 'rgba(255,255,255,.12)', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(255,255,255,.12)' } },
];

function mkEdges(ds: DemoState, activeLogId: string | null): Edge[] {
  const edges = [...BASE_EDGES];

  if (ds === 'ATTACK') {
    const intense = activeLogId === 'log-d1' || activeLogId?.startsWith('log-attack');
    edges.push({
      id: 'e-attack', source: 'order-service', target: 'payments-db',
      animated: true,
      className: intense ? 'edge-atk-intense' : 'edge-atk',
      style: { stroke: intense ? '#fb7185' : '#e11d48', strokeWidth: intense ? 8 : 4 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#e11d48' },
    });
  }

  if (ds === 'RESOLVED') {
    edges.push({
      id: 'e-attack', source: 'order-service', target: 'payments-db',
      animated: false,
      style: { stroke: '#64748b', strokeWidth: 2, strokeDasharray: '6 4' },
      label: '🔒 BLOCKED',
      labelStyle: { fill: '#10b981', fontWeight: 700, fontSize: 11, fontFamily: 'monospace' },
      labelBgStyle: { fill: '#0f172a', stroke: '#10b981', strokeWidth: 1 },
      labelBgPadding: [8, 6] as [number, number],
      labelBgBorderRadius: 6,
      markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' },
    });
  }

  return edges;
}

/* ═══════════════════════════════════════
   LOG COLORS
   ═══════════════════════════════════════ */
const SEV_CLR: Record<LogType, string> = { INFO: 'text-emerald-400/50', CRITICAL: 'text-rose-500', SUCCESS: 'text-emerald-400' };

// Notice these are reversed so index 0 is the newest (slides in from top)
const INIT_LOGS: LogEntry[] = [
  { id: 'init-5', type: 'INFO', message: 'Graph snapshot saved. No anomalies.', timestamp: '20:12:05.778' },
  { id: 'init-4', type: 'INFO', message: 'Drift detector: baseline stable. Edges: 3', timestamp: '20:12:04.102' },
  { id: 'init-3', type: 'INFO', message: 'payment-service → payments-db: SELECT (8ms)', timestamp: '20:12:03.445' },
  { id: 'init-2', type: 'INFO', message: 'api-gateway → order-service: forwarded (TLS 1.3)', timestamp: '20:12:02.891' },
  { id: 'init-1', type: 'INFO', message: 'Cluster online. All pods healthy.', timestamp: '20:12:01.234' },
];

/* ═══════════════════════════════════════
   NAV
   ═══════════════════════════════════════ */
const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard' },
  { icon: Network, label: 'Network Graph', active: true },
  { icon: Shield, label: 'Policies' },
  { icon: Settings, label: 'Settings' },
  { icon: FileText, label: 'Audit Logs' },
];

/* ═══════════════════════════════════════
   STAGGER VARIANTS
   ═══════════════════════════════════════ */
const stC = { hidden: {}, visible: { transition: { staggerChildren: .12, delayChildren: .25 } } };
const stI = { hidden: { opacity: 0, x: 20 }, visible: { opacity: 1, x: 0, transition: { duration: .4 } } };

/* ═══════════════════════════════════════
   APP ROOT
   ═══════════════════════════════════════ */
export default function App() {
  const [ok, setOk] = useState(false);
  if (!ok) return <Login onAuth={() => setOk(true)} />;
  return <Stage onLogout={() => setOk(false)} />;
}

/* ═══════════════════════════════════════
   STAGE — 3-State Presentation Engine
   ═══════════════════════════════════════ */
function Stage({ onLogout }: { onLogout: () => void }) {
  /* ── 3 Independent States ── */
  const [demoState, setDemoState] = useState<DemoState>('SAFE');
  const [logs, setLogs] = useState<LogEntry[]>([...INIT_LOGS]);
  const [activeLogId, setActiveLogId] = useState<string | null>(null);
  const [showYaml, setShowYaml] = useState(false);
  const logsRef = useRef<HTMLDivElement>(null);

  /* ── Graph state derived from demoState + activeLogId ── */
  const currentNodes = useMemo(() => mkNodes(demoState), [demoState]);
  const currentEdges = useMemo(() => mkEdges(demoState, activeLogId), [demoState, activeLogId]);

  const [nodes, setNodes, onNC] = useNodesState(currentNodes);
  const [edges, setEdges, onEC] = useEdgesState(currentEdges);

  // Sync React Flow state when demoState or activeLogId changes
  useEffect(() => { setNodes(mkNodes(demoState)); }, [demoState, setNodes]);
  useEffect(() => { setEdges(mkEdges(demoState, activeLogId)); }, [demoState, activeLogId, setEdges]);

  /* ── Keyboard: A = Attack, F = Fix, R = Reset ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      const k = e.key.toLowerCase();

      if (k === 'a' && demoState === 'SAFE') {
        setDemoState('ATTACK');
        setLogs(prev => [
          { id: 'log-attack-' + Date.now(), type: 'CRITICAL', message: 'Event D1: Lateral Movement Detected. order-service -> payments-db. Gateway Bypassed. [Risk Score: 7.5]', timestamp: ts(), edgeId: 'e-attack' },
          ...prev,
        ]);
      }

      if (k === 'f' && demoState === 'ATTACK') {
        setDemoState('RESOLVED');
        setActiveLogId(null);
        setLogs(prev => [
          { id: 'log-fix-' + Date.now(), type: 'SUCCESS', message: 'Mitigation Applied: NetworkPolicy generated and enforced. Connection blocked.', timestamp: ts(), edgeId: 'e-attack' },
          ...prev,
        ]);
      }

      if (k === 'r') {
        setDemoState('SAFE');
        setActiveLogId(null);
        setLogs(prev => [
          { id: 'log-reset-' + Date.now(), type: 'INFO', message: 'System Reset. Baseline re-established.', timestamp: ts() },
          ...prev,
        ]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [demoState]);

  /* ── Auto scroll logs to top ── */
  useEffect(() => { if (logsRef.current) logsRef.current.scrollTop = 0; }, [logs]);

  /* ═══════════════════════════════════════
     RENDER
     ═══════════════════════════════════════ */
  return (
    <div className="flex w-full h-screen bg-[#030712] text-white/70 overflow-hidden">
      <Styles />

      {/* ── SIDEBAR (220px) ── */}
      <aside className="w-[220px] flex flex-col bg-white/[.02] backdrop-blur-md border-r border-white/[.06] shrink-0 z-20">
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/[.06]">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/15" style={{ filter: 'drop-shadow(0 0 12px rgba(16,185,129,.2))' }}>
            <Shield className="w-5 h-5 text-emerald-400" /></div>
          <div><div className="text-sm font-bold text-white/90 leading-none">SecureGuard <span className="text-emerald-400">Drift</span></div>
            <div className="text-[10px] text-white/20 font-mono mt-1">v1.4.2</div></div>
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {NAV.map(n => (
            <button key={n.label} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${n.active ? 'bg-white/[.06] text-white/90' : 'text-white/30 hover:bg-white/[.03] hover:text-white/50'}`}>
              <n.icon size={17} /><span>{n.label}</span>{n.active && <ChevronRight size={14} className="ml-auto text-white/15" />}
            </button>
          ))}
        </nav>

        <div className="px-2 py-3 border-t border-white/[.06]">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/25 hover:text-rose-400 transition-all"><LogOut size={17} /><span>Log Out</span></button>
        </div>
      </aside>

      {/* ── MAIN COLUMN ── */}
      <main className="flex-1 flex flex-col min-w-0">

        {/* TOP BAR */}
        <header className="h-[56px] flex items-center justify-between px-6 border-b border-white/[.06] bg-white/[.01] shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${demoState === 'ATTACK' ? 'bg-rose-500 blink-led' : 'bg-emerald-400 h-pulse'}`}
                style={{ color: demoState === 'ATTACK' ? '#e11d48' : '#10b981', filter: demoState === 'ATTACK' ? 'drop-shadow(0 0 8px rgba(225,29,72,.7))' : 'drop-shadow(0 0 8px rgba(16,185,129,.5))' }} />
              <span className={`font-mono text-xs font-semibold tracking-wider uppercase transition-colors duration-500
                ${demoState === 'ATTACK' ? 'text-rose-400' : 'text-emerald-400/70'}`}>
                {demoState === 'ATTACK' ? 'CLUSTER: ALERT' : demoState === 'RESOLVED' ? 'CLUSTER: SECURED ✓' : 'CLUSTER: SECURE'}
              </span>
            </div>
            <div className="w-px h-4 bg-white/[.06]" />
            <div className="flex items-center gap-2 text-xs text-white/30 font-mono"><Activity size={13} /> Nodes: <span className="text-white/60">4</span></div>
            <span className={`text-[10px] font-bold font-mono uppercase tracking-wider px-3 py-1 rounded-full border transition-all duration-500
              ${demoState === 'ATTACK' ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : demoState === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-white/5 text-white/25 border-white/10'}`}
              style={demoState === 'ATTACK' ? { filter: 'drop-shadow(0 0 8px rgba(225,29,72,.4))' } : demoState === 'RESOLVED' ? { filter: 'drop-shadow(0 0 8px rgba(16,185,129,.3))' } : {}}>
              {demoState}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center"><User size={14} className="text-white/30" /></div>
            <div><div className="text-[11px] font-medium text-white/50">admin</div></div>
          </div>
        </header>

        {/* GRAPH CANVAS */}
        <div className="flex-1 relative min-h-0">
          {/* Vignettes */}
          <div className={`absolute inset-0 pointer-events-none z-10 transition-opacity duration-700 ${demoState === 'ATTACK' ? 'opacity-100' : 'opacity-0'}`}
            style={{ boxShadow: 'inset 0 0 180px rgba(225,29,72,.12)' }} />
          <AnimatePresence>
            {demoState === 'RESOLVED' && (
              <motion.div key="flash" initial={{ opacity: .3 }} animate={{ opacity: 0 }} transition={{ duration: 1.5 }}
                className="absolute inset-0 bg-emerald-500/10 pointer-events-none z-20" />
            )}
          </AnimatePresence>

          <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNC} onEdgesChange={onEC}
            nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: .35 }} minZoom={.5} maxZoom={1.5}
            nodesDraggable={true} nodesConnectable={false} className="bg-transparent">
            <Background color="rgba(255,255,255,.03)" gap={30} size={1} />
          </ReactFlow>

          {/* DECISION CARD */}
          <AnimatePresence>
            {demoState === 'ATTACK' && (
              <motion.div key="card" initial={{ x: '100%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                className="absolute top-0 right-0 w-[380px] h-full z-30
                  bg-gradient-to-br from-rose-950/40 to-[#030712]/90 backdrop-blur-2xl
                  border-l-[6px] border-rose-600 shadow-[-20px_0_60px_rgba(0,0,0,.6)] flex flex-col">
                <div className="p-6 flex flex-col flex-1 overflow-y-auto scrl">
                  {/* Header */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 shrink-0" style={{ filter: 'drop-shadow(0 0 15px rgba(225,29,72,.3))' }}>
                      <AlertTriangle className="w-7 h-7 text-rose-500" /></div>
                    <div>
                      <h2 className="glitch text-xl font-bold text-rose-500 font-mono tracking-wider leading-none" data-text="CRITICAL INCIDENT">CRITICAL INCIDENT</h2>
                      <div className="mt-4"><span className="bg-rose-600 text-white text-sm font-bold px-4 py-2 rounded-lg font-mono inline-block"
                        style={{ filter: 'drop-shadow(0 0 15px rgba(225,29,72,.5))' }}>Risk Score: 7.5 HIGH</span></div>
                    </div>
                  </div>
                  <div className="h-px bg-white/[.06] mb-5" />
                  {/* What Changed */}
                  <div className="mb-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-[.2em] text-white/25 mb-3">What Changed</h3>
                    <div className="bg-white/[.03] border border-white/[.06] rounded-xl p-4">
                      <p className="font-mono text-sm text-white/60">New Edge: <span className="text-emerald-400">order-service</span><span className="text-white/15 mx-2">➔</span><span className="text-amber-400">payments-db</span></p>
                      <p className="font-mono text-xs text-rose-400/60 mt-2">Lateral movement — gateway bypassed</p>
                    </div>
                  </div>
                  {/* Risk Factors */}
                  <div className="mb-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-[.2em] text-white/25 mb-3">Why It Matters</h3>
                    <motion.ul className="space-y-3 font-mono text-[13px]" variants={stC} initial="hidden" animate="visible">
                      {[{ c: 'F1', t: 'SENSITIVE_TARGET:', d: 'Critical DB accessed' },
                      { c: 'F2', t: 'CROSS_NAMESPACE:', d: <><span className="text-emerald-400/80">app-ns</span><span className="text-white/10 mx-1">➔</span><span className="text-amber-400/80">data-ns</span></> },
                      { c: 'F3', t: 'GATEWAY_BYPASS:', d: 'Validation evaded' }].map(f => (
                        <motion.li key={f.c} variants={stI} className="flex gap-3 items-start">
                          <span className="text-rose-500 font-bold shrink-0 bg-rose-500/10 px-1.5 py-0.5 rounded text-xs border border-rose-500/15">[{f.c}]</span>
                          <span className="text-white/50"><span className="text-white/80 font-semibold">{f.t}</span> {f.d}</span></motion.li>))}
                    </motion.ul>
                  </div>
                  <div className="mb-5">
                    <h3 className="text-[10px] font-bold uppercase tracking-[.2em] text-white/25 mb-3">Recommendation</h3>
                    <p className="text-xs text-white/40 font-mono bg-white/[.02] border border-white/[.06] rounded-lg p-3">Restrict ingress to <span className="text-amber-400">payments-db</span> from <span className="text-emerald-400">order-service</span>. Allow only <span className="text-emerald-400">payment-service</span> on port 5432.</p>
                  </div>
                  <div className="flex-1 min-h-[12px]" />
                  <button onClick={() => setShowYaml(true)}
                    className="w-full bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2.5 font-mono text-sm"
                    style={{ filter: 'drop-shadow(0 0 20px rgba(225,29,72,.4))' }}
                    onMouseEnter={e => e.currentTarget.style.filter = 'drop-shadow(0 0 30px rgba(225,29,72,.7))'}
                    onMouseLeave={e => e.currentTarget.style.filter = 'drop-shadow(0 0 20px rgba(225,29,72,.4))'}>
                    <Zap size={16} /> Generate NetworkPolicy
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── BOTTOM PANEL: Threat History (30vh) ── */}
        <div className="h-[30vh] border-t border-white/[.06] flex flex-col bg-slate-900/80 backdrop-blur-md relative shrink-0">
          <div className="absolute inset-0 crt z-10 opacity-20" />
          {/* Header */}
          <div className="h-[38px] flex items-center justify-between px-5 border-b border-white/[.06] bg-white/[.01] shrink-0 z-20">
            <div className="flex items-center gap-3">
              <FileText size={13} className="text-white/20" />
              <span className="text-[11px] font-semibold text-white/40 uppercase tracking-[.15em]">Threat History</span>
              <span className="text-white/10 text-[11px]">│</span>
              <span className="text-[11px] font-semibold text-white/40 uppercase tracking-[.15em]">SOC Feed</span>
              <div className="flex items-center gap-1.5 ml-2 bg-rose-500/10 border border-rose-500/20 rounded-full px-2 py-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 blink-led" style={{ color: '#e11d48' }} />
                <span className="text-[9px] font-bold text-rose-400 tracking-wider">LIVE</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono text-white/15">{logs.length} events</span>
              {activeLogId && <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-mono">KILL-CHAIN SELECTED</span>}
            </div>
          </div>
          {/* Log Feed */}
          <div ref={logsRef} className="flex-1 overflow-y-auto scrl px-1 py-1 z-0 relative">
            <AnimatePresence initial={false}>
              {logs.map(log => (
                <motion.div key={log.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: -10, height: 0 }}
                  animate={{ opacity: 1, scale: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: .3, ease: [.16, 1, .3, 1] }}
                  onMouseEnter={() => { if (log.edgeId) setActiveLogId(log.id); }}
                  onMouseLeave={() => setActiveLogId(null)}
                  onClick={() => { if (log.edgeId) setActiveLogId(prev => prev === log.id ? null : log.id); }}
                  className={`flex items-center gap-3 px-3 py-2 mx-1 rounded-lg font-mono text-[11px] cursor-default transition-all duration-200
                    ${activeLogId === log.id ? 'bg-white/[.06] backdrop-blur-md border border-amber-500/20 scale-[1.01]' : 'hover:bg-white/[.03]'}
                    ${log.edgeId ? 'cursor-pointer' : ''}`}>
                  <span className="text-white/15 shrink-0 w-[88px]">[{log.timestamp}]</span>
                  <span className={`shrink-0 w-[65px] font-bold tracking-wider ${SEV_CLR[log.type]}`}>
                    {log.type}
                  </span>
                  
                  <span className={`flex-1 ${
                    log.type === 'CRITICAL' ? 'text-pulse-red font-bold' : 
                    log.type === 'SUCCESS' ? 'text-glow-emerald font-bold' : 
                    'text-white/30'
                  }`}>
                    {log.message}
                  </span>
                  
                  {log.edgeId && (
                    <span className="shrink-0 text-[9px] text-white/15 font-mono bg-white/[.03] border border-white/[.06] px-1.5 py-0.5 rounded">
                      ⟁ {log.edgeId}
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* YAML MODAL */}
      <AnimatePresence>{showYaml && <YamlModal onClose={() => setShowYaml(false)} />}</AnimatePresence>
    </div>
  );
}
