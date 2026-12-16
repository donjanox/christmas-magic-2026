# Christmas Magic 2026

Pueblo navideño interactivo desarrollado con Three.js y WebGL. El recorrido comienza junto al reno guía y alterna entre el trineo y los cuatro renos. El contador apunta a la medianoche del 25 de diciembre de 2026 en Santiago de Chile.

![Reno guía en vuelo](docs/reno.jpg)

## Ejecutar

Usa Node.js 22 o posterior desde la raíz del proyecto. Las dependencias gráficas están incluidas.

- Con `node server.cjs` puedes abrir http://127.0.0.1:8299 y editar la escena. El navegador recarga la página cuando cambian world.js o index.html.
- Con `node empaquetar.cjs` se genera Christmas-Magic-2026.html. Ábrelo directamente en un navegador con WebGL 2 para usarlo sin conexión.

## Controles

Abre el panel central de ajustes para elegir la plaza, el vuelo o las tiendas, ajustar la resolución, detener la cámara o probar la celebración de medianoche. Los botones laterales controlan la música y la pantalla completa.

## Desarrollo

El archivo world.js contiene el escenario, los personajes, las animaciones, la cámara y el sonido. La función dress construye las cabezas de los renos, groom crea el pelaje y ride anima el vuelo. El archivo index.html contiene la interfaz. Para verificar cambios, prueba el primer plano, una vuelta completa del vuelo y el regreso a la plaza antes de generar el HTML offline.

## Recursos

Three.js y sus módulos se distribuyen bajo su [licencia MIT](THREE-LICENSE.txt). Los materiales y el árbol proceden de [Poly Haven](https://polyhaven.com/) bajo CC0. Se incluyen brown_leather, velour_velvet, wool_boucle, oak_wood_planks, fir_sapling, snow_02, cobblestone_05, weathered_peeling_timber y rough_plaster_brick_02.

## Licencia

El código original está bajo [licencia MIT](LICENSE). Los recursos de terceros conservan las licencias indicadas arriba.

[Descargar la versión offline](https://github.com/donjanox/christmas-magic-2026/releases/latest/download/Christmas-Magic-2026.html)
