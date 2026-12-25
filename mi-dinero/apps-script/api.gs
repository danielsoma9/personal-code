// =====================================================================
// Mi dinero 2.0 · API para el dashboard de GitHub
// Este archivo solo LEE tu hoja y entrega los números en formato JSON.
// Todos los cálculos viven en la pestaña "dashboard 2.0".
// =====================================================================

// 1) Cambia esta clave. Es la que escribirás UNA vez en tu iPhone.
const MD2_KEY = 'CAMBIA-ESTA-CLAVE';

const MD2_SHEET_ID = '1S-w-NrU3yi9e-XQBFxyGd0wIDfdve_c28YUDyFAQ4pk';

// Este proyecto solo sirve la API. Tu dashboard viejo sigue en su propio proyecto.
function doGet(e) {
  const p = (e && e.parameter) || {};
  return md2_api_(p);
}

function md2_api_(p) {
  if (p.k !== MD2_KEY) return md2_json_({ error: 'clave' });
  try {
    return md2_json_(md2_datos_());
  } catch (err) {
    return md2_json_({ error: String(err) });
  }
}

function md2_json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function md2_datos_() {
  const ss = SpreadsheetApp.openById(MD2_SHEET_ID);
  const tz = ss.getSpreadsheetTimeZone();
  const fmt = x => (md2_esFecha_(x) ? Utilities.formatDate(x, tz, 'yyyy-MM-dd') : x);
  const num = x => (typeof x === 'number' ? x : Number(x) || 0);

  // ---------- Pestaña "dashboard 2.0", columna B (filas fijas) ----------
  const d = ss.getSheetByName('dashboard 2.0');
  const B = d.getRange('B1:B88').getValues().map(r => r[0]);
  const v = fila => B[fila - 1];

  const inicio = v(2);   // Inicio periodo (Date)
  const corteSalario = v(32); // Corte que paga el salario (Date)

  const datos = {
    actualizado: Utilities.formatDate(new Date(), tz, "yyyy-MM-dd'T'HH:mm"),
    hoy: Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'),
    presupuesto: {
      inicio: fmt(v(2)), proxSalario: fmt(v(3)), dias: num(v(4)), salario: num(v(5)),
      msi: num(v(6)), fijos: num(v(7)), comprometido: num(v(8)), ahorroNU: num(v(9)),
      disponible: num(v(10)), gastado: num(v(11)), teQueda: num(v(12)),
      pctGastado: num(v(13)), porDia: num(v(14))
    },
    tdc: {
      corte: fmt(v(17)), inicio: fmt(v(18)), dias: num(v(19)), limite: fmt(v(20)),
      compras: num(v(21)), msi: num(v(22)), fijos: num(v(23)), saldo: num(v(24)),
      apartados: num(v(25)), teCuesta: num(v(26))
    },
    msi: { corte: fmt(v(32)), activos: num(v(33)), pendientes: num(v(34)), total: num(v(35)) },
    fijos: { activos: num(v(38)), inactivos: num(v(39)), tdc: num(v(40)), tdd: num(v(41)), total: num(v(42)) },
    nu: {
      capital: num(v(45)), total: num(v(46)), cambio: num(v(47)), entro: num(v(48)),
      salio: num(v(49)), neto: num(v(50)), tasa: num(v(51)), colchon: num(v(52))
    },
    ingresos: {
      total: num(v(58)), depositos: num(v(59)), salario: num(v(60)), extras: num(v(61)),
      pctSalario: num(v(62)), extrasNU: num(v(63)), extrasTDD: num(v(64)), cubren: num(v(65)),
      cada100: [num(v(66)), num(v(67)), num(v(68)), num(v(69))]
    }
  };

  // ---------- Cierre proyectado (filas 71-77) y periodo anterior (filas 79-88) ----------
  const vacio = x => x === '' || x === null || x === undefined;
  datos.cierre = vacio(v(72)) ? null : {
    transcurridos: num(v(72)), porDia: num(v(73)), esperado: num(v(74)),
    sobra: num(v(75)), extrasTDD: num(v(76)), aNU: num(v(77))
  };
  // Acepta la fecha aunque la celda no tenga formato de fecha (Sheets la entrega como número)
  const fecha = x => (typeof x === 'number' ? new Date(Date.UTC(1899, 11, 30 + x)).toISOString().slice(0, 10) : fmt(x));
  datos.anterior = md2_esFecha_(v(80)) || typeof v(80) === 'number' ? {
    inicio: fecha(v(80)), hasta: fecha(v(81)), ingresos: num(v(82)), gastado: num(v(83)),
    aNU: num(v(84)), tasa: num(v(85)),
    cambioIngresos: vacio(v(86)) ? null : num(v(86)),
    cambioGastado: vacio(v(87)) ? null : num(v(87)),
    cambioAhorro: vacio(v(88)) ? null : num(v(88))
  } : null;

  // ---------- Tablas por categoría (se leen hasta la fila "Total") ----------
  datos.gastoCategorias = md2_tabla_(d.getRange('D3:H40').getValues())
    .map(r => ({ cat: r[0], variable: num(r[1]), msi: num(r[2]), fijos: num(r[3]), total: num(r[4]) }));
  datos.ingresoCategorias = md2_tabla_(d.getRange('J3:L40').getValues())
    .map(r => ({ cat: r[0], monto: num(r[1]), depositos: num(r[2]) }));

  // ---------- Lista de MSI del salario (mismo filtro que B33 y B35) ----------
  const msiRows = ss.getSheetByName('MSI').getDataRange().getValues().slice(1);
  datos.msiLista = msiRows
    .filter(r => r[1] && md2_esFecha_(r[6]) && md2_esFecha_(r[11]) && r[6] <= corteSalario && r[11] >= corteSalario)
    .map(r => {
      const pago = (corteSalario.getFullYear() - r[6].getFullYear()) * 12 + (corteSalario.getMonth() - r[6].getMonth()) + 1;
      return { articulo: r[1], mensualidad: num(r[3]), pago: pago, de: num(r[4]), tarjeta: r[12] };
    })
    .sort((a, b) => b.mensualidad - a.mensualidad);

  // MSI pendientes (mismo filtro que B34): todavía no empiezan a cobrarse
  datos.msiPendientes = msiRows
    .filter(r => r[1] && md2_esFecha_(r[6]) && r[6] > corteSalario)
    .map(r => ({ articulo: r[1], mensualidad: num(r[3]), de: num(r[4]), primerCargo: fmt(r[6]), tarjeta: r[12] }))
    .sort((a, b) => (a.primerCargo < b.primerCargo ? -1 : 1));

  // ---------- Lista de gastos fijos activos ----------
  const gfRows = ss.getSheetByName('gastos fijos').getDataRange().getValues().slice(1);
  datos.fijosLista = gfRows
    .filter(r => r[0] && r[3] === 'Activo')
    .map(r => ({
      concepto: r[0], monto: num(r[1]), tarjeta: r[2], frecuencia: r[5],
      mensual: r[5] === 'Anual' ? num(r[1]) / 12 : num(r[1]),
      cobro: fmt(r[6])
    }))
    .sort((a, b) => b.mensual - a.mensual);

  // ---------- Datos para las gráficas (solo se agrupan, no se calculan totales) ----------
  const reg = ss.getSheetByName('registro').getDataRange().getValues().slice(1)
    .filter(r => md2_esFecha_(r[0]) && typeof r[5] === 'number');

  // Gasto por día del periodo (Gasto TDD/TDC suma, Apartado TDC resta) — igual que B11
  const porDia = {};
  reg.forEach(r => {
    if (r[0] < inicio) return;
    let m = 0;
    if (r[1] === 'Gasto' && r[2] !== 'NU') m = r[5];
    else if (r[1] === 'Apartado TDC') m = -r[5];
    else return;
    const k = fmt(r[0]);
    porDia[k] = (porDia[k] || 0) + m;
  });
  datos.gastoDiario = Object.keys(porDia).sort().map(k => ({ fecha: k, monto: porDia[k] }));

  // Historial del saldo de NU — igual que B46
  let saldo = num(v(45));
  const nuHist = [{ fecha: null, saldo: saldo }];
  reg.filter(r => r[2] === 'NU' && (r[1] === 'Ingreso' || r[1] === 'Gasto'))
    .sort((a, b) => a[0] - b[0])
    .forEach(r => {
      saldo += r[1] === 'Ingreso' ? r[5] : -r[5];
      const k = fmt(r[0]);
      const last = nuHist[nuHist.length - 1];
      if (last.fecha === k) last.saldo = saldo; else nuHist.push({ fecha: k, saldo: saldo });
    });
  datos.nuHistorial = nuHist;

  return datos;
}

// En Apps Script, la revisión normal de fechas falla con las que vienen de Sheets; esta sí las reconoce
function md2_esFecha_(x) {
  return Object.prototype.toString.call(x) === '[object Date]' && !isNaN(x.getTime());
}

// Devuelve las filas de una tabla hasta la fila que dice "Total"
function md2_tabla_(rows) {
  const out = [];
  for (const r of rows) {
    const nombre = String(r[0]).trim();
    if (!nombre || nombre.toLowerCase() === 'total') break;
    out.push(r);
  }
  return out;
}
