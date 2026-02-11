
import React from 'react';
import { useData } from '../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { excelExportService } from '../services/excelExportService';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export const Reports: React.FC = () => {
  const { inventory, movements, formatMoney } = useData();

  // Preparar datos para Top 5 Valor (Usando Descripción)
  const topValueData = [...inventory]
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 5)
    .map(i => ({
      name: i.description.length > 20 ? i.description.substring(0, 20) + '...' : i.description,
      fullName: i.description,
      value: i.totalValue
    }));

  // Preparar datos de movimientos por tipo
  const movementsByType = movements.reduce((acc, curr) => {
    const typeLabel = curr.type === 'IN' ? 'Entradas' : 'Salidas';
    acc[typeLabel] = (acc[typeLabel] || 0) + curr.quantity;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(movementsByType).map((key) => ({
    name: key,
    value: movementsByType[key]
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 p-3 border-none rounded-lg text-white shadow-lg">
          <p className="font-medium mb-1">{payload[0].payload.fullName || label}</p>
          <p className="text-emerald-400">
            {formatMoney(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Inteligencia de Negocio</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Top Value Chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-200">Top 5 Artículos por Valor de Stock</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topValueData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" width={120} stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Movement Distribution */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-200">Ratio de Movimientos (Entradas vs Salidas)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', color: '#fff', borderRadius: '8px', border: 'none' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Table */}
        <div className="col-span-1 md:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Resumen Financiero</h3>
            <button
              onClick={() => excelExportService.exportAll(movements, inventory)}
              className="text-sm text-blue-500 hover:underline flex items-center gap-1"
            >
              <span>📊</span> Exportar a Excel
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
              <div className="text-2xl font-bold text-slate-800 dark:text-white">{inventory.length}</div>
              <div className="text-xs text-slate-500 uppercase mt-1">Total Referencias</div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
              <div className="text-2xl font-bold text-emerald-600">
                {formatMoney(inventory.reduce((a, b) => a + b.totalValue, 0))}
              </div>
              <div className="text-xs text-slate-500 uppercase mt-1">Valor Total Activos</div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{movements.length}</div>
              <div className="text-xs text-slate-500 uppercase mt-1">Transacciones</div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
              <div className="text-2xl font-bold text-slate-800 dark:text-white">
                {inventory.reduce((a, b) => a + (b.lastTransactionDate ? 1 : 0), 0)}
              </div>
              <div className="text-xs text-slate-500 uppercase mt-1">Items Activos</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
