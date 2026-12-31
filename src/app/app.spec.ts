import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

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
});
