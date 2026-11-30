/** Prioridad de manipulación del paquete en la cinta. */
export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

/** Estado de inspección del paquete. */
export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

/** Paquete recibido en el almacén de LogiTrack Express. */
export interface WarehousePackage {
  /** Identificador único (UUID v4). */
  readonly id: string;
  /** Código de seguimiento con formato LTK-XXXX-ES. */
  readonly trackingCode: string;
  readonly destinationHub: string;
  readonly weightKg: number;
  readonly priority: PackagePriority;
  readonly status: PackageStatus;
  readonly timestamp: Date;
}

/** Evento que emite la tarjeta de paquete al pulsar una acción rápida. */
export interface StatusChangeEvent {
  id: string;
  newStatus: PackageStatus;
}

/** Valida el formato LTK-XXXX-ES (4 caracteres alfanuméricos en mayúscula). */
export const TRACKING_CODE_PATTERN = /^LTK-[A-Z0-9]{4}-ES$/;
