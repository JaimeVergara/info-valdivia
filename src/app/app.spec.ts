import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Lugares } from './lugares';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;

  const mapa = () => new URL(el.querySelector('iframe')!.getAttribute('src')!);

  const buscar = async (texto: string) => {
    el.querySelector('input')!.value = texto;
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('muestra el título y el mapa de Valdivia', () => {
    expect(el.querySelector('h1')?.textContent).toContain('Info Valdivia');
    expect(mapa().searchParams.get('ll')).toBe('-39.8142,-73.2459');
  });

  it('busca un lugar dentro de Valdivia y codifica el texto', async () => {
    await buscar('  Café & Ñandú  ');
    expect(mapa().origin).toBe('https://www.google.com');
    expect(mapa().searchParams.get('q')).toBe('Café & Ñandú, Valdivia, Chile');
    expect(mapa().searchParams.get('output')).toBe('embed');
  });

  it('vuelve a la ciudad completa', async () => {
    await buscar('Feria Fluvial');
    el.querySelector<HTMLButtonElement>('.ver-ciudad')!.click();
    await fixture.whenStable();
    expect(mapa().searchParams.has('q')).toBe(false);
    expect(el.querySelector('input')!.value).toBe('');
    expect(el.querySelector('.ver-ciudad')).toBeNull();
  });

  it('agrega a favoritos el lugar buscado', async () => {
    // jsdom puede no implementar los diálogos modales.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    await buscar('Parque Saval');
    el.querySelector<HTMLButtonElement>('.agregar-favorito')!.click();
    await fixture.whenStable();
    expect(el.querySelector<HTMLInputElement>('#nombre')!.value).toBe('Parque Saval');

    const info = el.querySelector<HTMLTextAreaElement>('#info')!;
    info.value = 'Laguna de los Lotos.';
    info.dispatchEvent(new Event('input'));
    el.querySelector('dialog form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(el.querySelector('app-favoritos')!.textContent).toContain('Laguna de los Lotos.');

    await buscar('parque saval');
    expect(el.querySelector('.agregar-favorito')).toBeNull();
    expect(el.querySelector('.opciones')!.textContent).toContain('En tus favoritos');
  });

  it('muestra los favoritos bajo el mapa y los ubica en él', async () => {
    Element.prototype.scrollIntoView = () => {};
    TestBed.inject(Lugares).agregar({
      nombre: 'Feria Fluvial',
      categoria: 'Compras',
      direccion: 'Av. Arturo Prat',
      info: 'Pescados y lobos marinos.',
      horario: '',
      web: '',
    });
    await fixture.whenStable();
    const favorito = el.querySelector('.mapa ~ app-favoritos li')!;
    expect(favorito.textContent).toContain('Pescados y lobos marinos.');
    favorito.querySelector('button')!.click();
    await fixture.whenStable();
    expect(mapa().searchParams.get('q')).toBe('Feria Fluvial, Av. Arturo Prat, Valdivia, Chile');
  });
});
