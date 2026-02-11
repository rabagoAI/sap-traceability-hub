import * as XLSX from 'xlsx';
import { RawMovement, ItemStock } from '../types';

/**
 * Servicio para exportar datos a Excel
 */
export class ExcelExportService {
    /**
     * Exportar movimientos a Excel
     */
    exportMovements(movements: RawMovement[], filename: string = 'movimientos.xlsx') {
        // Preparar datos para Excel
        const data = movements.map(m => ({
            'Fecha': m.date,
            'Código': m.itemCode,
            'Descripción': m.description,
            'Cantidad': m.quantity,
            'Tipo': m.type,
            'Precio': m.price,
            'Almacén': m.warehouse,
            'Partner': m.partner || '',
            'Documento': m.docNum || '',
            'Grupo': m.group || 'General'
        }));

        // Crear workbook y worksheet
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);

        // Ajustar anchos de columna
        const colWidths = [
            { wch: 12 }, // Fecha
            { wch: 10 }, // Código
            { wch: 30 }, // Descripción
            { wch: 10 }, // Cantidad
            { wch: 6 },  // Tipo
            { wch: 10 }, // Precio
            { wch: 15 }, // Almacén
            { wch: 20 }, // Partner
            { wch: 12 }, // Documento
            { wch: 12 }  // Grupo
        ];
        ws['!cols'] = colWidths;

        // Agregar worksheet al workbook
        XLSX.utils.book_append_sheet(wb, ws, 'Movimientos');

        // Descargar archivo
        XLSX.writeFile(wb, filename);
    }

    /**
     * Exportar inventario a Excel
     */
    exportInventory(inventory: ItemStock[], filename: string = 'inventario.xlsx') {
        // Preparar datos para Excel
        const data = inventory.map(item => ({
            'Código': item.itemCode,
            'Descripción': item.description,
            'Grupo': item.group,
            'Total Entradas': item.totalIn,
            'Total Salidas': item.totalOut,
            'Stock Actual': item.currentStock,
            'Coste Promedio': item.avgCost.toFixed(2),
            'Valor Total': item.totalValue.toFixed(2),
            'Stock Mínimo': item.minStock,
            'Días Cobertura': item.coverageDays,
            'Última Transacción': item.lastTransactionDate
        }));

        // Crear workbook y worksheet
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);

        // Ajustar anchos de columna
        const colWidths = [
            { wch: 10 }, // Código
            { wch: 30 }, // Descripción
            { wch: 12 }, // Grupo
            { wch: 14 }, // Total Entradas
            { wch: 14 }, // Total Salidas
            { wch: 12 }, // Stock Actual
            { wch: 14 }, // Coste Promedio
            { wch: 12 }, // Valor Total
            { wch: 12 }, // Stock Mínimo
            { wch: 14 }, // Días Cobertura
            { wch: 16 }  // Última Transacción
        ];
        ws['!cols'] = colWidths;

        // Agregar worksheet al workbook
        XLSX.utils.book_append_sheet(wb, ws, 'Inventario');

        // Descargar archivo
        XLSX.writeFile(wb, filename);
    }

    /**
     * Exportar todo (movimientos + inventario) en un solo archivo
     */
    exportAll(movements: RawMovement[], inventory: ItemStock[], filename: string = 'sap-traceability-export.xlsx') {
        // Crear workbook
        const wb = XLSX.utils.book_new();

        // Hoja 1: Movimientos
        const movementsData = movements.map(m => ({
            'Fecha': m.date,
            'Código': m.itemCode,
            'Descripción': m.description,
            'Cantidad': m.quantity,
            'Tipo': m.type,
            'Precio': m.price,
            'Almacén': m.warehouse,
            'Partner': m.partner || '',
            'Documento': m.docNum || '',
            'Grupo': m.group || 'General'
        }));
        const wsMovements = XLSX.utils.json_to_sheet(movementsData);
        wsMovements['!cols'] = [
            { wch: 12 }, { wch: 10 }, { wch: 30 }, { wch: 10 }, { wch: 6 },
            { wch: 10 }, { wch: 15 }, { wch: 20 }, { wch: 12 }, { wch: 12 }
        ];
        XLSX.utils.book_append_sheet(wb, wsMovements, 'Movimientos');

        // Hoja 2: Inventario
        const inventoryData = inventory.map(item => ({
            'Código': item.itemCode,
            'Descripción': item.description,
            'Grupo': item.group,
            'Total Entradas': item.totalIn,
            'Total Salidas': item.totalOut,
            'Stock Actual': item.currentStock,
            'Coste Promedio': item.avgCost.toFixed(2),
            'Valor Total': item.totalValue.toFixed(2),
            'Stock Mínimo': item.minStock,
            'Días Cobertura': item.coverageDays,
            'Última Transacción': item.lastTransactionDate
        }));
        const wsInventory = XLSX.utils.json_to_sheet(inventoryData);
        wsInventory['!cols'] = [
            { wch: 10 }, { wch: 30 }, { wch: 12 }, { wch: 14 }, { wch: 14 },
            { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 16 }
        ];
        XLSX.utils.book_append_sheet(wb, wsInventory, 'Inventario');

        // Descargar archivo
        XLSX.writeFile(wb, filename);
    }
}

export const excelExportService = new ExcelExportService();
