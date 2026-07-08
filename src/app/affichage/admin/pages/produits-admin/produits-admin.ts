import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceProduitAdmin, Produit } from '../../../../services/admin/produit-admin.service';

@Component({
  selector: 'app-produits-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produits-admin.html'
})
export class ProduitsAdmin implements OnInit {
  
  private serviceProduit = inject(ServiceProduitAdmin);
  
  produits: Produit[] = [];
  produitsFiltres: Produit[] = [];
  termeRecherche = '';
  modalVisible = false;
  modalTitre = '';
  modalicone = '';
  produitCourant: Produit = this.produitVide();
  chargement = false;
  
  // Upload image
  imagePreview: string | null = null;
  imageFile: File | null = null;

  ngOnInit(): void {
    this.chargerProduits();
  }

  produitVide(): Produit {
    return { nom: '', description: '', prix: 0, imageUrl: '', categorie: '', unite: '', stock: 0 };
  }

  async chargerProduits() {
    this.chargement = true;
    this.produits = await this.serviceProduit.getProduits();
    this.produitsFiltres = [...this.produits];
    this.chargement = false;
  }

  rechercher() {
    const terme = this.termeRecherche.toLowerCase();
    this.produitsFiltres = this.produits.filter(p => 
      p.nom.toLowerCase().includes(terme) || p.categorie.toLowerCase().includes(terme)
    );
  }

  supprimerImage() {
    this.imagePreview = null;
    this.produitCourant.imageUrl = '';
  }

  ouvrirModal(produit?: Produit) {
    if (produit) {
      this.modalTitre = ' Modifier le produit';
      this.produitCourant = { ...produit };
      this.imagePreview = produit.imageUrl;
      this.modalicone = 'fas fa-edit';

    } else {
      this.modalTitre = ' Ajouter un produit';
      this.produitCourant = this.produitVide();
      this.imagePreview = null;
      this.modalicone = 'fas fa-plus';
    }
    this.modalVisible = true;
  }

  fermerModal() {
    this.modalVisible = false;
    this.produitCourant = this.produitVide();
    this.imagePreview = null;
  }


onFileSelected(event: any) {
  const file = event.target.files[0];
  if (file) {
    this.imageFile = file;
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.imagePreview = e.target.result;
    };
    reader.readAsDataURL(file);
  }
}

async sauvegarder() {
  if (!this.produitCourant.nom) {
    alert('Veuillez saisir un nom');
    return;
  }
  
  this.chargement = true;
  
  try {
    if (this.produitCourant.id) {
      await this.serviceProduit.modifierProduit(
        this.produitCourant.id, 
        this.produitCourant, 
        this.imageFile || undefined
      );
    } else {
      if (!this.imageFile) {
        alert('Veuillez sélectionner une image');
        this.chargement = false;
        return;
      }
      await this.serviceProduit.creerProduit(this.produitCourant, this.imageFile);
    }
    
    await this.chargerProduits();
    this.fermerModal();
    this.imageFile = null;
  } catch (error) {
    console.error('Erreur:', error);
    console.log('Erreur lors de la sauvegarde');
  } finally {
    this.chargement = false;
  }
}

  async supprimer(produit: Produit) {
      console.log(`Suppression du "${produit.nom}" `);
      await this.serviceProduit.supprimerProduit(produit.id!);
      await this.chargerProduits();
  }
}