# El Gran Molino

Prototipo web de inventario de materias primas para una panadería. Permite registrar producción y mermas, consultar existencias y lotes, gestionar pedidos y simular la recepción de insumos.

**Universidad Peruana Cayetano Heredia · Ingeniería Informática · Sistemas de Información**

**Equipo:** Nemesis Dulanto Aguilar, Sofia Calva Becerra, Ithan De la Cruz Poma y Alvaro Reyes Garcia.

## Ejecutar el proyecto

1. Descarga o clona el repositorio. Si usas el ZIP, extráelo.
2. Abre una terminal en la carpeta que contiene `index.html`.
3. Inicia un servidor local con Python 3:

   ```bash
   python -m http.server 8000
   ```

   Si el comando `python` no está disponible, usa `py -m http.server 8000` en Windows o `python3 -m http.server 8000` en macOS y Linux.
4. Abre [http://localhost:8000/index.html](http://localhost:8000/index.html).

El proyecto usa HTML, CSS y JavaScript. Los datos de ejemplo se cargan en la primera visita. Los registros y las cuentas de prueba se guardan en `localStorage` para el navegador, perfil y dirección usados. Mantén la misma dirección y puerto durante la demostración.

## Crear cuentas de prueba

En la pantalla de inicio, selecciona **Registrar nuevo usuario** y crea una cuenta por rol. Las siguientes credenciales son ejemplos para registrar en una instalación limpia.

| Rol | Usuario sugerido | Contraseña de prueba |
| --- | --- | --- |
| Panadero | `PanaderoDemo` | `Prueba2026!` |
| Administrador | `AdminDemo` | `Prueba2026!` |

El ZIP inicia sin cuentas creadas. Si la pantalla muestra credenciales de ejemplo para administrador, registra primero tu cuenta. Completa el nombre y selecciona el rol correspondiente. Cierra sesión al terminar con cada cuenta. Para volver a entrar como administrador, usa **¿Eres administrador?** e ingresa la cuenta que acabas de crear. Para ensayar desde los datos iniciales sin borrar tus registros, usa otro perfil de navegador.

## Guion de prueba y sustentación

Antes de cada operación, anota el stock que muestra el sistema. Las cantidades iniciales de la tabla corresponden a una instalación limpia y pueden variar tras ensayos anteriores.

| Paso | Rol | Acción | Resultado que debes verificar |
| --- | --- | --- | --- |
| 1. Producción | Panadero | Registra 100 panes y 4 kg de harina. Revisa, confirma y abre **Mis registros**. | Aparece la producción y la harina baja de 18 a 14 kg. |
| 2. Error de merma | Panadero | Intenta registrar 8 kg de merma de mantequilla cuando hay 6 kg. | Aparece un mensaje de error y el stock se mantiene. |
| 3. Merma válida | Panadero | Registra 1,2 kg de mantequilla del lote 0412 e indica el motivo. | Aparece el resumen, el costo estimado es S/ 30 y el saldo baja de 6 a 4,8 kg. |
| 4. Consulta | Administrador | Abre **Avisos** y **Stock**. Busca el insumo y abre su ficha. | Se pueden consultar la merma, su lote, el responsable y el historial. |
| 5. Pedido | Administrador | Intenta crear un pedido con cantidad 0. Luego crea uno de 100 kg de harina a S/ 5 por kg. | El sistema rechaza la cantidad 0. El pedido válido totaliza S/ 500 y el stock se mantiene hasta la recepción. |
| 6. Recepción | Administrador | Marca el pedido como recibido. | Cambia a **Entregado** y suma 100 kg una sola vez. |
| 7. Persistencia | Administrador | Recarga la página. Vuelve a abrir **Pedidos** y **Stock**. | Se conservan el pedido, el estado y el stock en el mismo navegador. |

Durante la sustentación, ejecuten el sistema en vivo. Usen la matriz del informe para revisar las funciones comprometidas en Figma. Tengan listos los datos válidos, los casos de error y la comprobación de persistencia.

## Ubicación del código

| Archivo | Función |
| --- | --- |
| `index.html`, `app.js` | Acceso, registro y carga inicial de datos. |
| `inicio.js`, `misregistros.js`, `perfil.js` | Producción, historial personal y sesión. |
| `stock.js`, `merma.js` | Existencias, lotes, movimientos y mermas. |
| `proveerores.html`, `proveedores.js` | Directorio, pedidos y recepción simulada. |
| `avisos.js`, `reporte.js` | Avisos de merma, vencimientos y reportes. |

## Alcance y limitaciones de la versión revisada

- La persistencia es local al navegador. El acceso por roles es de demostración.
- La recepción suma la cantidad pedida y genera datos de lote de ejemplo. La validación contra una guía real queda pendiente.
- La versión revisada puede aceptar un consumo superior al stock disponible o una merma superior al saldo del lote seleccionado. Probar estos casos después del recorrido principal y con datos de ensayo, ya que pueden alterar los saldos.
- El formulario de pedido valida cantidades y precios positivos, pero acepta fechas imposibles como `99/99`.
- El botón de foto muestra una confirmación de ejemplo. El reporte combina datos iniciales con registros nuevos y carece de filtrado real por semana.

## Verificación de esta versión

Se verificó que el servidor local sirve los 27 archivos del ZIP. Las pruebas de lógica JavaScript reprodujeron la producción, la merma y la recepción con los resultados indicados. La comprobación visual y la persistencia al recargar forman parte de la demostración en el navegador.

## Identificación de la entrega

| Elemento | Datos de la entrega |
| --- | --- |
| Repositorio GitHub | https://github.com/SD-CalvaBecerra/InsumoFlow.git |
| Rama de entrega | `main` |
| Etiqueta o commit | Etiqueta: `entrega-final`. |
| ZIP del código | `ELGRANMOLINO.zip` |
| Figma | https://www.figma.com/design/5ndBKZOJOB9KYpnMBgXvH3/El-Gran-Molino?node-id=0-1&p=f&t=WMNBg4WpEyXvftuS-0  |
| Informe y modelos Bizagi | El informe, el AS-IS y el TO-BE entregados junto con la documentación del proyecto. |
| Publicación web | [Abrir El Gran Molino](https://sd-calvabecerra.github.io/InsumoFlow/ELGRANMOLINO/index.html) |
