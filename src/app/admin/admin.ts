import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Lugar, Lugares } from '../lugares';

/** Completa "https://" si falta. Devuelve null si no es una dirección web válida. */
function normalizarWeb(texto: string): string | null {
  const web = texto.trim();
  if (!web) return '';
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(web) ? web : `https://${web}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}

const conTexto = (c: AbstractControl<string>) => (c.value.trim() ? null : { vacio: true });
const webValida = (c: AbstractControl<string>) =>
  normalizarWeb(c.value) === null ? { web: true } : null;

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-admin',
  styleUrl: './admin.scss',
  templateUrl: './admin.html',
})
export class Admin {
  protected readonly lugares = inject(Lugares);
  protected readonly categorias = [
    'Naturaleza',
    'Comida y café',
    'Cultura',
    'Paseos',
    'Compras',
    'Servicios',
    'Otro',
  ];

  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', conTexto],
    categoria: 'Paseos',
    direccion: '',
    info: ['', conTexto],
    horario: '',
    web: ['', webValida],
  });

  protected readonly editandoId = signal<string | null>(null);
  protected readonly porEliminar = signal<string | null>(null);
  protected readonly aviso = signal('');

  private readonly panel = viewChild.required<ElementRef<HTMLDialogElement>>('panel');
  private readonly nombre = viewChild.required<ElementRef<HTMLInputElement>>('nombre');
  private readonly info = viewChild.required<ElementRef<HTMLTextAreaElement>>('info');

  /** Con un nombre, abre el formulario listo para agregar ese lugar. */
  abrir(nombre = ''): void {
    this.aviso.set('');
    this.porEliminar.set(null);
    if (nombre) {
      this.limpiar();
      this.form.controls.nombre.setValue(nombre.slice(0, 80));
    }
    this.panel().nativeElement.showModal();
    if (nombre) this.info().nativeElement.focus();
  }

  protected cerrar(): void {
    this.panel().nativeElement.close();
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.aviso.set('');
      return;
    }
    const v = this.form.getRawValue();
    const datos = {
      nombre: v.nombre.trim(),
      categoria: v.categoria,
      direccion: v.direccion.trim(),
      info: v.info.trim(),
      horario: v.horario.trim(),
      web: normalizarWeb(v.web) ?? '',
    };
    const id = this.editandoId();
    const guardado = id ? this.lugares.editar(id, datos) : this.lugares.agregar(datos);
    if (!guardado) {
      this.avisarError();
      return;
    }
    this.limpiar();
    this.aviso.set(id ? `Cambios guardados en ${datos.nombre}.` : `${datos.nombre} agregado.`);
  }

  protected editar(lugar: Lugar): void {
    this.editandoId.set(lugar.id);
    this.porEliminar.set(null);
    this.aviso.set('');
    this.form.reset(lugar);
    this.nombre().nativeElement.focus();
  }

  protected limpiar(): void {
    this.editandoId.set(null);
    this.aviso.set('');
    this.form.reset();
  }

  protected eliminar(lugar: Lugar): void {
    this.porEliminar.set(null);
    if (!this.lugares.eliminar(lugar.id)) {
      this.avisarError();
      return;
    }
    if (this.editandoId() === lugar.id) this.limpiar();
    this.aviso.set(`${lugar.nombre} eliminado.`);
  }

  protected conError(campo: 'nombre' | 'info' | 'web'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  private avisarError(): void {
    this.aviso.set('El navegador no permitió guardar. Revisa si estás en modo privado.');
  }
}
