---
name: Udonge in currencies saves
description: Un archivador de bolsillos claro para ahorrar en pareja, con la bandera trans como paleta funcional.
colors:
  paper: "#F7FAFD"
  card: "#FFFFFF"
  ink: "#243447"
  muted: "#5C6E82"
  line: "#DBE6F1"
  trans-blue: "#5BCEFA"
  trans-pink: "#F5A9B8"
  blue-soft: "#EAF6FD"
  pink-soft: "#FDEDF2"
  ok: "#16765C"
  danger: "#B0303A"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-blue:
    backgroundColor: "{colors.trans-blue}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  sleeve:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "28px 20px 20px"
---

## Overview

Interfaz Operate para una pareja que ahorra por separado y en común. La metáfora es un archivador de bolsillos: cada cofre y cada meta es una funda con una lengüeta que dice quién es su dueño y una regla delgada que muestra cuánto contiene. La prioridad es el contexto: en cualquier pantalla se ve quién opera, si el cofre es personal o compartido y cuál es el saldo activo. La paleta de la bandera trans hace trabajo semántico: azul para lo propio, rosa para lo del otro / tentativo, marino para lo compartido y para la tinta.

## Colors

Fondo `paper`, superficies `card`. Azul trans `#5BCEFA` y rosa trans `#F5A9B8` se usan como lengüetas, badges, reglas de progreso y estado de fecha — nunca como texto pequeño sobre blanco. La tinta `ink` `#243447` lleva todos los textos y la acción principal. `blue-soft` y `pink-soft` son los únicos fondos acentuados permitidos. `ok` y `danger` aparecen solo en confirmaciones y rechazos de la transacción.

## Typography

Pila del sistema, sin fuentes decorativas. Un solo peso fuerte para cifras y títulos; el resto en regular. Numerales tabulares en saldos, importes y porcentajes. No se usan versalitas de adorno ni etiquetas introductorias sobre los encabezados.

## Layout

Header delgado y sticky con marca, navegación estándar y selectores de usuario y atmósfera. Bajo él, una banda de contexto con el cofre activo, su saldo, la meta opcional y los chips de monto. Tres fundas horizontales en `md:grid-cols-3`; en móvil se apilan. Las metas van en filas delgadas con su regla, no en tarjetas. Contenedor `max-w-7xl` con padding de 20px. Sin desbordamiento horizontal: la navegación se desplaza internamente y el menú de catálogos es un icono en móvil.

## Elevation & Depth

Sombra `0 10px 26px -14px rgb(36 52 71 / 0.28)`: offset real y blur suave, solo en fundas y sheets. Sin sombras de bloque ni halos de color.

## Shapes

Esquinas `6px` en controles, `10px` en paneles, `14px` en fundas. La lengüeta es un rectángulo con borde superior y laterales, pegado al borde de la funda. La regla de llenado es una sola línea redondeada de 6px de altura.

## Components

- **Sleeve**: lengüeta de color, título, cifra tabular, regla de llenado y una línea de prueba (último movimiento).
- **Buttons**: `primary` en tinta para guardar, `blue` para aportar, `outline` para retirar; todos con icono SVG dibujado.
- **Input / select**: borde `line`, foco con anillo azul, placeholder con contraste AA.
- **Chip**: monto rápido `+10`, `+20`, `+50`.
- **Banner**: confirmación en azul suave, error en rosa suave con icono de alerta; aparición en dos pasos de 90 ms.
- **Iconos**: SVG de trazo 1.75, nunca emoji ni glifos unicode.

## Do's and Don'ts

- Do mantener visible `Operando como` y el tipo de cofre antes de confirmar.
- Do mostrar el saldo del cofre activo junto al selector.
- Do usar las tres lengüetas de color como jerarquía de dueño.
- Don't añadir kickers, números de sección ni gradients de texto.
- Don't sustituir los iconos SVG por emoji ni las reglas por anillos de progreso.
- Don't mezclar cifras personales y compartidas en un solo total sin etiquetar.
