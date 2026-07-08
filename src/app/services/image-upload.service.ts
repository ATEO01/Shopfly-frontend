import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ImageUploadService {
  
  async uploadImage(file: File, nomProduit: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        // Nettoyer le nom du produit
        const nomPropre = nomProduit.toLowerCase()
          .replace(/[éèêë]/g, 'e')
          .replace(/[àâä]/g, 'a')
          .replace(/[ôö]/g, 'o')
          .replace(/[ç]/g, 'c')
          .replace(/[^a-z0-9]/g, '_')
          .replace(/_+/g, '_');
        
        // Date et heure
        const maintenant = new Date();
        const date = maintenant.toISOString().slice(0, 10).replace(/-/g, '');
        const heure = maintenant.toTimeString().slice(0, 8).replace(/:/g, '');
        const nomFichier = `${nomPropre}_${date}_${heure}.jpg`;
        
        // Convertir en base64
        const base64 = e.target.result;
        
        // Sauvegarder dans localStorage (simulation)
        // En production, il faudrait un backend pour écrire le fichier
        localStorage.setItem(`produit_image_${nomFichier}`, base64);
        
        // Retourner le chemin virtuel
        resolve(`assets/images/produits/${nomFichier}`);
      };
      
      reader.onerror = () => reject('Erreur lecture fichier');
      reader.readAsDataURL(file);
    });
  }
}