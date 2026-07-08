import { Injectable, inject } from '@angular/core';
import { ServiceAuthentification } from '../auth.service';
import { ConfigService } from '../config.service';

export interface CommandeLivraison {
  id: number;
  reference: string;
  montantTotal: number;
  clientNom: string;
  clientEmail: string;
  adresseLivraison: string;
}

export interface Livraison {
  id: number;
  reference: string;
  statut: string;
  dateCreation: string;
  dateTerminaison: string | null;
  commandes: CommandeLivraison[];
}

@Injectable({ providedIn: 'root' })
export class LivraisonAdminService {
  private configService = inject(ConfigService);
  private apiUrl = `${this.configService.getApiUrl()}/admin/livraisons`;
  private authService = inject(ServiceAuthentification);

  private async getToken(): Promise<string> {
    const user = this.authService.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async getLivraisons(): Promise<Livraison[]> {
    const token = await this.getToken();
    const reponse = await fetch(this.apiUrl, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async getCommandesDisponibles(): Promise<CommandeLivraison[]> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/commandes-disponibles`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async creerLivraison(commandesIds: number[]): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ commandesIds })
    });
    return reponse.json();
  }

  async updateStatut(livraisonId: number, statut: string): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/${livraisonId}/statut?statut=${statut}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }
}