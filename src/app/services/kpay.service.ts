import { Injectable, inject } from '@angular/core';
import { ServiceAuthentification } from './auth.service';
import { ConfigService } from './config.service';

@Injectable({ providedIn: 'root' })
export class KPayService {
  private configService = inject(ConfigService);
  private apiUrl = `${this.configService.getApiUrl()}/paiements`;
  private authService = inject(ServiceAuthentification);

  private async getToken(): Promise<string> {
    const user = this.authService.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async initierPaiement(montant: number, externalId: string, telephone: string, operateur: string): Promise<any> {
    const token = await this.getToken();
    const response = await fetch(`${this.apiUrl}/initier`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ montant, externalId, telephone, operateur })
    });
    return response.json();
  }

  async verifierPaiement(paymentId: string): Promise<any> {
    const token = await this.getToken();
    const response = await fetch(`${this.apiUrl}/verifier/${paymentId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  }
}