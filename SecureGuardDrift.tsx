import React, { useState, useEffect } from 'react';
import ReactFlow, { 
  Background, 
  Handle, 
  Position, 
  MarkerType,
  NodeProps,
  Edge
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Server, Database, Globe, CreditCard, ShieldAlert, Zap } from 'lucide-react';

// === КОМПОНЕНТ КАСТОМНОГО УЗЛА (GLASSMORPHISM) ===
const CustomNode = ({ data, isConnectable }: NodeProps) => {
  return (
    <div className={`flex items-center gap-4 px-5 py-3 rounded-xl shadow-2xl backdrop-blur-md bg-slate-900/80 border-2 ${data.borderColorClass} transition-shadow duration-300`}>
      {/* Точка входящего соединения (сверху) */}
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="opacity-0 w-2 h-2" />
      
      {/* Иконка */}
      <div className={`p-2.5 rounded-lg bg-slate-950/80 shadow-inner ${data.iconColorClass}`}>
        {data.icon}
      </div>
      
      {/* Текст */}
      <div>
        <div className="text-[15px] font-mono font-bold tracking-tight text-slate-100">{data.label}</div>
        <div className="text-[10px] font-mono uppercase text-slate-500 tracking-[0.1em] mt-1">{data.namespace}</div>
      </div>

      {/* Точка исходящего соединения (снизу) */}
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="opacity-0 w-2 h-2" />
    </div>
  );
};

// Регистрация типов узлов для React Flow
const nodeTypes = {
  custom: CustomNode,
};

// === НАЧАЛЬНОЕ СОСТОЯНИЕ (МИРНОЕ ВРЕМЯ) ===
const initialNodes = [
  {
    id: 'api-gateway',
    type: 'custom',
    position: { x: 300, y: 50 },
    data: { 
      label: 'api-gateway', 
      namespace: 'Frontend', 
      icon: <Globe size={24} />, 
      borderColorClass: 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]', 
      iconColorClass: 'text-blue-400' 
    },
  },
  {
    id: 'order-service',
    type: 'custom',
    position: { x: 100, y: 220 },
    data: { 
      label: 'order-service', 
      namespace: 'App Namespace', 
      icon: <Server size={24} />, 
      borderColorClass: 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]', 
      iconColorClass: 'text-emerald-400' 
    },
  },
  {
    id: 'payment-service',
    type: 'custom',
    position: { x: 500, y: 220 },
    data: { 
      label: 'payment-service', 
      namespace: 'App Namespace', 
      icon: <CreditCard size={24} />, 
      borderColorClass: 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]', 
      iconColorClass: 'text-emerald-400' 
    },
  },
  {
    id: 'payments-db',
    type: 'custom',
    position: { x: 500, y: 400 },
    data: { 
      label: 'payments-db', 
      namespace: 'Data Namespace (Critical)', 
      icon: <Database size={24} />, 
      borderColorClass: 'border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.5)]', 
      iconColorClass: 'text-yellow-400' 
    },
  },
];

const peaceEdges: Edge[] = [
  { 
    id: 'e-api-order', source: 'api-gateway', target: 'order-service', animated: true, 
    style: { stroke: '#475569', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#475569' }
  },
  { 
    id: 'e-api-payment', source: 'api-gateway', target: 'payment-service', animated: true, 
    style: { stroke: '#475569', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#475569' }
  },
  { 
    id: 'e-payment-db', source: 'payment-service', target: 'payments-db', animated: true, 
    style: { stroke: '#475569', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#475569' }
  },
];

// === СВЯЗЬ АТАКИ (ATTACK EDGE) ===
const attackEdge: Edge = {
  id: 'e-attack-path',
  source: 'order-service',
  target: 'payments-db',
  animated: true,
  className: 'attack-pulse-edge', // Для CSS-анимации свечения
  style: { stroke: '#ef4444', strokeWidth: 4 },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' },
};


// === ОСНОВНОЙ КОМПОНЕНТ ДАШБОРДА ===
export default function SecureGuardDrift() {
  const [isAttacked, setIsAttacked] = useState(false);

  // 1. Глобальный слушатель клавиатуры
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Игнорируем ввод, если пользователь печатает в input (на случай расширения аппки)
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      const key = e.key.toLowerCase();
      if (key === 'a') setIsAttacked(true);
      if (key === 'r') setIsAttacked(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 2. Динамическое вычисление Edges (связей)
  const edges = isAttacked ? [...peaceEdges, attackEdge] : peaceEdges;

  return (
    <div className="relative w-full h-screen bg-slate-950 overflow-hidden font-sans text-slate-200">
      
      {/* 3. Инжект специфичных CSS-анимаций для эффекта пульсации линии 
             (помогает обойти ограничения инлайн стилей SVG) */}
      <style>{`
        .attack-pulse-edge path.react-flow__edge-path {
          stroke: #ef4444 !important;
          stroke-width: 4 !important;
          filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.9));
          animation: pulseGlow 1.5s infinite alternate;
        }

        @keyframes pulseGlow {
          0% { filter: drop-shadow(0 0 5px rgba(239, 68, 68, 0.5)); stroke-width: 3;}
          100% { filter: drop-shadow(0 0 15px rgba(239, 68, 68, 1)); stroke-width: 5; }
        }
      `}</style>


      {/* ==== ЛЕВЫЙ ВЕРХНИЙ УГОЛ: ИНТЕРФЕЙС / HUD ==== */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none select-none">
        <h1 className="text-3xl font-mono tracking-tighter">
          <span className="text-slate-400">SecureGuard</span>
          <span className="text-blue-500 font-bold ml-2">DRIFT</span>
        </h1>
        <p className="font-mono flex items-center gap-3 mt-3 text-sm">
          <span className="bg-slate-800 px-2 py-1 rounded text-slate-300 shadow">Press <span className="text-white font-bold">[A]</span> to Attack</span>
          <span className="bg-slate-800 px-2 py-1 rounded text-slate-300 shadow">Press <span className="text-white font-bold">[R]</span> to Reset</span>
        </p>
      </div>


      {/* ==== ЦЕНТР: ГРАФ УЗЛОВ (REACT FLOW) ==== */}
      <ReactFlow
        nodes={initialNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        className="bg-slate-900"
      >
        <Background color="#334155" size={1.5} gap={24} />
      </ReactFlow>


      {/* ==== ПРАВАЯ ПАНЕЛЬ: DECISION CARD ==== */}
      <div 
        className={`absolute top-0 right-0 h-full w-[450px] bg-slate-900/95 backdrop-blur-2xl border-l-[6px] border-red-600 p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col z-20 ${
          isAttacked ? 'translate-x-0' : 'translate-x-[110%]'
        }`}
      >
        {/* Заголовок */}
        <div className="flex items-start gap-4">
          <div className="p-2 bg-red-950/50 rounded-lg shrink-0">
            <ShieldAlert className="w-10 h-10 text-red-500 animate-pulse" />
          </div>
          <div>
            <h2 className="text-red-500 text-3xl font-mono font-bold tracking-widest leading-none drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">
              CRITICAL<br/>INCIDENT
            </h2>
            <div className="mt-3 inline-flex items-center gap-2 bg-red-950/60 border border-red-500/30 px-3 py-1.5 rounded text-red-400 font-mono text-sm shadow-[inset_0_0_10px_rgba(239,68,68,0.2)]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Risk Score: 7.5 HIGH
            </div>
          </div>
        </div>

        {/* Секция: What Changed */}
        <div className="mt-12">
          <h3 className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mb-3">What Changed</h3>
          <div className="bg-slate-950/80 p-4 border border-slate-800 rounded flex flex-col gap-2 shadow-inner">
             <div className="font-mono text-[13px] leading-relaxed">
               <span className="text-slate-400">New Edge: </span>
               <span className="text-emerald-400">order-service</span> 
               <span className="text-slate-500 mx-2">➔</span> 
               <span className="text-yellow-400">payments-db</span>
             </div>
             <div className="text-red-400 font-mono text-xs font-bold w-max bg-red-950/30 px-2 py-0.5 rounded">
               (1247 req/sec)
             </div>
          </div>
        </div>

        {/* Секция: Why It Matters */}
        <div className="mt-8">
          <h3 className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mb-4">Why It Matters</h3>
          <ul className="font-mono text-sm text-slate-300 flex flex-col gap-4">
            <li className="flex items-start gap-3">
              <span className="text-red-500 font-bold tracking-wide mt-[-2px]">[F1]</span>
              <div>
                <span className="text-slate-100 font-bold">SENSITIVE_TARGET:</span><br/>
                <span className="text-slate-400 text-xs">Critical DB accessed directly.</span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-500 font-bold tracking-wide mt-[-2px]">[F2]</span>
              <div>
                <span className="text-slate-100 font-bold">CROSS_NAMESPACE:</span><br/>
                <span className="text-slate-400 text-xs text-emerald-400/80">app-ns</span> 
                <span className="text-slate-500 text-xs mx-1">➔</span> 
                <span className="text-slate-400 text-xs text-amber-500/80">data-ns</span> breach.
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-500 font-bold tracking-wide mt-[-2px]">[F3]</span>
              <div>
                <span className="text-slate-100 font-bold">GATEWAY_BYPASS:</span><br/>
                <span className="text-slate-400 text-xs">Validation logic evaded.</span>
              </div>
            </li>
          </ul>
        </div>

        <div className="flex-grow min-h-[4rem]" />

        {/* Кнопка действия */}
        <button className="w-full bg-red-600 hover:bg-red-700 text-white font-mono font-bold py-4 px-4 rounded border border-red-500/50 shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.7)] transition-all duration-300 flex items-center justify-center gap-3 group relative overflow-hidden">
          {/* Слой свечения при Hover */}
          <div className="absolute inset-0 bg-red-400/20 w-0 group-hover:w-full transition-all duration-300 ease-out z-0"></div>
          
          <Zap className="w-5 h-5 relative z-10" />
          <span className="relative z-10 tracking-tight">Generate NetworkPolicy Block</span>
        </button>
      </div>

    </div>
  );
}
