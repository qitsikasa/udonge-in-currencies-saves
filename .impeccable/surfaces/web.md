---
version: 1
slug: "web"
primary_target: "web"
related_targets: []
---

Scope: `web/` · mode Operate · audience: pareja/grupo pequeño que registra ahorro a diario; auditor académico como segunda audiencia.

Job: mover dinero y entender de un vistazo quién opera, qué cofre se usa y cuánto queda en cada meta. Action: registrar un aporte o retiro con la RPC atómica. Proof: saldo tabular junto a su último movimiento y las 3 vistas SQL. Constraints: BD, RPC y flujos intactos; español; WCAG AA; paleta de la bandera trans (azul claro, rosa, blanco).

Unresolved: Fase 3 (informe/capturas) y Fase 4 (AWS/Discord) quedan fuera de esta superficie.

## Direction contract

THESIS: Un archivador de bolsillos, no un panel de finanzas. Cada cofre y cada meta es una funda de cartón con una lengüeta que nombra al dueño y una línea fina que muestra cuánto contiene. Rechaza la cuadrícula de tarjetas idénticas y el tablero de métricas sin dueño.

OWN-WORLD: Papel blanco y tintas azul trans (#5BCEFA) y rosa trans (#F5A9B8) sobre tinta azul marino (#243447). Fichas anchas de cartón claro, lengüeta de color en la esquina, regla de llenado de un solo trazo, numerales tabulares. Tipografía del sistema, sin adornos; controles nativos. Una sola atmósfera clara y una variante mínima en blanco.

STORY: Al entrar, la pareja ve tres fundas con nombre y dueño. Sabe cuánto hay en cada una y cuál es suya. Aporta en tres toques; la funda cambia y la prueba queda debajo. El docente ve los mismos datos que Supabase.

FIRST VIEWPORT: Header delgado con marca, navegación y selectores de usuario/cofre. Una banda de contexto azul con el saldo activo y chips +10/+20/+50. Tres fundas horizontales —Tú, Tu Esposo, Nuestro— con lengüeta, cifra grande, regla de llenado y último movimiento. Al pie, dos metas en filas delgadas con su regla. La acción principal vive en la banda y en cada funda.

FORM: Archivador de bolsillos, primero en la lista ordenada de formas; seed:7ddb184c0f3e5751. La lengüeta y la regla son el movimiento característico; la navegación sigue siendo la estándar de la web.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
