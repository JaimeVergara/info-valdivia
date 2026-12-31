import { Component, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Admin } from './admin/admin';
import { Favoritos } from './favoritos/favoritos';
import { Lugar, Lugares, textoBusqueda } from './lugares';

const MAPA = 'https://www.google.com/maps';
const VISTA_CIUDAD = 'll=-39.8142,-73.2459&z=14';

@Component({
  imports: [Admin, Favoritos],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly sanitizer = inject(DomSanitizer);

  /** Lugar buscado; vacío muestra la ciudad completa. */
  protected readonly lugar = signal('');

  private readonly lugares = inject(Lugares);

  /** Indica si el lugar buscado ya está en favoritos. */
  protected readonly esFavorito = computed(() => {
    const buscado = this.lugar().toLocaleLowerCase('es');
    return this.lugares
      .lista()
      .some((l) => [l.nombre, textoBusqueda(l)].some((t) => t.toLocaleLowerCase('es') === buscado));
  });

  protected readonly mapaUrl = computed(() => {
    const lugar = this.lugar();
    // Se agrega la ciudad para que Google no devuelva lugares homónimos de otras partes.
    const vista = lugar ? `q=${encodeURIComponent(`${lugar}, Valdivia, Chile`)}` : VISTA_CIUDAD;
    // Seguro: el dominio es fijo y el texto del usuario va codificado como parámetro.
    return this.sanitizer.bypassSecurityTrustResourceUrl(`${MAPA}?${vista}&hl=es&output=embed`);
  });

  protected buscar(evento: Event, texto: string): void {
    evento.preventDefault();
    this.lugar.set(texto.trim());
  }

  protected verFavorito(lugar: Lugar, campo: HTMLInputElement, cabecera: HTMLElement): void {
    campo.value = lugar.nombre;
    this.lugar.set(textoBusqueda(lugar));
    cabecera.scrollIntoView();
  }

  protected verCiudad(campo: HTMLInputElement): void {
    campo.value = '';
    this.lugar.set('');
    campo.focus();
  }
}
