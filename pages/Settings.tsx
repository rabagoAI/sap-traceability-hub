import React from 'react';
import { SheetsConfig } from '../components/SheetsConfig';
import { useData } from '../context/DataContext';
import { Settings as SettingsIcon, Database, Trash2 } from 'lucide-react';

export const Settings: React.FC = () => {
    const { resetData, movements, inventory } = useData();

    const handleResetData = () => {
        if (window.confirm('¿Estás seguro de que quieres eliminar todos los datos locales? Esta acción no se puede deshacer.')) {
            resetData();
            alert('Datos eliminados exitosamente');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
                <SettingsIcon className="text-slate-700 dark:text-slate-300" size={32} />
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Configuración</h2>
            </div>

            {/* Google Sheets Configuration */}
            <div>
                <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-4">
                    Integración con Google Sheets
                </h3>
                <SheetsConfig />
            </div>

            {/* Data Management */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                    <Database className="text-slate-600 dark:text-slate-400" size={24} />
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
                        Gestión de Datos
                    </h3>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">{movements.length}</div>
                            <div className="text-sm text-slate-500">Movimientos</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-emerald-600">{inventory.length}</div>
                            <div className="text-sm text-slate-500">Items en Inventario</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-purple-600">
                                {(new Blob([JSON.stringify({ movements, inventory })]).size / 1024).toFixed(2)} KB
                            </div>
                            <div className="text-sm text-slate-500">Tamaño de Datos</div>
                        </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                        <button
                            onClick={handleResetData}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                        >
                            <Trash2 size={18} />
                            Eliminar Todos los Datos Locales
                        </button>
                        <p className="text-sm text-slate-500 mt-2">
                            Esto eliminará todos los movimientos e inventario almacenados en LocalStorage.
                            Los datos en Google Sheets no se verán afectados.
                        </p>
                    </div>
                </div>
            </div>

            {/* Information */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
                    💡 Consejo
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-400">
                    Conecta Google Sheets para tener tus datos sincronizados en la nube y poder colaborar
                    con tu equipo en tiempo real. Los datos se guardarán automáticamente y podrás acceder
                    a ellos desde cualquier dispositivo.
                </p>
            </div>
        </div>
    );
};
