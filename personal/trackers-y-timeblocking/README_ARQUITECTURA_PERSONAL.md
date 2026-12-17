# 📊 Trackers, Timeblocking y Módulos Personales (Desacoplamiento de `QZ-Hub`)

> **Ubicación:** `/mnt/d/1_jose_angel/1_GitHub/Personal/qz-personal/trackers-y-timeblocking/`

## 1. Razón de Arquitectura
`QZ-Hub` (`/mnt/d/1_jose_angel/1_GitHub/Quarz/QZ-HUB`) está destinado a convertirse en el **Cockpit Operativo de Equipo** de QUARZ Group (repertorio comercial, sorteos, despacho de campañas y tableros corporativos).

Por lo tanto, todos los módulos de **uso íntimo y personal de José Ángel** (Bio-Tracker de abstinencia/hábitos, Sprinter de 3 días, Protocolo biológico-suplementario y Timeblocking personal) tienen su **respaldo, documentación y evolución canónica** dentro de esta carpeta `trackers-y-timeblocking/`.

## 2. Inventario de Módulos Personales Respaldados (`snapshots/`)
- [`snapshots/sprinter.js`](file:///mnt/d/1_jose_angel/1_GitHub/Personal/qz-personal/trackers-y-timeblocking/snapshots/sprinter.js): Motor de Micro-Sprints de 3 días con interconexión determinista hacia Timeblocking (slots de 15 min) y Bio-Tracker (`LL`, `DEMOS`, `PCC`, `WIN`, `IK`).
- [`snapshots/protocolo-30dias.js`](file:///mnt/d/1_jose_angel/1_GitHub/Personal/qz-personal/trackers-y-timeblocking/snapshots/protocolo-30dias.js): Especificación de bloques horarios y formulación bioquímica (Shot matutino con L-Tirosina/Sal de Maras/Potasio, carga proteica, higiene circadiana).
- [`referencias-modulos-qzhub.json`](file:///mnt/d/1_jose_angel/1_GitHub/Personal/qz-personal/trackers-y-timeblocking/referencias-modulos-qzhub.json): Mapa de rutas exactas y claves de `localStorage` / Firestore donde viven los datos personales hoy para su futura extracción limpia cuando `QZ-Hub` pase a multi-usuario de equipo.
