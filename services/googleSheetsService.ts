import { RawMovement, ItemStock, MovementType } from '../types';

declare const gapi: any;

export class GoogleSheetsService {
  private accessToken: string | null = null;
  private isInitialized = false;

  async initialize(token: string) {
    this.accessToken = token;
    
    if (!this.isInitialized) {
      await new Promise<void>((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://apis.google.com/js/api.js';
        script.onload = () => {
          gapi.load('client', async () => {
            await gapi.client.init({
              discoveryDocs: ['https://sheets.googleapis.com/$discovery/rest?version=v4'],
            });
            this.isInitialized = true;
            resolve();
          });
        };
        document.body.appendChild(script);
      });
    }
    
    gapi.client.setToken({ access_token: token });
  }

  /**
   * Importar movimientos desde Google Sheets
   */
  async importMovements(spreadsheetId: string, sheetName: string = 'Movimientos'): Promise<RawMovement[]> {
    if (!this.accessToken) throw new Error('No autenticado');

    try {
      const response = await gapi.client.sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${sheetName}!A:J`,
      });

      const rows = response.result.values;
      if (!rows || rows.length === 0) return [];

      // Primera fila son los headers
      const headers = rows[0];
      const dataRows = rows.slice(1);

      return dataRows.map((row: any[]) => {
        const movement: any = {};
        headers.forEach((header: string, index: number) => {
          movement[header.toLowerCase().trim()] = row[index] || '';
        });

        return {
          date: movement.fecha || movement.date || new Date().toISOString(),
          itemCode: movement.código || movement.codigo || movement.itemcode || movement['item code'] || '',
          description: movement.descripción || movement.descripcion || movement.description || '',
          quantity: parseFloat(movement.cantidad || movement.quantity || '0'),
          type: (movement.tipo || movement.type || 'IN').toUpperCase() as MovementType,
          price: parseFloat(movement.precio || movement.price || '0'),
          warehouse: movement.almacén || movement.almacen || movement.warehouse || 'General',
          partner: movement.partner || movement.proveedor || movement.cliente || '',
          docNum: movement.docnum || movement.documento || '',
          group: movement.grupo || movement.group || 'General',
        };
      }).filter(m => m.itemCode && m.quantity > 0);
    } catch (error) {
      console.error('Error importando movimientos:', error);
      throw new Error('Error al importar datos desde Google Sheets');
    }
  }

  /**
   * Exportar movimientos a Google Sheets
   */
  async exportMovements(spreadsheetId: string, movements: RawMovement[], sheetName: string = 'Movimientos'): Promise<void> {
    if (!this.accessToken) throw new Error('No autenticado');

    try {
      // Preparar datos
      const headers = ['Fecha', 'Código', 'Descripción', 'Cantidad', 'Tipo', 'Precio', 'Almacén', 'Partner', 'DocNum', 'Grupo'];
      const rows = movements.map(m => [
        m.date,
        m.itemCode,
        m.description,
        m.quantity,
        m.type,
        m.price,
        m.warehouse,
        m.partner || '',
        m.docNum || '',
        m.group || 'General',
      ]);

      const values = [headers, ...rows];

      // Limpiar hoja existente y escribir nuevos datos
      await gapi.client.sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: `${sheetName}!A:J`,
      });

      await gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        resource: { values },
      });

      console.log(`✅ ${movements.length} movimientos exportados a Google Sheets`);
    } catch (error) {
      console.error('Error exportando movimientos:', error);
      throw new Error('Error al exportar datos a Google Sheets');
    }
  }

  /**
   * Exportar inventario a Google Sheets
   */
  async exportInventory(spreadsheetId: string, inventory: ItemStock[], sheetName: string = 'Inventario'): Promise<void> {
    if (!this.accessToken) throw new Error('No autenticado');

    try {
      const headers = [
        'Código', 'Descripción', 'Grupo', 'Total In', 'Total Out', 
        'Stock Actual', 'Coste Promedio', 'Valor Total', 'Stock Mínimo', 
        'Días Cobertura', 'Última Transacción'
      ];
      
      const rows = inventory.map(item => [
        item.itemCode,
        item.description,
        item.group,
        item.totalIn,
        item.totalOut,
        item.currentStock,
        item.avgCost,
        item.totalValue,
        item.minStock,
        item.coverageDays,
        item.lastTransactionDate,
      ]);

      const values = [headers, ...rows];

      await gapi.client.sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: `${sheetName}!A:K`,
      });

      await gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        resource: { values },
      });

      console.log(`✅ ${inventory.length} items de inventario exportados a Google Sheets`);
    } catch (error) {
      console.error('Error exportando inventario:', error);
      throw new Error('Error al exportar inventario a Google Sheets');
    }
  }

  /**
   * Crear un nuevo spreadsheet
   */
  async createSpreadsheet(title: string): Promise<string> {
    if (!this.accessToken) throw new Error('No autenticado');

    try {
      const response = await gapi.client.sheets.spreadsheets.create({
        resource: {
          properties: { title },
          sheets: [
            { properties: { title: 'Movimientos' } },
            { properties: { title: 'Inventario' } },
            { properties: { title: 'Configuración' } },
          ],
        },
      });

      const spreadsheetId = response.result.spreadsheetId;
      console.log(`✅ Spreadsheet creado: ${spreadsheetId}`);
      return spreadsheetId;
    } catch (error) {
      console.error('Error creando spreadsheet:', error);
      throw new Error('Error al crear nuevo spreadsheet');
    }
  }

  /**
   * Verificar si un spreadsheet existe y es accesible
   */
  async verifySpreadsheet(spreadsheetId: string): Promise<boolean> {
    if (!this.accessToken) return false;

    try {
      await gapi.client.sheets.spreadsheets.get({ spreadsheetId });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Obtener URL del spreadsheet
   */
  getSpreadsheetUrl(spreadsheetId: string): string {
    return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
  }
}

export const googleSheetsService = new GoogleSheetsService();
