import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('muestra el título y el mapa de Valdivia', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Info Valdivia');
    expect(el.querySelector('iframe')?.getAttribute('src')).toContain('ll=-39.8142,-73.2459');
  });
});
