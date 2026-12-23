# Ajuste conjunto por base · 0.24 D101

[Volver a la guía](guia.md#ajustar-costuras-en-conjunto) · [Ver el cálculo](../fuente/ajuste-costuras.js) · [Repetir la prueba en Edge](../fuente/test-costuras-edge.cjs)

Buscá la prenda por nombre. Cada fila indica qué relaciones aparecen en **Revisar molde → Ajustar costuras en conjunto**. Los dos lados de un mismo modelo pueden tener recorridos propios. La cuenta incluye las proporciones de diseño, como la longitud de las tiras del delantal. Una pieza al doblez puede aportar dos veces el mismo borde.

## Campera raglán de cuello bajo

En **Catálogo → Deportiva**, buscá **Campera raglán de cuello bajo**. Es una base propia de ejemplo, sin talle ni márgenes validados. Tiene delantero abierto, espalda, manga raglán, cuello bajo doblado, puño, banda de cintura, tapacierre y bolsa de bolsillo. La marca **x4** de la bolsa corresponde a dos caras por bolsillo.

En **Forma** probá ajustar el largo del cuerpo, la amplitud, el ruedo y la manga. También podés cambiar el alto del cuello, los puños y la banda, la profundidad del bolsillo y el escote junto al cuello. La boca de la bolsa sigue cuatro tramos del costado. La profundidad cambia hacia adentro sin modificar la abertura. La longitud del tapacierre suma el centro delantero y la mitad de la altura desplegada de cada pieza doblada, cuello y banda.

En **Ajustar costuras en conjunto** verificá las 13 relaciones, incluidas las uniones de la bolsa con el delantero y ambos costados de la espalda. Antes de preparar una muestra, comprobá en tela la abertura y la posición de las bolsas, la holgura, la elasticidad de las bandas y el largo comercial del cierre. No se deducen de la foto.

## Recorte doble · D106

La campera raglán con paneles admite ambas divisiones en cualquier orden. La copia contiene 12 comparaciones con el panel del torso entero o 15 si se divide. La curva y cada uno de los tres tramos del cierre de manga sustituyen la comparación única de ese cierre. Estos recuentos corresponden al proyecto dividido y no aumentan las relaciones del catálogo. [Guía de uso](guia.md#delantero-y-manga-en-la-misma-copia) y [pruebas de historial y reapertura](../fuente/test-doble-edge.cjs).

## Recorte curvo de manga · D105

Después del ajuste, se miden los dos lados del cierre desde sus propias axilas. La copia compara la curva compartida y tres pares de tramos del cierre. Si un par manual cabe íntegramente en las piezas resultantes, conserva el sentido y el punto intermedio. Los pares que cruzan la división se identifican por nombre y quedan en el original. [Prueba de pares](../fuente/test-pares-manga-edge.cjs) y [88 casos con puntos insertados](../fuente/test-marcas-manga-edge.cjs) en los dos laterales con las 11 uniones de la campera a −10 %, −5 %, +5 % y +10 %.

## Recorte del delantero tras ajustar la campera · D104

En **Campera raglán con paneles** se pueden probar las once opciones de la tabla antes de calcular el recorte. El total del catálogo sigue siendo el mismo. Las 9 o 12 comprobaciones de la copia dividida describen los nuevos tramos. La [prueba en Edge](../fuente/test-combinaciones-edge.cjs) aplica cada ajuste por separado con +5 % y −5 %, divide a 45/57, reconstruye los ocho perímetros descontando dos veces los bordes nuevos y compara los doce pares. La [prueba de traslado](../fuente/test-traslado-edge.cjs) verifica las marcas de los pares manuales.

## Comprobación digital

En Edge se probaron 864 relaciones en 123 bases de catálogo con −10 %, +5 % y +10 %. Las 2592 variantes conservaron las proporciones declaradas con diferencias de hasta 0,001 mm. En cada base se descargó un JSON, se recargó la mesa y se abrió el archivo. Las 123 ediciones coincidieron en datos y dibujo vectorial. Se usó la descarga del navegador con el selector de destino deshabilitado.

| Ejemplo con +5 % | Primer recorrido (mm) | Segundo recorrido (mm) |
|---|---:|---:|
| Camisa de vestir · boca y puño | 241,50 | 262,50 |
| Buzo con capucha · boca y puño | 245,70 | 202,65 |
| Pantalón Paco · botamanga y banda | 396,90 | 396,90 |

Los márgenes y el embebido deben verificarse sobre la línea de costura. Una unión ausente requiere marcar A y B si los bordes existen en el dibujo. Las posiciones interiores sin trazo, como la ubicación de un bolsillo aplicado, requieren información adicional. El saco sastrero tiene dos relaciones de cuello. Las uniones de cuerpo y manga del saco quedan pendientes de identificación. No usar para corte.

## Catálogo

La lista incluye 877 relaciones en 124 bases. Si quitás una pieza, la edición omite las uniones que la necesitan. Los duplicados y detalles nuevos se pueden comprobar con recorridos manuales.

| Base | Cantidad | Relaciones disponibles |
|---|---:|---|
| Bata | 8 | Costados de frente y espalda, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Bermuda | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Bermuda amplia | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Bermuda de básquet | 4 | Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero |
| Bermuda de entrenamiento | 4 | Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Costado de pierna |
| Blusa escote en V | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Bolso de tela | 1 | Cuerpo y base |
| Buzo boxy | 10 | Boca de manga y puño, Ruedo y banda, Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Buzo canguro amplio de básquet | 10 | Boca de manga y puño, Escote y capucha, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga, Gajo de capucha |
| Buzo canguro corto | 11 | Boca de manga y puño, Ruedo y banda, Escote y capucha, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga, Gajo de capucha |
| Buzo canguro de entrenamiento | 11 | Boca de manga y puño, Ruedo y banda, Escote y capucha, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga, Gajo de capucha |
| Buzo canguro oversize | 10 | Boca de manga y puño, Ruedo y banda, Escote y capucha, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Buzo con capucha | 10 | Boca de manga y puño, Ruedo y banda, Escote y capucha, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Buzo de entrenamiento | 10 | Boca de manga y puño, Ruedo y banda, Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Buzo Hugo | 10 | Boca de manga y puño, Ruedo y banda, Centro y lateral de capucha, Bolsillo y vista, Escote y capucha, Escote y tira, Costado, Raglán delantero, Raglán trasero, Cierre de manga |
| Buzo raglán de medio cierre | 9 | Boca de manga y puño, Escote y cuello, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga |
| Buzo rompeviento | 8 | Escote y capucha, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Calza capri | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Calza capri con panel | 6 | Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero, Bolsillo y panel · frente, Bolsillo y panel · dorso |
| Calza ciclista | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Calza ciclista con bolsillo | 6 | Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero, Bolsillo y panel · frente, Bolsillo y panel · dorso |
| Calza ciclista de cintura alta | 7 | Botamanga y banda, Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero, Bolsillo y panel · frente, Bolsillo y panel · dorso |
| Calza con bolsillo de cierre | 8 | Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Canesú trasero, Panel y delantero, Panel y trasero, Bolsillo y panel · frente, Bolsillo y panel · dorso |
| Calza corta de vóley | 5 | Botamanga y banda, Cintura y pretina, Entrepierna, Canesú trasero, Costado de pierna |
| Calza de trail con cierre | 7 | Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero, Bolsillo y panel · frente, Bolsillo y panel · dorso |
| Calza larga | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Calza larga con recortes | 6 | Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero, Bolsillo y panel · frente, Bolsillo y panel · dorso |
| Calza oxford de yoga | 4 | Cintura y pretina, Entrepierna, Canesú trasero, Costado de pierna |
| Calza pescadora con canesú | 4 | Cintura y pretina, Entrepierna, Canesú trasero, Costado de pierna |
| Calza térmica de tobillo | 4 | Abertura y vista de botamanga, Cintura y pretina, Entrepierna, Costado de pierna |
| Camisa amplia | 10 | Centro delantero y cartera, Escote, pie y cuello, Pie y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Camisa boxy | 10 | Centro delantero y cartera, Escote, pie y cuello, Pie y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Camisa de vestir | 11 | Boca de manga y puño, Centro delantero y cartera, Escote, pie y cuello, Pie y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Camisa manga corta | 10 | Centro delantero y cartera, Escote, pie y cuello, Pie y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Camisón | 5 | Escote y cuello, Hombro ×2, Costado ×2 |
| Campera con cierre | 10 | Boca de manga y puño, Ruedo y banda, Escote y capucha, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Campera corta | 11 | Boca de manga y puño, Ruedo y banda, Escote, pie y cuello, Pie y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Campera de entrenamiento | 10 | Fondo de bolsillo y vista, Centro delantero y tapacierre, Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Campera de running de media estación | 10 | Boca de manga y puño, Centro delantero y tapacierre, Escote y capucha, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga, Gajo de capucha |
| Campera raglán con capucha | 13 | Boca de manga y puño, Ruedo y banda, Fondo de bolsillo y vista, Centro delantero y tapacierre, Escote y capucha, Recorte delantero, Costado con panel ×2, Raglán delantero, Raglán trasero ×2, Cierre de manga, Gajo de capucha |
| Campera raglán con paneles | 11 | Boca de manga y puño, Ruedo y banda, Centro delantero y tapacierre, Escote y cuello, Recorte delantero, Costado con panel ×2, Raglán delantero, Raglán trasero ×2, Cierre de manga |
| Campera raglán de cuello bajo | 13 | Boca de manga y puño, Ruedo y banda, Centro delantero y tapacierre, Escote y cuello, Costado ×2, Bolsillo y delantero, Bolsillo y espalda ×2, Raglán delantero, Raglán trasero ×2, Cierre de manga |
| Campera raglán entallada | 9 | Boca de manga y puño, Centro delantero y tapacierre, Escote y cuello, Costado ×2, Raglán delantero, Raglán trasero ×2, Cierre de manga |
| Cárdigan | 9 | Abertura y vista, Costados de frente y espalda, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Chaleco acolchado | 5 | Escote y cuello, Hombro ×2, Costado ×2 |
| Chaleco de vestir | 5 | Costados de frente y espalda, Hombro ×2, Costado ×2 |
| Chomba polo | 9 | Escote, pie y cuello, Pie y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Crop top boxy | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Delantal | 1 | Pechera y tiras |
| Falda midi evasé | 3 | Cintura y pretina, Costado de falda ×2 |
| Falda tubo | 3 | Cintura y pretina, Costado de falda ×2 |
| Gorro de punto | 2 | Gajos y banda, Bordes del gajo |
| Jean recto | 4 | Alto de pretina y pasacinto, Cintura y pretina, Entrepierna, Costado de pierna |
| Jogger | 4 | Botamanga y banda, Cintura y pretina, Entrepierna, Costado de pierna |
| Jogger capri deportivo | 5 | Botamanga y banda, Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Costado de pierna |
| Jogger cargo con canesú | 6 | Botamanga y banda, Bolsillo y tapa, Cintura y pretina, Entrepierna, Canesú trasero, Costado de pierna |
| Jogger con franja | 6 | Botamanga y banda, Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero |
| Jogger de entrada en calor | 5 | Botamanga y banda, Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Costado de pierna |
| Minifalda | 3 | Cintura y pretina, Costado de falda ×2 |
| Musculosa Aaron | 4 | Sisas y vivo, Escote y vivo, Costado, Hombro |
| Musculosa básica | 5 | Escote y cuello, Hombro ×2, Costado ×2 |
| Musculosa corta boxy | 7 | Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Musculosa de básquet | 7 | Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Musculosa de sisa baja | 7 | Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Musculosa en V | 7 | Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Musculosa evasé nadadora | 7 | Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Musculosa nadadora | 7 | Vivo y sisas ×2, Escote y cuello, Hombro ×2, Costado ×2 |
| Pantalón ancho con botonera | 5 | Fondo de bolsillo y vista, Costado y botonera, Cintura y pretina, Entrepierna, Costado de pierna |
| Pantalón cargo | 4 | Bolsillo y tapa, Cintura y pretina, Entrepierna, Costado de pierna |
| Pantalón de fútbol con cierre | 6 | Fondo de bolsillo y vista, Abertura y vista de botamanga, Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero |
| Pantalón de pijama | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Pantalón de vestir | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Pantalón deportivo recto | 4 | Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Costado de pierna |
| Pantalón Paco | 4 | Botamanga y banda, Cintura y pretina, Entrepierna, Costado bajo el bolsillo |
| Pantalón palazzo con franja | 5 | Cintura y pretina, Entrepierna, Canesú trasero, Panel y delantero, Panel y trasero |
| Pollera larga | 3 | Cintura y pretina, Costado de falda ×2 |
| Remera boxy | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Remera clásica | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Remera corta de entrenamiento | 11 | Boca de manga y puño, Escote y cuello, Hombro ×2, Costado ×2, Copa delantera y sisa ×2, Copa trasera y sisa ×2, Cierre de manga |
| Remera de equipo | 11 | Boca de manga y puño, Escote y cuello, Hombro ×2, Costado ×2, Copa delantera y sisa ×2, Copa trasera y sisa ×2, Cierre de manga |
| Remera de fútbol en V | 12 | Escote y cuello, Hombro ×2, Canesú y espalda ×2, Costado ×2, Copa delantera y sisa ×2, Copa trasera y sisa ×2, Cierre de manga |
| Remera de manga larga | 8 | Costados de frente y espalda, Cierre de manga, Costado ×2, Hombro ×2, Copa y sisas ×2 |
| Remera de manga larga con medio cierre | 12 | Boca de manga y puño, Vista y tapacierre, Escote y cuello, Hombro ×2, Costado ×2, Copa delantera y sisa ×2, Copa trasera y sisa ×2, Cierre de manga |
| Remera de manga larga de arquero | 13 | Boca de manga y puño, Escote y cuello, Hombro ×2, Canesú y espalda ×2, Costado ×2, Copa delantera y sisa ×2, Copa trasera y sisa ×2, Cierre de manga |
| Remera de manga larga de montaña | 9 | Boca de manga y puño, Escote y cuello, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga |
| Remera de pádel | 13 | Boca de manga y puño, Escote y cuello, Hombro ×2, Canesú y espalda ×2, Costado ×2, Copa delantera y sisa ×2, Copa trasera y sisa ×2, Cierre de manga |
| Remera de pijama | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Remera de running entallada | 10 | Escote y cuello, Hombro ×2, Costado ×2, Copa delantera y sisa ×2, Copa trasera y sisa ×2, Cierre de manga |
| Remera de trail de manga larga | 9 | Boca de manga y puño, Escote y cuello, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga |
| Remera entallada | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Remera manga larga | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Remera oversize | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Remera raglán de ciclismo | 9 | Bolsillo y vivo, Escote y cuello, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga |
| Remera raglán de trail | 10 | Escote y cuello, Canesú y espalda ×2, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga |
| Remera raglán de vóley | 9 | Boca de manga y puño, Escote y cuello, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga |
| Remera raglán deportiva | 8 | Escote y cuello, Costado ×2, Raglán delantero ×2, Raglán trasero ×2, Cierre de manga |
| Remera técnica | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Remera térmica de manga larga | 9 | Boca de manga y puño, Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Saco de solapa | 9 | Escote y solapa, Costados de frente y espalda, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Saco sastrero | 2 | Pie y cuellos, Bajocuello y superior |
| Short cargo de trekking | 5 | Bolsillo y tapa, Cintura y pretina, Entrepierna, Canesú trasero, Costado de pierna |
| Short con calza oculta | 6 | Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero, Entrepierna de calza interior, Costado de calza interior |
| Short con panel lateral | 5 | Ruedo con panel y vivo, Cintura y pretina, Entrepierna, Panel y delantero, Panel y trasero |
| Short de atletismo curvo | 4 | Cintura y pretina, Entrepierna, Costado de pierna, Vivo de ruedo |
| Short de compresión | 7 | Cintura y pretina, Entrepierna, Canesú trasero, Panel y delantero, Panel y trasero, Bolsillo y panel · frente, Bolsillo y panel · dorso |
| Short de pijama | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Short de running | 3 | Cintura y pretina, Entrepierna, Costado de pierna |
| Short de running con calza | 6 | Cintura y pretina, Entrepierna, Costado de pierna, Vivo de ruedo, Entrepierna de calza interior, Costado de calza interior |
| Short de tenis con cierre | 5 | Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Canesú trasero, Costado de pierna |
| Short doble con abertura | 7 | Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Costado de pierna, Vivo de ruedo, Entrepierna de calza interior, Costado de calza interior |
| Short doble con calza | 6 | Fondo de bolsillo y vista, Cintura y pretina, Entrepierna, Costado de pierna, Entrepierna de calza interior, Costado de calza interior |
| Tapado largo | 9 | Escote, pie y cuello, Pie y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Top al cuello nadador | 8 | Ruedo y banda, Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Top con recortes | 8 | Bajo busto y elástico, Recorte delantero ×2, Recorte trasero ×2, Hombro ×2, Costado |
| Top de breteles finos | 11 | Ruedo y banda, Bretel y delantero ×2, Bretel y espalda ×2, Escotes y vivos, Escote de espalda y vivo, Costado ×2, Vivo y sisas ×2 |
| Top de entrenamiento largo | 8 | Ruedo y banda, Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Top de escote cuadrado | 11 | Ruedo y banda, Bretel y delantero ×2, Bretel y espalda ×2, Escotes y vivos, Escote de espalda y vivo, Costado ×2, Vivo y sisas ×2 |
| Top de espalda cruzada | 10 | Bretel y delantero ×2, Bretel y espalda ×2, Bajo busto y elástico, Recorte delantero ×2, Recorte trasero ×2, Costado |
| Top deportivo | 6 | Ruedo y banda, Escote y cuello, Hombro ×2, Costado ×2 |
| Top largo en V | 8 | Ruedo y banda, Escote y cuello, Hombro ×2, Costado ×2, Vivo y sisas ×2 |
| Vestido largo | 5 | Escote y cuello, Hombro ×2, Costado ×2 |
| Vestido línea A | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
| Vestido recto | 5 | Escote y cuello, Hombro ×2, Costado ×2 |
| Vestido remera | 8 | Escote y cuello, Hombro ×2, Costado ×2, Copa y sisas ×2, Cierre de manga |
