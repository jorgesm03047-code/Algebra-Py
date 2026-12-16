// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { createReport } from '../src/components/export/exportPdf';
import { paginateBlocks } from '../src/components/export/pagination';
import { DEFAULTS } from '../src/core/exercise';
import { MatricesModule } from '../src/modules/MatricesModule';
import { SistemasModule } from '../src/modules/SistemasModule';
import { InduccionModule } from '../src/modules/InduccionModule';
import { ComplejosModule } from '../src/modules/ComplejosModule';
import { PolinomiosModule } from '../src/modules/PolinomiosModule';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function mount(module: typeof MatricesModule, state: unknown) {
  act(() => root.render(createElement(module, { initialState: state, onStateChange: () => {} })));
  return container.querySelector<HTMLElement>('.workbench-shell')!;
}

describe('Documento de ejercicios en AlgebraPy', () => {
  it('incluye la matriz actual, la operación y los pasos cerrados sin modificar el editor', () => {
    const wb = mount(MatricesModule, {
      ...DEFAULTS.matrices,
      tab: 'reduccion',
      singleOp: 'gauss',
      matrixA: [
        ['1/2', '2'],
        ['3', '4'],
      ],
    });
    const before = wb.querySelectorAll('.step-body').length;
    const { report } = createReport(wb);
    expect(report.textContent).toContain('Matriz escalonada reducida (Gauss-Jordan)');
    expect(report.querySelector('td')?.textContent).toBe('1/2');
    const expectedSteps = JSON.parse(
      wb.querySelector('.procedure')!.getAttribute('data-pdf-steps')!,
    );
    expect(before).toBeLessThan(expectedSteps.length);
    expect(report.textContent).toContain(`${expectedSteps.length}.`);
    expect(wb.querySelectorAll('.step-body')).toHaveLength(before);
    expect(report.querySelectorAll('input, button, .katex-mathml, [id]')).toHaveLength(0);
    expect(report.textContent).not.toContain('Restablecer');
  });

  it('identifica la columna independiente de un sistema incompatible en la Unidad 2', () => {
    const wb = mount(SistemasModule, {
      ...DEFAULTS.sistemas,
      tab: 'gauss',
      selGrid: [
        ['1', '1', '1'],
        ['1', '1', '2'],
      ],
    });
    const { report } = createReport(wb);
    expect(report.querySelectorAll('.augmented-cell')).toHaveLength(2);
    expect(report.textContent).toContain('Sistema incompatible');
    expect(report.textContent).toContain('contradicción');
  });

  it('exporta demostraciones de inducción, complejos y polinomios', () => {
    const r3 = createReport(mount(InduccionModule, DEFAULTS.induccion));
    expect(r3.report.textContent).toContain('Hipótesis inductiva');

    const r4 = createReport(mount(ComplejosModule, DEFAULTS.complejos));
    expect(r4.report.textContent).toContain('Resultado exacto');

    const r5 = createReport(mount(PolinomiosModule, DEFAULTS.polinomios));
    expect(r5.report.textContent).toContain('Cociente y residuo exactos');
  });

  it('rechaza celdas inválidas antes de exportar', () => {
    expect(() =>
      createReport(
        mount(MatricesModule, {
          ...DEFAULTS.matrices,
          matrixA: [
            ['x', '1'],
            ['2', '3'],
          ],
        }),
      ),
    ).toThrow('Completa los datos');
  });
});

describe('Paginación del PDF', () => {
  it('mantiene los encabezados con su contenido, incluido el espacio entre bloques', () => {
    const plan = paginateBlocks([
      { height: 225 },
      { height: 8, keepWithNext: true },
      { height: 12 },
    ]);
    expect(plan.map((block) => block.page)).toEqual([1, 2, 2]);
  });

  it('ajusta un bloque demasiado alto y respeta encabezado y pie en todas las páginas', () => {
    const plan = paginateBlocks([
      { height: 700 },
      ...Array.from({ length: 50 }, () => ({ height: 37 })),
    ]);
    expect(plan[0].height).toBe(250);
    for (const [index, block] of plan.entries()) {
      expect(block.y).toBeGreaterThanOrEqual(28);
      expect(block.y + block.height).toBeLessThanOrEqual(278);
      if (index && plan[index - 1].page === block.page) {
        expect(block.y).toBeGreaterThanOrEqual(plan[index - 1].y + plan[index - 1].height + 3);
      }
    }
  });
});
