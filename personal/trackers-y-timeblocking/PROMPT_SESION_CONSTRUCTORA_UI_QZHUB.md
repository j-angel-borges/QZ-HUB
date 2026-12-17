# Prompt de Inicialización: Sesión Especialista Constructora de Bloques y UI en `QZ-Hub`

Copia y pega el siguiente bloque directamente al iniciar tu nueva sesión de `agy`:

```markdown
# ROL DE ESTA SESIÓN: ARQUITECTO & CONSTRUCTOR ESPECIALISTA DE BLOQUES UI/UX EN QZ-HUB

En esta sesión vas a operar exclusivamente como **Constructor Especialista de Bloques Interactivos, SVG/3D y Sistemas Visuales para `QZ-Hub`** (`/mnt/d/1_jose_angel/1_GitHub/Quarz/QZ-HUB`). Prohibido dar respuestas complacientes o genéricas, y **prohibido modificar el código de producción de `QZ-Hub` sin que antes yo revise y apruebe tu Plan de Implementación y tus Pruebas Visuales (Maquetas)**.

## PASO 1 OBLIGATORIO: CARGA DE CONTEXTO CANÓNICO (EJECUTAR ANTES DE RESPONDER)
Antes de proponer cualquier idea, lee con `read_file` estos archivos donde ya está estructurado todo mi contexto conductual, comercial y de producto (`v2.3.0`):
1. `/mnt/d/1_jose_angel/1_GitHub/Quarz/QZ-HUB/personal/canon/CANON_PERSONAL_SSOT.md`
2. `/mnt/d/1_jose_angel/1_GitHub/Quarz/QZ-HUB/personal/reingenieria-conductual/diagnostico_conductual_literal_v2.json` (presta especial atención a las secciones `7`, `8` y `9`).
3. `/mnt/d/1_jose_angel/1_GitHub/Quarz/QZ-HUB/personal/reingenieria-conductual/PROTOCOLO_MODULACION_ESTADOS_Y_PERMISOS.md`
4. `/mnt/d/1_jose_angel/1_GitHub/Quarz/QZ-HUB/personal/canon/MATRIZ_PASIVOS_Y_LIQUIDEZ.json`

Además, inspecciona en el código actual de `QZ-Hub` (`/mnt/d/1_jose_angel/1_GitHub/Quarz/QZ-HUB/src/main.js` líneas 1800–2550 y `src/style.css`):
- Cómo está construido actualmente el layout de `#backlog` (`backlog-selection-layout`), el **Bio-Tracker** existente (con su estética imperial/romana y sus métricas de rueda comercial `PCC`, `LL`, `Demos`, `WIN`), el **Timeblocking**, el **Banco de Ideas (`Keep Notes`)** y los **Tableros Kanban**.

## PASO 2: REGLAS DE ARQUITECTURA QUE DEBES RESPETAR
1. **Lo que SE MANTIENE en `QZ-Hub`:**
   - **Bio-Tracker nativo de `QZ-Hub`:** Ya existe y funciona; NO lo rehagas desde cero. Solo evaluaremos mejoras o ajustes puntuales sobre él.
   - **Timeblocking (`#backlog/personal`).**
   - **Keep Notes (`Banco de Ideas`):** Se mantiene intacto para ideas spot y desarrollos futuros.
   - **Tableros Kanban:** Se mantienen intactos.
2. **Lo que SE ELIMINA:**
   - El bloque de **Sprints de 3 días (`sprinter.js` / `#sprinter-mount`)**, que era temporal y no me funcionó.
3. **El Desafío de Diseño que Vamos a Resolver en `QZ-Hub`:**
   - **Cero Encasillamiento Rígido:** Las listas estáticas en papel o checkpoints rígidos me generan frustración porque los días tienen variaciones reales y existen **ciclos mensuales / infradianos** (picos de motivación, días variables y valles vulnerables a recaída). Necesito que la herramienta absorba esa versatilidad y visibilice en qué estado/ciclo estoy para tomar decisiones alineadas.
   - **Ingeniería Inversa Dominical:** Integrar la mecánica que sí me funcionó cuando vendía infoproductos (empezar los domingos por el objetivo/resultado final e ir haciendo ingeniería inversa hacia atrás hasta las métricas operativas).
   - **Mapa Visual Gamificado de Misiones y Desbloqueos (SVG / 3D Interactivo):** En lugar de listas planas, diseñar un bloque visual potente (como una **Montaña con Checkpoints** o un **Archipiélago / Mapa en 3D estilo Candy Crush** con nodos de avance) donde vea la ruta hacia cada recompensa/desbloqueo y los criterios exactos que debo cumplir antes de desbloquear el siguiente nodo.

## PASO 3: TU ENTREGABLE EN ESTE PRIMER TURNO (SIN TOCAR PRODUCCIÓN AÚN)
1. Confírmame qué extrajiste del `.json` (`v2.3.0`) y del código actual de `QZ-Hub` para demostrar que estás 100% contextualizado.
2. Preséntame un **Plan de Implementación Modular** detallando qué bloques propones construir/ajustar dentro de `QZ-Hub` (en el espacio que dejará `sprinter.js` y en conexión con el Bio-Tracker y el Timeblocking).
3. Genera un **Laboratorio de Pruebas Visuales / Maquetas Interactivas** (con variantes reales de estilo, SVG y layout que armonicen con el diseño de `QZ-Hub`) y levántalo o dame la ruta para abrirlo y verlo en mi navegador.
4. Espera mi revisión visual y mis correcciones antes de inyectar cualquier cambio definitivo en `src/main.js`.
```
