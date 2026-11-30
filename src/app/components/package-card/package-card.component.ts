import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, input } from '@angular/core';
import { IonBadge, IonButton, IonIcon, IonItem, IonLabel, IonNote } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';

import type { PackageStatus, StatusChangeEvent, WarehousePackage } from '../../models/package.model';

/**
 * Componente de presentación (dumb component): no inyecta servicios.
 * Recibe el paquete por input() y comunica las acciones al padre por @Output.
 */
@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.component.html',
  styleUrls: ['./package-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonItem, IonLabel, IonBadge, IonButton, IonIcon, IonNote, DatePipe, DecimalPipe],
})
export class PackageCardComponent {
  readonly pkg = input.required<WarehousePackage>();

  @Output() readonly statusChange = new EventEmitter<StatusChangeEvent>();

  readonly statusLabel = computed(() => STATUS_LABELS[this.pkg().status]);
  readonly isPending = computed(() => this.pkg().status === 'IN_TRANSIT');

  constructor() {
    addIcons({ checkmarkCircleOutline, closeCircleOutline });
  }

  mark(newStatus: PackageStatus): void {
    this.statusChange.emit({ id: this.pkg().id, newStatus });
  }
}

const STATUS_LABELS: Record<PackageStatus, string> = {
  IN_TRANSIT: 'En tránsito',
  INSPECTED: 'Inspeccionado',
  REJECTED: 'Rechazado',
};
