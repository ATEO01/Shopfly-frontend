import { Injectable, inject } from '@angular/core';
import { ServiceAuthentification } from '../auth.service';
import { ConfigService } from '../config.service';

export interface Utilisateur {
  id: number;
  email: string;
  prenom: string;
  nom: string;
  role: string;
  dateInscription: string;
}

@Injectable({ providedIn: 'root' })
export class ServiceGestionClient {
  private ConfigService = inject(ConfigService);
  private apiUrl = `${this.ConfigService.getApiUrl()}/auth`;
  private serviceAuth = inject(ServiceAuthentification);

  private async getToken(): Promise<string> {
    const user = this.serviceAuth.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async getAllUtilisateurs(): Promise<Utilisateur[]> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/utilisateurs`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async changerRole(utilisateurId: number, nouveauRole: string): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/utilisateurs/${utilisateurId}/role`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ role: nouveauRole })
    });
    return reponse.json();
  }
}