
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { analyzeStockRisks } from '../services/geminiService';
import { 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  Package, 
  Bot, 
  ArrowRight,
  Activity
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Dashboard: React.FC = () => {
  const { inventory, alerts, movements, formatMoney } = useData();
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Calculate KPIs
  const totalStockCount = inventory.reduce((acc, item) => acc + item.currentStock, 0);
  const totalValue = inventory.reduce((acc, item) => acc + (item.currentStock * item.avgCost), 0);
  const criticalItems = inventory.filter(i => i.currentStock <= i.minStock).length;
  
  // Aggregate data for chart (Last 20 movements)
  const chartData = movements.slice(-20).map(m => ({
    name: m.date,
    qty: m.quantity,
    type: m.type
  }));

  const handleAiAnalysis = async () => {
    setAnalyzing(true);
    const result = await analyzeStockRisks(inventory);
    setAiAnalysis(result);
    setAnalyzing(false);
  };

  const StatCard = ({ title, value, icon: Icon, color, subtext }: any) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-500 dark:text-slate-400 font-medium text-sm uppercase tracking-wider">{title}</h3>
        <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
          <Icon size={20} className={color.replace('bg-', 'text-')} />
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-bold text-slate-800 dark:text-white">{value}</span>
        {subtext && <span className="text-xs text-slate-400 mt-1">{subtext}</span>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Valor Total Inventario" 
          value={formatMoney(totalValue)} 
          icon={DollarSign} 
          color="bg-emerald-500" 
          subtext="Coste promedio ponderado"
        />
        <StatCard 
          title="Artículos en Stock" 
          value={totalStockCount.toLocaleString()} 
          icon={Package} 
          color="bg-blue-500" 
          subtext={`${inventory.length} SKUs únicos`}
        />
        <StatCard 
          title="Alertas Críticas" 
          value={criticalItems} 
          icon={AlertTriangle} 
          color="bg-red-500" 
          subtext="Bajo stock mínimo"
        />
        <StatCard 
          title="Actividad Reciente" 
          value={movements.length} 
          icon={Activity} 
          color="bg-purple-500" 
          subtext="Movimientos totales"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-6 text-slate-800 dark:text-white">Tendencia de Movimientos</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorQty" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" hide />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="qty" stroke="#3b82f6" fillOpacity={1} fill="url(#colorQty)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insight Section */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-xl shadow-lg text-white flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-500 p-2 rounded-lg">
              <Bot size={24} className="text-white" />
            </div>
            <h3 className="text-lg font-bold">Analista Gemini AI</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto mb-4 bg-slate-800/50 rounded-lg p-4 text-sm leading-relaxed border border-slate-700">
            {analyzing ? (
              <div className="flex items-center gap-2 text-indigo-300 animate-pulse">
                <span>Analizando patrones de consumo...</span>
              </div>
            ) : aiAnalysis ? (
              <p className="whitespace-pre-wrap">{aiAnalysis}</p>
            ) : (
              <p className="text-slate-400 italic">
                Haz clic en "Ejecutar Análisis" para que Gemini detecte riesgos de rotura de stock y sugiera compras.
              </p>
            )}
          </div>

          <button 
            onClick={handleAiAnalysis}
            disabled={analyzing}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {analyzing ? 'Pensando...' : 'Ejecutar Análisis'}
            {!analyzing && <ArrowRight size={18} />}
          </button>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Alertas Activas</h3>
        </div>
        <div className="max-h-60 overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="p-8 text-center text-slate-400">Sin alertas activas. ¡Buen trabajo!</div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-3">Severidad</th>
                  <th className="px-6 py-3">Mensaje</th>
                  <th className="px-6 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {alerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        alert.type === 'critical' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'
                      }`}>
                        {alert.type === 'critical' ? 'CRÍTICO' : 'AVISO'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                      {alert.message}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(alert.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
