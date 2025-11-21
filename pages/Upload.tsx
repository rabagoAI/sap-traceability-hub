import React, { useState, useCallback } from 'react';
import { Upload as UploadIcon, FileSpreadsheet, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { parseCSV, parseExcel } from '../utils/fileParser';
import { useData } from '../context/DataContext';
import { RawMovement } from '../types';

export const Upload: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  
  const { addMovements } = useData();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const processFile = async (uploadedFile: File) => {
    setError(null);
    setSuccess(null);
    setProcessing(true);

    try {
      let data: RawMovement[] = [];
      const ext = uploadedFile.name.split('.').pop()?.toLowerCase();

      if (ext === 'csv') {
        data = await parseCSV(uploadedFile);
      } else if (ext === 'xlsx' || ext === 'xls') {
        data = await parseExcel(uploadedFile);
      } else if (ext === 'pdf') {
        throw new Error("PDF parsing requires server-side processing. Please use CSV or Excel for this demo.");
      } else {
        throw new Error("Unsupported file format. Please upload .csv, .xlsx, or .xls");
      }

      if (data.length === 0) {
        throw new Error("No valid records found. Ensure your file contains 'Item Code' (or Description) and 'Quantity' columns. We support many variations (e.g., 'Articulo', 'Cant', 'In/Out').");
      }

      // Simulate a small delay for better UX
      setTimeout(() => {
        addMovements(data);
        setSuccess(`Successfully imported ${data.length} records from ${uploadedFile.name}`);
        setProcessing(false);
        setFile(null);
      }, 800);

    } catch (err: any) {
      setError(err.message || "Failed to parse file");
      setProcessing(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      processFile(droppedFile);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      processFile(selectedFile);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">Import SAP Data</h2>
        <p className="text-slate-500 max-w-lg mx-auto">
          Upload your exported documents (CSV, Excel) to update the inventory and traceability dashboard.
        </p>
      </div>

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-blue-400'
          }
        `}
      >
        <input 
          type="file" 
          id="fileInput" 
          className="hidden" 
          accept=".csv,.xlsx,.xls,.pdf"
          onChange={handleFileSelect}
        />
        
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="p-4 bg-blue-100 dark:bg-slate-700 rounded-full">
            {processing ? (
              <Loader2 className="animate-spin text-blue-600" size={40} />
            ) : (
              <UploadIcon className="text-blue-600 dark:text-blue-400" size={40} />
            )}
          </div>
          
          <div>
            <h3 className="text-xl font-semibold text-slate-700 dark:text-white mb-2">
              {processing ? 'Processing File...' : 'Drag & Drop your file here'}
            </h3>
            <p className="text-slate-400 mb-6">or <label htmlFor="fileInput" className="text-blue-500 hover:underline cursor-pointer font-medium">browse files</label></p>
            
            <div className="flex justify-center gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1"><FileText size={16}/> CSV</span>
              <span className="flex items-center gap-1"><FileSpreadsheet size={16}/> Excel (XLSX)</span>
              <span className="flex items-center gap-1 opacity-50"><FileText size={16}/> PDF (Server only)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Messages */}
      <div className="mt-8 space-y-4">
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3 text-red-700 dark:text-red-300">
            <AlertCircle size={24} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        
        {success && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center gap-3 text-emerald-700 dark:text-emerald-300 animate-fade-in">
            <CheckCircle size={24} />
            <span>{success}</span>
          </div>
        )}
      </div>

      {/* Formatting Guide */}
      <div className="mt-12 bg-slate-100 dark:bg-slate-800/50 p-6 rounded-xl text-sm">
        <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-3">Supported Columns (Flexible Matching):</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-500">
          <div>
            <p className="font-medium text-slate-600 dark:text-slate-400">Items</p>
            <ul className="list-disc pl-4 mt-1 space-y-1">
              <li>Item Code, Articulo, SKU, Code</li>
              <li>Description, Descripción, Nombre</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-slate-600 dark:text-slate-400">Movement</p>
            <ul className="list-disc pl-4 mt-1 space-y-1">
              <li>Quantity, Cantidad, Qty, Saldo</li>
              <li>Posting Date, Fecha, DocDate</li>
              <li>In/Out, Entrada/Salida, Debe/Haber</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
