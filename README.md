# AlgebraPy

**[Abrir AlgebraPy →](https://algebrapy.jorgesm03047.workers.dev)**

**Aprende Álgebra Superior Aplicada paso a paso.** AlgebraPy es un cuaderno web interactivo pensado para estudiantes de la asignatura **Álgebra Superior Aplicada (FCCA 002)**: además de resolver ejercicios, te explica cómo plantear y resolver cada procedimiento en tu libreta.

[Ver condiciones de uso](TERMINOS-DE-USO.md)

![AlgebraPy en PC](docs/previews/desktop.jpg)

[Ver la experiencia móvil](docs/previews/mobile.png)

## Qué puedes estudiar y practicar

En la portada puedes abrir directamente un sistema de ecuaciones, mover la demostración interactiva de las raíces $n$-ésimas de la unidad o entrar a cualquiera de las cinco unidades del curso:

- **Matrices y determinantes:** suma, resta, multiplicación, escalar, transpuesta y detección automática de tipos de matrices. Sigue la reducción por filas de Gauss-Jordan, construye matrices elementales, calcula inversas y explora determinantes por cofactores o con el **diagrama de flechas de la regla de Sarrus**. También puedes visualizar áreas en 2D, volúmenes en 3D y cifrar o descifrar mensajes con el **Cifrado de Hill**.
- **Sistemas de ecuaciones lineales:** representa un sistema en forma matricial, resuélvelo con eliminación gaussiana, Gauss-Jordan o la **regla de Cramer** paso a paso, y distingue solución única, infinitas soluciones o sistemas incompatibles. Incluye ejemplos de circuitos y el simulador interactivo de **Google PageRank**.
- **Principio de inducción matemática:** recorre la estructura completa de una demostración (caso base, hipótesis inductiva y paso inductivo), evalúa sumatorias y productorias exactas, explora el **triángulo de Pascal** junto con el **teorema del binomio**, y analiza relaciones de recurrencia con la **Torre de Hanoi** y la **sucesión de Fibonacci**.
- **Números complejos:** opera en forma binómica exacta, observa tus resultados en el **plano de Argand**, convierte a forma polar y de Euler, aplica el **teorema de De Moivre**, grafica el polígono regular de las **raíces $n$-ésimas** y experimenta con rotaciones 2D y suma de señales mediante fasores.
- **Polinomios reales:** divide polinomios paso a paso con división larga o **división sintética (Ruffini)**, calcula el máximo común divisor con el **algoritmo de Euclides**, analiza raíces reales y complejas, construye polinomios de **interpolación de Lagrange** y observa la convergencia numérica de **Newton-Raphson**.
- **Biblioteca del curso:** reúne videos seleccionados por unidad para repasar la teoría y pasar de inmediato a la práctica.

Cada tema incluye una **Guía metodológica** (_Cómo hacerlo_) con la idea clave, la fórmula general, los pasos para resolverlo a mano y los errores comunes que conviene evitar. Usa **−** y **+** en la barra superior para ajustar el tamaño del texto y las fórmulas hasta el 200 %; los editores aceptan fracciones exactas y pegado desde hojas de cálculo.

## Comparte, guarda y descarga en PDF

Tus ejercicios se guardan automáticamente en tu navegador; no necesitas crear cuenta ni registrarte, y tus datos no se envían a ningún servidor.

- **Enlace y código QR:** comparte cualquier ejercicio exacto con un compañero o profesor para que lo abra con los mismos datos.
- **Descargar PDF:** genera un documento A4 listo para imprimir o entregar con tus datos, el resultado, todos los pasos del procedimiento y un código QR en la primera página para volver al ejercicio interactivo.

## Precisión y transparencia

AlgebraPy conserva fracciones exactas, radicales y enteros grandes siempre que es posible. Cuando un cálculo requiere aproximaciones decimales —como argumentos polares, raíces irracionales o iteraciones numéricas— la interfaz lo señala de forma explícita. Los resultados son material de apoyo para estudiar y conviene verificarlos antes de entregar una tarea o examen.

## Condiciones de uso e identidad visual

AlgebraPy es un proyecto educativo independiente creado para apoyar el estudio del curso en la FCC BUAP. Los logotipos de BUAP y FCC aparecen únicamente como referencia visual del contexto académico: el sitio no representa a esas instituciones ni implica afiliación, aval o respaldo. Las marcas pertenecen a sus titulares; consulta el [Manual de Identidad Gráfica de BUAP](https://comunicacion.buap.mx/sites/default/files/IdentidadGrafica/manual-identidad-buap.pdf).

Consulta las [condiciones breves de uso](TERMINOS-DE-USO.md).

## Autoría y licencia

AlgebraPy fue creado por Jorge David Santos Marquez a partir de la arquitectura y diseño de LinearPy. Contacto: [sm202533214@alm.buap.mx](mailto:sm202533214@alm.buap.mx). El código y la documentación propios se ofrecen bajo la [Licencia de uso público no comercial](LICENSE): puedes usarlos, adaptarlos y compartirlos con atribución para fines educativos o no comerciales.

Si deseas ejecutar una copia local para colaborar o probar cambios (Node.js 24+):

```bash
npm ci
npm run dev
```
