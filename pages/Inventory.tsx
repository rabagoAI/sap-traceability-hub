
import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Search, Filter, Save, AlertTriangle, Download } from 'lucide-react';
import { excelExportService } from '../services/excelExportService';

export const Inventory: React.FC = () => {
  const { inventory, updateItemSettings, formatMoney } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ min: number, days: number }>({ min: 0, days: 0 });

  const filteredInventory = useMemo(() => {
    return inventory.filter(item =>
      item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [inventory, searchTerm]);

  const handleEdit = (item: any) => {
    setEditingId(item.itemCode);
    setEditForm({ min: item.minStock, days: item.coverageDays });
  };

  const handleSave = (itemCode: string) => {
    updateItemSettings(itemCode, {
      minStock: editForm.min,
      coverageDays: editForm.days
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Maestro de Inventario</h2>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar artículos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none w-64"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">
              <Filter size={20} />
            </button>
            <button
              onClick={() => excelExportService.exportInventory(inventory)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
            >
              <Download size={18} />
              Exportar Excel
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Código</th>
                <th className="px-6 py-4">Descripción</th>
                <th className="px-6 py-4 text-right">Stock Actual</th>
                <th className="px-6 py-4 text-right">Coste Prom.</th>
                <th className="px-6 py-4 text-right">Valor Total</th>
                <th className="px-6 py-4 text-center">Config (Mín/Días)</th>
                <th className="px-6 py-4 text-center">Estado</th>
                <th className="px-6 py-4">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredInventory.map((item) => (
                <tr key={item.itemCode} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{item.itemCode}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300 max-w-xs truncate" title={item.description}>{item.description}</td>
                  <td className="px-6 py-4 text-right font-mono text-slate-700 dark:text-slate-200">{item.currentStock.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right text-slate-500">{formatMoney(item.avgCost)}</td>
                  <td className="px-6 py-4 text-right font-medium text-emerald-600 dark:text-emerald-400">
                    {formatMoney(item.totalValue)}
                  </td>

                  <td className="px-6 py-4">
                    {editingId === item.itemCode ? (
                      <div className="flex items-center justify-center gap-2">
                        <input
                          type="number"
                          className="w-16 px-2 py-1 text-sm border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                          value={editForm.min}
                          onChange={e => setEditForm({ ...editForm, min: Number(e.target.value) })}
                        />
                        <span className="text-slate-400">/</span>
                        <input
                          type="number"
                          className="w-16 px-2 py-1 text-sm border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                          value={editForm.days}
                          onChange={e => setEditForm({ ...editForm, days: Number(e.target.value) })}
                        />
                      </div>
                    ) : (
                      <div className="text-center text-slate-500 text-sm">
                        Min: {item.minStock} | {item.coverageDays}d
                      </div>
                    )}
                  </td>

                  <td className="px-6 py-4 text-center">
                    {item.currentStock < item.minStock && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold">
                        <AlertTriangle size={12} /> BAJO
                      </span>
                    )}
                    {item.currentStock >= item.minStock && (
                      <span className="px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                        OK
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    {editingId === item.itemCode ? (
                      <button
                        onClick={() => handleSave(item.itemCode)}
                        className="text-blue-600 hover:text-blue-700 bg-blue-50 p-2 rounded-lg"
                      >
                        <Save size={16} />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-slate-400 hover:text-blue-500 transition-colors"
                      >
                        Editar
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    No hay datos. Sube un archivo Excel/CSV para comenzar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
