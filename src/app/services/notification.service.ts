import { Injectable, inject } from '@angular/core';
import { ServiceAuthentification } from './auth.service';
import { ConfigService } from './config.service';

export interface Notification {
  id: number;
  titre: string;
  message: string;
  type: string;
  estLu: boolean;
  data: string;
  dateCreation: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private configService = inject(ConfigService);
  private authService = inject(ServiceAuthentification);

  private getApiUrl(): string {
    return this.configService.getApiUrl();  
  }

  private async getToken(): Promise<string> {
    const user = this.authService.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async getNotifications(): Promise<{ notifications: Notification[]; nonLues: number }> {
    const token = await this.getToken();
    const url = `${this.getApiUrl()}/notifications`; 
    const reponse = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async marquerToutLu(): Promise<void> {
    const token = await this.getToken();
    const url = `${this.getApiUrl()}/notifications/marquer-tout-lu`;
    await fetch(url, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
  }

  async supprimerNotification(notificationId: number): Promise<void> {
    const token = await this.getToken();
    const url = `${this.getApiUrl()}/notifications/${notificationId}`;
    await fetch(url, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
  }

  async supprimerToutesNotifications(): Promise<void> {
    const token = await this.getToken();
    const url = `${this.getApiUrl()}/notifications/tout-supprimer`;
    await fetch(url, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
  }
}