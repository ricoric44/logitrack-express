import { Injectable, computed, signal } from '@angular/core';

import type { PackagePriority, PackageStatus, WarehousePackage } from '../models/package.model';

const MOCK_PACKAGES: readonly WarehousePackage[] = [
  { id: '3f6c1e2a-8b4d-4c1e-9a7f-1d2e3f4a5b6c', trackingCode: 'LTK-A1B2-ES', destinationHub: 'Madrid (MAD-01)', weightKg: 12.4, priority: 'CRITICAL', status: 'IN_TRANSIT', timestamp: new Date('2026-11-30T07:42:00') },
  { id: '7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d', trackingCode: 'LTK-C3D4-ES', destinationHub: 'Barcelona (BCN-02)', weightKg: 3.1, priority: 'STANDARD', status: 'INSPECTED', timestamp: new Date('2026-11-30T07:55:00') },
  { id: 'b1c2d3e4-f5a6-4b7c-9d8e-0f1a2b3c4d5e', trackingCode: 'LTK-E5F6-ES', destinationHub: 'Valencia (VLC-01)', weightKg: 27.8, priority: 'LOW', status: 'REJECTED', timestamp: new Date('2026-11-30T08:03:00') },
  { id: 'c9d8e7f6-a5b4-4c3d-8e2f-1a0b9c8d7e6f', trackingCode: 'LTK-G7H8-ES', destinationHub: 'Sevilla (SVQ-01)', weightKg: 8.6, priority: 'CRITICAL', status: 'IN_TRANSIT', timestamp: new Date('2026-11-30T08:11:00') },
  { id: 'd4e5f6a7-b8c9-4d0e-9f1a-2b3c4d5e6f7a', trackingCode: 'LTK-J9K0-ES', destinationHub: 'Bilbao (BIO-01)', weightKg: 1.9, priority: 'STANDARD', status: 'IN_TRANSIT', timestamp: new Date('2026-11-30T08:20:00') },
  { id: 'e7f8a9b0-c1d2-4e3f-8a4b-5c6d7e8f9a0b', trackingCode: 'LTK-L1M2-ES', destinationHub: 'Zaragoza (ZAZ-01)', weightKg: 45.0, priority: 'LOW', status: 'IN_TRANSIT', timestamp: new Date('2026-11-30T08:34:00') },
];

/**
 * Fuente única de verdad (modelo del patrón MVVM).
 * El estado es una Signal privada con un array inmutable: nunca se muta, se sustituye.
 */
@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly state = signal<readonly WarehousePackage[]>(MOCK_PACKAGES);

  /** Vista de solo lectura para los componentes. */
  readonly packages = this.state.asReadonly();

  /** Recuento por estado, derivado y memorizado. */
  readonly counters = computed(() => {
    const list = this.state();
    const count = (s: PackageStatus): number => list.filter((p) => p.status === s).length;
    return { inTransit: count('IN_TRANSIT'), inspected: count('INSPECTED'), rejected: count('REJECTED') };
  });

  updateStatus(id: string, newStatus: PackageStatus): void {
    this.state.update((list) => list.map((p) => (p.id === id ? { ...p, status: newStatus } : p)));
  }

  /** Filtro puro reutilizable por la vista. */
  static filter(
    list: readonly WarehousePackage[],
    term: string,
    priority: PackagePriority | 'ALL',
  ): readonly WarehousePackage[] {
    const q = term.trim().toUpperCase();
    return list.filter(
      (p) => (priority === 'ALL' || p.priority === priority) && (q === '' || p.trackingCode.includes(q)),
    );
  }
}
