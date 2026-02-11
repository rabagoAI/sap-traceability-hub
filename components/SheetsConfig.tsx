import React, { useState } from 'react';
import { useSheets } from '../context/SheetsContext';
import { useData } from '../context/DataContext';
import { googleSheetsService } from '../services/googleSheetsService';
import { Cloud, CloudOff, ExternalLink, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export const SheetsConfig: React.FC = () => {
    const { isAuthenticated, spreadsheetId, setSpreadsheetId, login, logout, isInitialized } = useSheets();
    const { movements, inventory, addMovements } = useData();

    const [inputSpreadsheetId, setInputSpreadsheetId] = useState(spreadsheetId || '');
    const [isCreating, setIsCreating] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleConnect = async () => {
        if (!inputSpreadsheetId.trim()) {
            setMessage({ type: 'error', text: 'Por favor ingresa un Spreadsheet ID' });
            return;
        }

        // Extraer ID si es una URL completa
        let id = inputSpreadsheetId.trim();
        if (id.includes('docs.google.com')) {
            const match = id.match(/\/d\/([a-zA-Z0-9-_]+)/);
            if (match) id = match[1];
        }

        const isValid = await googleSheetsService.verifySpreadsheet(id);
        if (isValid) {
            setSpreadsheetId(id);
            setMessage({ type: 'success', text: '✅ Conectado exitosamente' });
        } else {
            setMessage({ type: 'error', text: 'No se pudo acceder al spreadsheet. Verifica el ID y los permisos.' });
        }
    };

    const handleCreateNew = async () => {
        setIsCreating(true);
        setMessage(null);

        try {
            const newId = await googleSheetsService.createSpreadsheet('SAP Traceability Hub - Datos');
            setSpreadsheetId(newId);
            setInputSpreadsheetId(newId);
            setMessage({ type: 'success', text: `✅ Spreadsheet creado: ${newId}` });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsCreating(false);
        }
    };

    const handleImport = async () => {
        if (!spreadsheetId) return;

        setIsImporting(true);
        setMessage(null);

        try {
            const importedMovements = await googleSheetsService.importMovements(spreadsheetId);
            addMovements(importedMovements);
            setMessage({ type: 'success', text: `✅ ${importedMovements.length} movimientos importados` });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsImporting(false);
        }
    };

    const handleExport = async () => {
        if (!spreadsheetId) return;

        setIsExporting(true);
        setMessage(null);

        try {
            await googleSheetsService.exportMovements(spreadsheetId, movements);
            await googleSheetsService.exportInventory(spreadsheetId, inventory);
            setMessage({ type: 'success', text: '✅ Datos exportados exitosamente' });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsExporting(false);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                    <CloudOff className="text-slate-400" size={24} />
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
                        Google Sheets no conectado
                    </h3>
                </div>

                <p className="text-slate-500 mb-6">
                    Conecta tu cuenta de Google para sincronizar datos con Google Sheets y trabajar de forma colaborativa.
                </p>

                <button
                    onClick={login}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                    <Cloud size={20} />
                    Conectar con Google Sheets
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <Cloud className="text-green-500" size={24} />
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
                        Google Sheets Conectado
                    </h3>
                </div>
                <button
                    onClick={logout}
                    className="text-sm text-red-500 hover:text-red-600"
                >
                    Desconectar
                </button>
            </div>

            {/* Configurar Spreadsheet */}
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Spreadsheet ID o URL
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={inputSpreadsheetId}
                            onChange={(e) => setInputSpreadsheetId(e.target.value)}
                            placeholder="1abc...xyz o https://docs.google.com/spreadsheets/d/..."
                            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            disabled={!!spreadsheetId}
                        />
                        {!spreadsheetId && (
                            <button
                                onClick={handleConnect}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                            >
                                Conectar
                            </button>
                        )}
                    </div>
                </div>

                {!spreadsheetId && (
                    <button
                        onClick={handleCreateNew}
                        disabled={isCreating}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isCreating ? (
                            <>
                                <Loader2 className="animate-spin" size={18} />
                                Creando...
                            </>
                        ) : (
                            'Crear Nuevo Spreadsheet'
                        )}
                    </button>
                )}

                {/* Spreadsheet Conectado */}
                {spreadsheetId && (
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="text-emerald-600" size={20} />
                            <span className="font-medium text-emerald-700 dark:text-emerald-400">
                                Spreadsheet Conectado
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <code className="text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 px-2 py-1 rounded flex-1 overflow-hidden text-ellipsis">
                                {spreadsheetId}
                            </code>
                            <a
                                href={googleSheetsService.getSpreadsheetUrl(spreadsheetId)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-700"
                            >
                                <ExternalLink size={18} />
                            </a>
                        </div>
                    </div>
                )}

                {/* Acciones */}
                {spreadsheetId && (
                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <button
                            onClick={handleImport}
                            disabled={isImporting}
                            className="py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {isImporting ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} />
                                    Importando...
                                </>
                            ) : (
                                'Importar desde Sheets'
                            )}
                        </button>

                        <button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {isExporting ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} />
                                    Exportando...
                                </>
                            ) : (
                                'Exportar a Sheets'
                            )}
                        </button>
                    </div>
                )}

                {/* Mensajes */}
                {message && (
                    <div className={`p-3 rounded-lg flex items-center gap-2 ${message.type === 'success'
                            ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                        }`}>
                        {message.type === 'success' ? (
                            <CheckCircle size={18} />
                        ) : (
                            <AlertCircle size={18} />
                        )}
                        <span className="text-sm">{message.text}</span>
                    </div>
                )}
            </div>
        </div>
    );
};
