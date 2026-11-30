import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  IonContent, IonHeader, IonItemOption, IonItemOptions, IonItemSliding, IonList,
  IonSearchbar, IonSelect, IonSelectOption, IonTitle, IonToolbar,
} from '@ionic/angular';

import { PackageCardComponent } from '../components/package-card/package-card.component';
import type { PackagePriority, StatusChangeEvent } from '../models/package.model';
import { PackageService } from '../services/package.service';

/**
 * ViewModel de la pantalla de recepción: expone estado derivado (Signals/computed)
 * y delega las mutaciones en PackageService. La plantilla no contiene lógica de negocio.
 */
@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonSelect, IonSelectOption,
    IonList, IonItemSliding, IonItemOptions, IonItemOption, PackageCardComponent,
  ],
})
export class HomePage {
  private readonly service = inject(PackageService);

  readonly search = signal('');
  readonly priority = signal<PackagePriority | 'ALL'>('ALL');
  readonly counters = this.service.counters;

  /** Lista visible: se recalcula solo cuando cambia el estado, el término o la prioridad. */
  readonly visible = computed(() =>
    PackageService.filter(this.service.packages(), this.search(), this.priority()),
  );
  readonly hasFilters = computed(() => this.search().trim() !== '' || this.priority() !== 'ALL');

  onSearch(term: string): void {
    this.search.set(term);
  }

  onStatusChange(event: StatusChangeEvent): void {
    this.service.updateStatus(event.id, event.newStatus);
  }
}
