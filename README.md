# Mi dinero

Dashboard personal de finanzas (iPhone-first) alimentado por la hoja de Google Sheets **"mi dinero V1"**.

🔗 **https://danielsoma9.github.io/personal-code/mi-dinero/**

## Cómo funciona

```
Atajo iPhone ──► registro (Google Sheets) ──► pestaña "dashboard 2.0" (fórmulas)
                                                        │
                              apps-script/api.gs ◄──────┘  (solo lee y entrega JSON con clave)
                                        │
                              index.html (GitHub Pages) ──► iPhone
```

- **Los cálculos viven en la hoja**, en la pestaña `dashboard 2.0`. El código solo lee y muestra.
- **`index.html`** es el dashboard que publica GitHub Pages.
- **`apps-script/api.gs`** es una copia de respaldo del código del proyecto de Apps Script "Mi dinero API".

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html` | Dashboard (pestañas Gastos e Ingresos) |
| `apps-script/api.gs` | API de Apps Script (copia de respaldo) |
| `README.md` | Este archivo |

## Reglas

- **Nunca subas la clave real.** En `apps-script/api.gs` la línea de la clave se queda como `CAMBIA-ESTA-CLAVE`. La clave real solo vive en Apps Script.
- Si cambias `api.gs` en Apps Script: **Implementar → Administrar implementaciones → ✏️ → Nueva versión** (la URL no cambia) y copia el código aquí también.
- Si cambias `index.html`: Commit + Sync Changes y GitHub Pages se actualiza en 1–2 minutos.
- No muevas las filas de `dashboard 2.0`: `api.gs` las lee por número de fila (B1:B69), y las tablas de categorías por columnas D–H y J–L.

## Historial

| Versión | Fecha | Cambios |
|---|---|---|
| v1.0 | dic 2026 | Primera versión: Gastos (te queda, ritmo/categoría, comprometido con MSI activas y pendientes, próximo corte TDC) e Ingresos (categorías, extras, de cada $100, NU) |
