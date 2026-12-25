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

- **Los cálculos viven en sheets**, en la pestaña `dashboard 2.0`. El código solo lee y muestra.


## Historial

| Versión | Fecha | Cambios |
|---|---|---|
| v1.0 | dic 2026 | Primera versión: Gastos (te queda, ritmo/categoría, comprometido con MSI activas y pendientes, próximo corte TDC) e Ingresos (categorías, extras, de cada $100, NU) |
