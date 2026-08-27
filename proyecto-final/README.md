# 💬 Caja de Comentarios — Proyecto Final

**DEV.F - Módulo I: Proyecto Final (Introducción al DOM)**

Una caja de comentarios interactiva donde los usuarios escriben, califican, editan, dan "me gusta" y eliminan comentarios que se muestran dinámicamente en la página. Proyecto para demostrar el dominio de **manipulación del DOM** y **manejo de eventos**.

## 🌐 Demo en vivo

👉 [Ver en GitHub Pages](https://don-riko.github.io/ModuloI_Proyecto-final/)

## 🎯 Esencia del proyecto (requisitos)

- ✅ Formulario con un campo de texto para el comentario y un botón para agregarlo.
- ✅ Al hacer clic, el comentario aparece en la página **debajo del formulario** (DOM).
- ✅ Cada comentario muestra su **fecha y hora** de publicación.
- ✅ Botón para **eliminar** comentarios.

## ✨ Extras (proyecto final)

- ✏️ **Editar** comentarios en línea (con marca "editado")
- ❤️ **Likes / me gusta** con contador
- ⭐ **Calificación con estrellas** (rating de 1 a 5)
- 🔍 **Búsqueda** en tiempo real (por texto o autor)
- 🧮 **Filtro** por calificación (5★, 4+, 3+, sin calificar)
- ↕️ **Ordenamiento** (recientes, antiguos, más gustados, mejor calificados)
- 🌗 **Tema claro / oscuro** persistente
- ✅ **Validación** (no se permiten comentarios vacíos) + **contador de caracteres** (máx. 280)
- 👤 Nombre de autor opcional con **avatar de inicial**
- 💾 **Persistencia con `localStorage`** (sobreviven a recargas)
- ⌨️ Atajos: **Ctrl/Cmd + Enter** para enviar/guardar, **Esc** para cancelar edición
- 🎨 Diseño responsive con animaciones y datos dummy iniciales

## 📂 Estructura de archivos

```
proyecto-final/
├── index.html        # Estructura: formulario + toolbar + lista + <template>
├── css/
│   └── styles.css    # Temas claro/oscuro, estrellas, tarjetas y responsividad
└── js/
    └── app.js        # Lógica del DOM: CRUD, likes, rating, búsqueda/filtro/orden, tema
```

## 🧠 Conceptos del DOM practicados

- Selección de elementos (`getElementById`, `querySelector`)
- Manejo de eventos (`submit`, `click`, `input`, `change`, `keydown`, `mouseenter`)
- Clonación de nodos con `<template>` + `cloneNode`
- Creación, **edición** y eliminación dinámica de elementos
- Modificación de contenido y **clases** (temas, likes, estados)
- `preventDefault` para evitar el envío por defecto del formulario

## ▶️ Cómo ejecutar

Abre `index.html` en tu navegador o visita la [demo en GitHub Pages](https://don-riko.github.io/ModuloI_Proyecto-final/).

## 🙏 Referencias

Basado en los proyectos previos del módulo: la caja de comentarios de *Intro al DOM* y la estructura de *Objetos en JavaScript*.
