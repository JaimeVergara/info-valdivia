import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Lugares } from '../lugares';
import { Admin } from './admin';

describe('Admin', () => {
  let fixture: ComponentFixture<Admin>;
  let el: HTMLElement;
  let lugares: Lugares;

  const escribir = (id: string, valor: string) => {
    const campo = el.querySelector<HTMLInputElement>(`#${id}`)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  };
  const enviar = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };
  const pulsar = async (texto: string) => {
    const botones = [...el.querySelectorAll('section button')] as HTMLButtonElement[];
    botones.find((b) => b.textContent!.trim() === texto)!.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(Admin);
    el = fixture.nativeElement;
    lugares = TestBed.inject(Lugares);
    await fixture.whenStable();
  });

  it('agrega un lugar con su información y lo deja guardado', async () => {
    escribir('nombre', '  Parque Saval ');
    escribir('info', 'Laguna de los Lotos.');
    escribir('web', 'www.ejemplo.cl');
    await enviar();
    expect(lugares.lista()[0]).toMatchObject({
      nombre: 'Parque Saval',
      info: 'Laguna de los Lotos.',
      web: 'https://www.ejemplo.cl/',
    });
    TestBed.resetTestingModule();
    expect(TestBed.inject(Lugares).lista()[0].nombre).toBe('Parque Saval');
  });

  it('no guarda sin nombre ni información, ni con un sitio web inseguro', async () => {
    await enviar();
    expect(el.textContent).toContain('Escribe el nombre del lugar.');
    escribir('nombre', 'X');
    escribir('info', 'Y');
    escribir('web', 'javascript:alert(1)');
    await enviar();
    expect(el.textContent).toContain('dirección web válida');
    expect(lugares.lista()).toEqual([]);
  });

  it('edita y elimina pidiendo confirmación', async () => {
    escribir('nombre', 'Saval');
    escribir('info', 'Parque');
    await enviar();
    await pulsar('Editar');
    escribir('nombre', 'Parque Saval');
    await enviar();
    expect(lugares.lista().map((l) => l.nombre)).toEqual(['Parque Saval']);
    await pulsar('Eliminar');
    expect(lugares.lista().length).toBe(1);
    await pulsar('Sí, eliminar');
    expect(lugares.lista()).toEqual([]);
  });

  it('avisa si el navegador no permite guardar', async () => {
    const espia = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('lleno');
    });
    escribir('nombre', 'Saval');
    escribir('info', 'Parque');
    await enviar();
    espia.mockRestore();
    expect(el.textContent).toContain('no permitió guardar');
    expect(lugares.lista()).toEqual([]);
  });
});
