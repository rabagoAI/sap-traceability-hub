
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { RawMovement, MovementType } from '../types';

// Diccionario ampliado de alias para detectar columnas en español e inglés
const ALIASES = {
  itemCode: [
    'itemcode', 'item no.', 'item number', 'código', 'codigo', 'cod.', 'artículo', 'articulo', 
    'ref', 'referencia', 'material', 'product id', 'sku', 'número de artículo', 'id'
  ],
  description: [
    'description', 'descripción', 'descripcion', 'item name', 'nombre', 'nombre del artículo', 
    'concepto', 'detalle', 'product name', 'texto breve de material'
  ],
  date: [
    'date', 'posting date', 'doc. date', 'document date', 'fecha', 'fecha de contabilización', 
    'fecha con.', 'f. cont.', 'fecha documento', 'día', 'dia', 'time'
  ],
  quantity: [
    'quantity', 'qty', 'qty.', 'cantidad', 'cant.', 'unidades', 'units', 'base unit', 
    'inventory', 'saldo', 'balance', 'stock'
  ],
  price: [
    'price', 'price/unit', 'cost', 'unit cost', 'costo', 'coste', 'precio', 'precio por unidad', 
    'valor', 'importe', 'amount', 'pvp'
  ],
  warehouse: [
    'warehouse', 'whs', 'almacén', 'almacen', 'bodega', 'depósito', 'location', 'site', 'centro'
  ],
  type: [
    'type', 'doc. type', 'document type', 'tipo', 'clase', 'tipo de documento', 'movimiento', 'operación'
  ],
  // Columnas específicas para debe/haber o entrada/salida separadas
  inQty: ['in', 'entrada', 'entradas', 'receipt', 'ingreso', 'ingresos', 'debe', 'compras'],
  outQty: ['out', 'salida', 'salidas', 'issue', 'egreso', 'egresos', 'haber', 'ventas', 'consumo']
};

// Normaliza el texto del encabezado para compararlo
const normalizeHeader = (header: string): string => {
  if (!header) return '';
  return String(header).trim().toLowerCase()
    .replace(/[^a-z0-9áéíóúñ]/g, ' ') // Reemplazar caracteres especiales por espacios
    .replace(/\s+/g, ' ') // Unificar espacios
    .trim();
};

// Detecta formato numérico (1.000,00 vs 1,000.00)
const parseNumber = (val: any): number => {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return val;

  const str = String(val).trim();
  
  // Detectar si es formato europeo (coma decimal, punto miles)
  // Lógica: Si tiene coma y punto, miramos cuál está al final.
  // Si solo tiene coma, asumimos que es decimal (común en ES).
  
  const lastDot = str.lastIndexOf('.');
  const lastComma = str.lastIndexOf(',');

  let cleanStr = str.replace(/[^0-9.,-]/g, ''); // Quitar monedas y letras

  if (lastComma > lastDot && lastDot > -1) {
    // Caso: 1.234,56 (EU) -> quitar puntos, cambiar coma por punto
    cleanStr = cleanStr.replace(/\./g, '').replace(',', '.');
  } else if (lastComma > -1 && lastDot === -1) {
    // Caso: 1234,56 (EU simple) -> cambiar coma por punto
    cleanStr = cleanStr.replace(',', '.');
  } else {
    // Caso: 1,234.56 (US) o 1234.56 -> quitar comas
    cleanStr = cleanStr.replace(/,/g, '');
  }

  const result = parseFloat(cleanStr);
  return isNaN(result) ? 0 : result;
};

const findColumnValue = (row: any, normalizedRowKeys: Record<string, string>, aliases: string[]): any => {
  // 1. Búsqueda exacta o contenida en los alias
  for (const alias of aliases) {
    // Buscar keys que contengan la palabra clave (ej: "Cantidad (Base)" contiene "cantidad")
    const foundKey = Object.keys(normalizedRowKeys).find(key => key.includes(alias));
    if (foundKey) {
      return row[normalizedRowKeys[foundKey]];
    }
  }
  return undefined;
};

const transformRow = (row: any): RawMovement | null => {
  const rowKeys = Object.keys(row);
  // Crear mapa de keys normalizadas -> keys originales
  const normalizedKeysMap: Record<string, string> = {};
  rowKeys.forEach(k => {
    normalizedKeysMap[normalizeHeader(k)] = k;
  });

  // 1. Identificar Artículo (Obligatorio)
  let itemCode = findColumnValue(row, normalizedKeysMap, ALIASES.itemCode);
  let description = findColumnValue(row, normalizedKeysMap, ALIASES.description);

  // Fallback: Si no hay código pero hay descripción, usar descripción como ID
  if (!itemCode && description) itemCode = description;
  if (!itemCode) return null; // Fila inválida sin identificador

  // 2. Identificar Cantidad (Obligatorio)
  let qty = 0;
  let type = MovementType.IN;

  // Buscar columna única de cantidad
  const rawQty = findColumnValue(row, normalizedKeysMap, ALIASES.quantity);
  
  if (rawQty !== undefined && rawQty !== '') {
    qty = parseNumber(rawQty);
    
    // Determinar tipo basado en signo o columna de tipo
    if (qty < 0) {
      type = MovementType.OUT;
      qty = Math.abs(qty);
    } else {
      const typeStr = String(findColumnValue(row, normalizedKeysMap, ALIASES.type) || '').toLowerCase();
      // Palabras clave que indican salida
      if (['out', 'salida', 'factura', 'invoice', 'delivery', 'entrega', 'venta', 'baja'].some(t => typeStr.includes(t))) {
        type = MovementType.OUT;
      }
    }
  } else {
    // Buscar columnas separadas (Entradas / Salidas)
    const inVal = parseNumber(findColumnValue(row, normalizedKeysMap, ALIASES.inQty));
    const outVal = parseNumber(findColumnValue(row, normalizedKeysMap, ALIASES.outQty));
    
    if (inVal > 0) {
      qty = inVal;
      type = MovementType.IN;
    } else if (outVal > 0) {
      qty = outVal;
      type = MovementType.OUT;
    } else {
      return null; // Sin datos de movimiento
    }
  }

  // 3. Fecha
  let dateVal = findColumnValue(row, normalizedKeysMap, ALIASES.date);
  // Normalizar fecha simple a ISO string si es posible
  if (!dateVal) dateVal = new Date().toISOString();

  // 4. Precio
  const price = parseNumber(findColumnValue(row, normalizedKeysMap, ALIASES.price));

  return {
    itemCode: String(itemCode).trim(),
    description: String(description || itemCode).trim(), // Si no hay desc, usar código
    date: String(dateVal),
    quantity: qty,
    type: type,
    price: price,
    warehouse: String(findColumnValue(row, normalizedKeysMap, ALIASES.warehouse) || 'General'),
    partner: String(findColumnValue(row, normalizedKeysMap, ['partner', 'proveedor', 'cliente', 'cardname', 'name']) || ''),
    docNum: String(findColumnValue(row, normalizedKeysMap, ['doc', 'number', 'numero', 'referencia']) || ''),
    group: String(findColumnValue(row, normalizedKeysMap, ['group', 'grupo', 'familia']) || 'General')
  };
};

export const parseCSV = (file: File): Promise<RawMovement[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim(), // Limpiar espacios en headers
      complete: (results) => {
        const movements = results.data
          .map((row: any) => transformRow(row))
          .filter((r): r is RawMovement => r !== null);
        
        resolve(movements);
      },
      error: (err) => reject(err)
    });
  });
};

export const parseExcel = (file: File): Promise<RawMovement[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheet];
        
        // Convertir a JSON tratando todo como texto inicialmente para evitar conversiones erróneas de fecha automática
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        
        const movements = jsonData
          .map((row: any) => transformRow(row))
          .filter((r): r is RawMovement => r !== null);
          
        resolve(movements);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};
