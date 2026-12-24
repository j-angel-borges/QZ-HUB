# Regla de Estándar UI — Alineación Central Obligatoria de Tarjetas (QZ-HUB)

> **Alcance:** Obligatorio en **todas** las sesiones futuras de desarrollo o creación de nuevas tarjetas/secciones en `QZ-HUB` (tanto en el mapa rizomático inicial como en cualquier sección interna).

---

## 1. Estándar de Alineación Central para Tarjetas (Zero Left-Orphan)

Cada vez que se creen nuevas tarjetas o secciones con múltiples tarjetas en `QZ-HUB`:

1. **Alineación Central Estricta:** Todos los contenedores de tarjetas **DEBEN** centrar horizontalmente tanto las filas completas como las filas incompletas (tarjetas huérfanas, ej. 4ta tarjeta en una fila de 3).
2. **Patrón CSS Obligatorio:** Usar **Flexbox con wrap centrado** en lugar de `display: grid` con columnas fijas que empujan las tarjetas sobrantes hacia la izquierda:
   ```css
   .mi-contenedor-tarjetas {
     display: flex;
     flex-wrap: wrap;
     justify-content: center;
     align-items: stretch;
     gap: 14px;
   }

   .mi-contenedor-tarjetas > * {
     flex: 0 1 calc((100% - 28px) / 3);
     min-width: 240px;
     max-width: 100%;
     box-sizing: border-box;
   }
   ```
   En pantallas estrechas (`<= 820px`), las tarjetas colapsan a `flex: 1 1 100%` centradas en 1 columna.
3. **Secciones cubiertas por este estándar:**
   - Mapa Rizomático (`#home` y popup 80%): ramas expandidas de **QUARZ** (`.rhizome-children.is-open`) y **Zentry** (`.zentry-subbranch` y `.zentry-group-pill`).
   - Secciones internas: `.demobook-grid`, `.ia-cards-grid`, `.color-swatch-grid`, `.tools-page-grid`, `.keep-cards-grid`, `.prizes-grid`, `.addons-grid`, `.gift-timeline-grid`, `.sorteo-whoto-grid`, y cualquier nueva vista con tarjetas.

---

## 2. Conectores del Mapa Rizomático (Puntos Terminales)

- Las líneas SVG que nacen desde un nodo expandido (`QUARZ` o `Zentry`) hacia sus tarjetas/sub-ramas deben salir desde el borde inferior central del nodo padre y terminar exactamente en el **borde superior central** de cada tarjeta/píldora con un **punto terminal** (`<circle>` + halo en `#rhizome-dots-layer`).

---

## 3. Cero Flash de Pantalla Oculta al Entrar (Boot Guard)

- `index.html` debe mantener ocultos por defecto `#page-banner`, `.workspace-header` y `#properties-block`, y conservar el guard `#qz-boot-guard` (`html:not(.qz-app-ready) #app`) hasta que `handleRouting()` finalice el primer render en `src/main.js`.
