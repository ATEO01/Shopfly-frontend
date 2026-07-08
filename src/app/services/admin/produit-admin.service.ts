import { Injectable, inject } from '@angular/core';
import { ServiceAuthentification } from '../auth.service';
import { ConfigService } from '../config.service';

export interface Produit {
  id?: number;
  nom: string;
  description: string;
  prix: number;
  imageUrl: string;
  categorie: string;
  unite: string;
  stock: number;
}

@Injectable({ providedIn: 'root' })
export class ServiceProduitAdmin {
  private configService = inject(ConfigService);
  //private backendUrl = `${this.configService.getBackendUrl}`;
  private apiUrl = `${this.configService.getAdminUrl()}/produits`;
  private serviceAuth = inject(ServiceAuthentification);

  private async getToken(): Promise<string> {
    const user = this.serviceAuth.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async getProduits(): Promise<Produit[]> {
  const token = await this.getToken();
  const reponse = await fetch(this.apiUrl, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const produits = await reponse.json();
  
  // Ajouter l'URL complète du backend
  return produits.map((p: any) => ({
    ...p,
    imageUrl: this.configService.getImageUrl(p.imageUrl)
  }));
}

  async creerProduit(produit: Produit, imageFile: File): Promise<any> {
  const token = await this.getToken();
  const formData = new FormData();
  formData.append('nom', produit.nom);
  formData.append('description', produit.description);
  formData.append('prix', produit.prix.toString());
  formData.append('categorie', produit.categorie);
  formData.append('unite', produit.unite);
  formData.append('stock', produit.stock.toString());
  formData.append('imageFile', imageFile);
  
  const reponse = await fetch(this.apiUrl, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  return reponse.json();
}

async modifierProduit(id: number, produit: Produit, imageFile?: File): Promise<any> {
  const token = await this.getToken();
  const formData = new FormData();
  formData.append('nom', produit.nom);
  formData.append('description', produit.description);
  formData.append('prix', produit.prix.toString());
  formData.append('categorie', produit.categorie);
  formData.append('unite', produit.unite);
  formData.append('stock', produit.stock.toString());
  if (imageFile) {
    formData.append('imageFile', imageFile);
  }
  
  const reponse = await fetch(`${this.apiUrl}/${id}`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  return reponse.json();
}

  async supprimerProduit(id: number): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }
}