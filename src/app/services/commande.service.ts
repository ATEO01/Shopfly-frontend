import { Injectable, inject, Injector } from '@angular/core';
import { ServiceAuthentification } from './auth.service';
import { ServicePanier } from './panier.service';
import { ConfigService } from './config.service';

export interface CommandeItem {
  id: number;
  produitNom: string;
  prix: number;
  quantite: number;
  sousTotal: number;
}

export interface Commande {
  id: number;
  utilisateurId?: number;
  utilisateurNom?: string;
  utilisateurEmail?: string;
  montantTotal: number;
  statut: string;
  modePaiement?: string;
  dateCommande: string;
  adresseLivraison?: string;
  items: CommandeItem[];
}

@Injectable({ providedIn: 'root' })
export class ServiceCommande {
  private configService = inject(ConfigService);
  private apiUrlClient = `${this.configService.getClientUrl()}/commandes`;
  private apiUrlAdmin = `${this.configService.getAdminUrl()}/commandes`;
  private injector = inject(Injector);
  private _authService: ServiceAuthentification | null = null;
  private _panierService: ServicePanier | null = null;

  private get authService(): ServiceAuthentification {
    if (!this._authService) {
      this._authService = this.injector.get(ServiceAuthentification);
    }
    return this._authService;
  }

  private get panierService(): ServicePanier {
    if (!this._panierService) {
      this._panierService = this.injector.get(ServicePanier);
    }
    return this._panierService;
  }

  private async getToken(): Promise<string> {
    const user = this.authService.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async getMesCommandes(): Promise<Commande[]> {
    const token = await this.getToken();
    const reponse = await fetch(this.apiUrlClient, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async creerCommande(adresseLivraison: string): Promise<any> {
    const token = await this.getToken();
    const panier = await this.panierService.getPanier();
    const commandeData = {
      adresseLivraison,
      items: panier.items,
      montantTotal: panier.total
    };
    const reponse = await fetch(`${this.apiUrlClient}/creer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(commandeData)
    });
    return reponse.json();
  }

  async annulerCommande(commandeId: number): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrlClient}/${commandeId}/annuler`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async getRecapitulatif(): Promise<any> {
    const panier = await this.panierService.getPanier();
    return {
      items: panier.items || [],
      total: panier.total || 0,
      nombreArticles: panier.nombreArticles || 0
    };
  }

  async getAllCommandes(): Promise<Commande[]> {
    const token = await this.getToken();
    const reponse = await fetch(this.apiUrlAdmin, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

async initierPaiement(commandeId: number, modePaiement: string, numeroTelephone: string, reference: string): Promise<any> {
  const token = await this.getToken();
  const reponse = await fetch(`${this.apiUrlClient}/${commandeId}/initier-paiement`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ modePaiement, numeroTelephone, referencePaiement: reference })
  });
  return reponse.json();
}

async updateStatut(commandeId: number, statut: string): Promise<any> {
  const token = await this.getToken();
  const reponse = await fetch(`${this.apiUrlAdmin}/${commandeId}/statut`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ statut })
  });
  return reponse.json();
}

// ✅ Mettre à jour le statut d'une commande (client)
async updateStatutClient(commandeId: number, statut: string): Promise<any> {
  const token = await this.getToken();
  const reponse = await fetch(`${this.apiUrlClient}/${commandeId}/statut`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ statut })
  });
  return reponse.json();
}

// Marquer une commande comme prête (admin)
async marquerPret(commandeId: number): Promise<any> {
  const token = await this.getToken();
  const reponse = await fetch(`${this.apiUrlAdmin}/${commandeId}/pret`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return reponse.json();
}

// Annuler une commande (admin)
async annulerCommandeAdmin(commandeId: number): Promise<any> {
  const token = await this.getToken();
  const reponse = await fetch(`${this.apiUrlAdmin}/${commandeId}/annuler`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return reponse.json();
}


  formaterDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }
  getStatutClass(statut: string): string {
    switch(statut) {
        case 'EN_ATTENTE': return 'bg-gray-100 text-gray-700';
        case 'EN_COURS_DE_PREPARATION': return 'bg-blue-100 text-blue-700';
        case 'PRET': return 'bg-green-100 text-green-700';
        case 'EN_COURS_DE_LIVRAISON': return 'bg-orange-100 text-orange-700';
        case 'LIVRE': return 'bg-green-100 text-green-700';
        case 'ANNULEE': return 'bg-red-100 text-red-700';
        default: return 'bg-gray-100 text-gray-700';
    }
}

getStatutIcone(statut: string): string {
    switch(statut) {
        case 'EN_ATTENTE': return '⏳';
        case 'EN_COURS_DE_PREPARATION': return '🔧';
        case 'PRET': return '✅';
        case 'EN_COURS_DE_LIVRAISON': return '🚚';
        case 'LIVRE': return '📦';
        case 'ANNULEE': return '❌';
        default: return '📋';
    }
}

getStatutLabel(statut: string): string {
    switch(statut) {
        case 'EN_ATTENTE': return 'En attente de paiement';
        case 'EN_COURS_DE_PREPARATION': return 'En cours de préparation';
        case 'PRET': return 'Prête';
        case 'EN_COURS_DE_LIVRAISON': return 'En cours de livraison';
        case 'LIVRE': return 'Livrée';
        case 'ANNULEE': return 'Annulée';
        default: return statut;
    }
}
}