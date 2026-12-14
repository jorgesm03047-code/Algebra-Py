# AlgebraPy

**[Abrir AlgebraPy →](https://algebrapy.jorgesm03047.workers.dev)**

**Explora el Álgebra Superior Aplicada (FCCA 002) paso a paso.** AlgebraPy es un laboratorio web interactivo basado en la arquitectura y diseño de LinearPy, adaptado al programa de la Facultad de Ciencias de la Computación (BUAP).

[Ver condiciones de uso](TERMINOS-DE-USO.md)

## Unidades cubiertas

- **Unidad 1 · Matrices y determinantes:** suma, resta, producto escalar, multiplicación, transpuesta, clasificación de tipos de matrices, matrices elementales, reducción de Gauss-Jordan, inversa, determinantes (cofactores y Sarrus), área 2D, volumen 3D en Three.js y **Cifrado de Hill (mod 26)**.
- **Unidad 2 · Sistemas de ecuaciones lineales:** representación matricial $AX=b$, eliminación gaussiana y Gauss-Jordan, **regla de Cramer** paso a paso y aplicación interactiva de **PageRank** y circuitos.
- **Unidad 3 · Principio de inducción matemática:** demostraciones guiadas paso a paso, evaluación exacta de sumatorias y productorias, **triángulo de Pascal**, **teorema del binomio**, **Torre de Hanoi** y **sucesión de Fibonacci**.
- **Unidad 4 · Números complejos:** forma binómica exacta, plano de Argand interactivo, forma polar y de Euler, **teorema de De Moivre**, **raíces $n$-ésimas** y aplicaciones en rotaciones 2D y suma de fasores.
- **Unidad 5 · Polinomios reales:** algoritmo de la división, **división sintética (Ruffini)**, máximo común divisor por **algoritmo de Euclides**, raíces y Teorema Fundamental del Álgebra, **interpolación de Lagrange** y **Newton-Raphson**.

## Desarrollo y comprobaciones

Requiere Node.js 24 o superior:

```bash
npm ci
npm run dev
```

Comprobaciones de calidad y compilación de producción:

```bash
npm run format:check
npm run check:comments
npm test
npm run build
```
