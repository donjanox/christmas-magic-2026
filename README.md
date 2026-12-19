# Christmas Magic 2026

Pueblo navideño interactivo desarrollado con Three.js y WebGL. El recorrido comienza con una panorámica del pueblo, desciende por la plaza y visita la chocolatería y la juguetería. El vuelo se activa desde Configuración. En ese modo, las teclas 0 a 3 seleccionan el recorrido automático, el Pascuero, el trineo o el reno guía. El contador apunta a la medianoche del 25 de diciembre de 2026 en Santiago de Chile.

![Reno guía en vuelo](docs/reno.jpg)

## Ejecutar

Usa Node.js 22 o posterior desde la raíz del proyecto. Las dependencias gráficas están incluidas.

- Con `node server.cjs` puedes abrir http://127.0.0.1:8299 y editar la escena. El navegador recarga la página cuando cambian world.js o index.html.
- Con `node empaquetar.cjs` se genera Christmas-Magic-2026.html. Ábrelo directamente en un navegador con WebGL 2 para usarlo sin conexión.

## Nochebuena en Santiago

El reloj usa America/Santiago y la hora del dispositivo. Para la celebración automática, entra al pueblo con la música activa, deja la pestaña visible y evita que el equipo se suspenda. No dejes un ensayo en marcha.

Las grabaciones personales no se distribuyen. Sin ellas se usa música de respaldo. Para usar la versión sincronizada de «Alcen sus copas», coloca tu copia autorizada como **alcen.mp3** en la raíz antes de iniciar el servidor o generar el HTML. El audio de 118,10 s comienza el 24 de diciembre de 2026 a las 23:58:27,050. El saludo entra en el segundo 92,95. Otra edición requiere ajustar las marcas de voz. Si elegiste otra canción especial en los ajustes familiares, esa elección tiene prioridad.

- [Ensayo completo](http://127.0.0.1:8299/#copas) y [ensayo del cierre](http://127.0.0.1:8299/#final). Pulsa el botón de reproducción con el servidor local en marcha.
- **navidad.mp3** es opcional para el recorrido normal. El paquete generado con grabaciones personales es de uso local. No lo publiques sin permisos.

## Controles

Abre el panel central de ajustes para elegir la plaza, el vuelo o las tiendas, ajustar la resolución, detener la cámara o probar la celebración de medianoche. Los botones laterales controlan la música y la pantalla completa.

## Desarrollo

El archivo world.js contiene el escenario, los personajes, las animaciones, la cámara y el sonido. La función dress construye las cabezas de los renos, groom crea el pelaje y ride anima el vuelo. El archivo index.html contiene la interfaz. Para verificar cambios, prueba el primer plano, una vuelta completa del vuelo y el regreso a la plaza antes de generar el HTML offline.

## Recursos

Three.js y sus módulos se distribuyen bajo su [licencia MIT](THREE-LICENSE.txt). Los materiales y el árbol proceden de [Poly Haven](https://polyhaven.com/) bajo CC0. Se incluyen brown_leather, velour_velvet, wool_boucle, oak_wood_planks, fir_sapling, snow_02, cobblestone_05, weathered_peeling_timber y rough_plaster_brick_02.

La tipografía Great Vibes se distribuye bajo la [SIL OFL 1.1](GreatVibes-OFL.txt). El simplificador de mallas incluye su licencia MIT en [detalle.js](detalle.js). Los créditos y las licencias de audio, incluida la fanfarria de Kevin MacLeod, están en el panel de ajustes.

## Licencia

El código original está bajo [licencia MIT](LICENSE). Los recursos de terceros conservan las licencias indicadas arriba.

[Descargar la versión offline](https://github.com/donjanox/christmas-magic-2026/releases/latest/download/Christmas-Magic-2026.html)
