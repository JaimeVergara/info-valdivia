import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export interface Lugar {
  id: string;
  nombre: string;
  categoria: string;
  direccion: string;
  info: string;
  horario: string;
  web: string;
}

export type DatosLugar = Omit<Lugar, 'id'>;

/** Texto con el que se busca un lugar en el mapa. */
export const textoBusqueda = (l: Lugar) => [l.nombre, l.direccion].filter(Boolean).join(', ');

const CLAVE = 'info-valdivia.lugares';

/**
 * Lugares favoritos, guardados solo en este navegador.
 * Para compartirlos con todos los visitantes basta con reemplazar este servicio.
 */
@Injectable({ providedIn: 'root' })
export class Lugares {
  private readonly ventana = inject(DOCUMENT).defaultView!;
  private readonly estado = signal<Lugar[]>(this.leer());

  readonly lista = this.estado.asReadonly();

  constructor() {
    // Mantiene la lista al día si se edita en otra pestaña.
    this.ventana.addEventListener('storage', (evento) => {
      if (evento.key === CLAVE || evento.key === null) this.estado.set(this.leer());
    });
  }

  /** Devuelve false si el navegador no permitió guardar. */
  agregar(datos: DatosLugar): boolean {
    return this.guardar([...this.estado(), { ...datos, id: crypto.randomUUID() }]);
  }

  editar(id: string, datos: DatosLugar): boolean {
    return this.guardar(this.estado().map((l) => (l.id === id ? { ...datos, id } : l)));
  }

  eliminar(id: string): boolean {
    return this.guardar(this.estado().filter((l) => l.id !== id));
  }

  private guardar(lugares: Lugar[]): boolean {
    try {
      this.ventana.localStorage.setItem(CLAVE, JSON.stringify(lugares));
    } catch {
      return false;
    }
    this.estado.set(lugares);
    return true;
  }

  private leer(): Lugar[] {
    try {
      const datos: unknown = JSON.parse(this.ventana.localStorage.getItem(CLAVE) ?? '[]');
      return Array.isArray(datos) ? datos.filter((l) => l?.id && l?.nombre) : [];
    } catch {
      return [];
    }
  }
}
