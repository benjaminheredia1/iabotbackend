export interface TotemLoginWebhookDto {
  imei: string;
  locationId: number;
  clientId: number;
  licenseKey: string;
  timestamp: string;
  event: string;
}
