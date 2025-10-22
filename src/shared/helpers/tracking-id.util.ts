export function generateTrackingId(shipmentId: number): string {
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `TRK-${shipmentId}-${randomPart}`;
}
