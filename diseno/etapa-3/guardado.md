# Hilván · Datos del taller

**Etapa 3 · Guardado aprobado e implementado.** Las vistas de ejemplo son ilustrativas. La ficha real se abre desde Revisar en Hilván.

[Recorrer las vistas de ejemplo](ficha-taller.html) · [Volver al plan](../implementacion.md)

## Cómo usar la ficha

1. Abrí **Revisar → Ficha técnica**. A la izquierda elegís una pieza. El centro identifica el borde entre dos puntos y el panel derecho reúne los campos. **Próximo pendiente** lleva al primer dato que falta, incluida una excepción por borde.
2. Escribí la cantidad de corte, el sentido del hilo y los piquetes con su posición. En «Delantero x2» podés elegir **Usar 2** o escribir otra cantidad. El nombre nunca completa la cantidad por sí solo. Si ya hay un valor manual, se conserva. El mismo criterio vale para x4.
3. Elegí un borde o todos. Dejá vacío el margen si todavía no lo sabés. Escribí **0** para indicar expresamente que el borde no lleva margen. **Copiar a los pendientes** solo rellena los vacíos. **Deshacer relleno** recupera los valores anteriores. Asignar un margen a todos los bordes es una acción distinta y reemplaza los valores de la pieza, como hoy.
4. Elegí **Guardar** en la cabecera o usá Ctrl+S. Podés guardar una ficha incompleta y seguir otro día. Al volver a la mesa, los cambios pendientes siguen en la misma edición. Cerrar la ficha no escribe nada en disco.
5. Al reabrir, Hilván comprueba el molde antes de asociar los datos. **Vista previa** reúne los datos para imprimir o guardar un PDF sin foto, con el informe, las verificaciones y los créditos actuales. Los márgenes son anotaciones. No se suman al dibujo.

## Ejemplo de guardado

La campera del catálogo y las capturas 08/08–09 tienen siete piezas y 181 bordes. El delantero de la capa 1 mide 30,20 × 72,40 cm y tiene 42 bordes. Los valores ingresados a continuación ilustran una sesión ficticia, sin indicar cómo cortar la prenda.

| Momento | Qué cambió | Piezas pendientes | Bordes sin informar |
| --- | --- | ---: | ---: |
| Abrir el proyecto anterior | Todos los datos vacíos | 7 de 7 | 181 |
| Editar el delantero | Confirmar 2, hilo vertical, un piquete en el borde 2. Margen 0 en el borde 1 y 0,75 cm en el borde 9 | 7 de 7 | 179 |
| Completar los 40 bordes vacíos | Conservar el borde 1 en 0 y completar los bordes 2 a 42 con 0,75 cm | 6 de 7 | 139 |
| Guardar y reabrir la misma edición | Recuperar los valores y reconstruir los pendientes | 6 de 7 | 139 |

## Qué se guarda en el archivo

El proyecto conserva su identificador de formato y admite un bloque opcional `taller` de versión 1. Cuando no hay datos de taller ni registros pendientes de revisión, se omite el bloque. Abrir un proyecto anterior no lo modifica.

Ejemplo del bloque **antes del relleno**. La huella es ilustrativa. No es un archivo para importar.

```json
{
  "taller": {
    "version": 1,
    "piezas": [
      {
        "pieza": "Pieza 1",
        "rotulo": "Delantero x2",
        "capa": "1",
        "escalaMmPorUnidad": 2.314985243902439,
        "huellaContorno": "<huella de los nodos ordenados y sus curvas>",
        "bordes": 42,
        "cantidadCorte": 2,
        "hilo": "Vertical",
        "piquetes": "Uno en el borde 2",
        "margenesMm": { "1": 0, "9": 7.5 }
      }
    ]
  }
}
```

- El mapa utiliza números de borde desde 1. El último vuelve al punto 1. Un borde ausente queda pendiente. Cero es un dato y no se reemplaza al rellenar. La vista respeta la unidad global. El archivo mantiene milímetros sin redondear al valor mostrado. Alternar cm y mm no recalibra ni ensucia el proyecto.
- Cantidad ausente o nula significa pendiente. Se conserva la validación de entero positivo de hasta cinco cifras, hilo hasta 120 caracteres, piquetes hasta 180 y márgenes finitos no negativos. Los campos de texto se leen como texto plano. Un valor inválido queda marcado para corregirlo o vaciarlo antes de guardar. Una ausencia válida se puede guardar.
- Solo se almacena lo ingresado y su referencia. No se copian la foto, el contorno completo, el resumen de pendientes, los criterios temporales de revisión ni las preferencias visuales dentro de `taller`. No se envía la ficha a una IA ni se modifica la base de Biblioteca.
- Los DXF y SVG de salida siguen llevando contornos. La ficha PDF es una salida de lectura. Ninguna de esas salidas reemplaza el proyecto editable.

## Qué pasa si algo cambia

| Caso | Resultado |
| --- | --- |
| Misma pieza, capa, escala y contorno | Recuperar la ficha, incluso si está incompleta. Comprobar identificación única y el trazado original en orden, incluidos los tiradores de curva. No usar las coordenadas de pantalla. |
| Cambió la escala, el trazado, el orden de los puntos o se dividió la pieza | Conservar el registro anterior separado bajo `taller.porRevisar`, con la misma estructura que los registros activos. No reutilizar valores dudosos ni contarlos como completos. Mostrar la referencia anterior y pedir la revisión de la pieza actual. No trasladar márgenes por coincidencia de nombre, posición o longitud. |
| Duplicar o agregar una pieza | La nueva pieza empieza con datos pendientes. No hereda cantidades ni excepciones. Al deshacer, recuperar la asociación anterior solo si coincide sin ambigüedad. |
| Escala desconocida o de lote no guardada | No deducir medidas de la foto ni guardar la calibración compartida como individual. Los márgenes declarados son independientes del dibujo. Mostrar «Sin escala» y volver a Medir. Si no se puede validar la asociación, conservar los datos para revisar. |
| Error de escritura o cancelación | Conservar la edición y el estado sin guardar. Reintentar con Guardar. Solo marcar guardada la versión efectivamente escrita, sin ocultar cambios posteriores. |
| Descarga sin confirmación de escritura | Mantener «Verificá la descarga» hasta que la persona confirme la copia correspondiente. |
| Versión desconocida o bloque inválido | Si el molde es válido, abrirlo sin aplicar el bloque dudoso. Avisar y proteger el original. Guardar una copia separada. Si falla el molde, conservar la edición abierta. |
| Abrir con una versión vieja de Hilván | Esa versión podría descartar la ficha al volver a guardar. Conservar el original y ensayar la compatibilidad antes de distribuir el cambio. |

**Antes de exportar o imprimir**, mostrar los pendientes en la misma vista. Permitir revisarlos o continuar expresamente con el borrador. Seguir exigiendo la escala cuando la salida la necesita. Una ficha completa no autoriza el corte.

## Implementación y pruebas

[taller.js](../../fuente/taller.js) asocia los registros a cada edición. [ficha-tecnica.js](../../fuente/ficha-tecnica.js) muestra la ficha y el informe. [mesa.js](../../fuente/mesa.js) compara los cambios y restaura los datos después de reconstruir el molde.

1. [moldes.js](../../fuente/moldes.js) comprueba la ficha y el límite de 32 MB antes de escribir el proyecto. Si el bloque recibido es incompatible, se pide guardar una copia y se impide elegir el nombre original en el selector.
2. [Prueba de ficha](../../fuente/test-ficha-tecnica-edge.cjs) en Edge con datos ficticios. Incluye una descarga real, reapertura, márgenes con cero y excepciones, cambio de unidad, cantidad manual distinta del nombre y PDF sin foto.
3. La prueba compara los contornos, DXF en ambas unidades y SVG. El fallo de escritura y el selector de destino se simulan. Quedan pendientes la impresión física y la verificación en Audaces.
4. La reorganización general de la exportación corresponde a la etapa 5.
