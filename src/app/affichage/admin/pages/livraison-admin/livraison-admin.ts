import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LivraisonAdminService, Livraison, CommandeLivraison } from '../../../../services/admin/livraison-admin.service';
import { Console } from 'console';

@Component({
  selector: 'app-livraison-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './livraison-admin.html'
})
export class LivraisonAdmin implements OnInit {
  
  private livraisonService = inject(LivraisonAdminService);
  
  livraisons: Livraison[] = [];
  commandesDisponibles: CommandeLivraison[] = [];
  commandesSelectionnees: Set<number> = new Set();
  // J'ai utilisé set au lieu de number[] car si on fait un push avec number par exemple de 5 deux fois on l'aura deux fois alors qu'avec set si on fait un add de 5 deux fois on aura 5 une seule fois
  modalVisible = false;
  chargement = true;

  ngOnInit(): void {
    this.chargerLivraisons();
  }

  async chargerLivraisons() {
    this.chargement = true;
    this.livraisons = await this.livraisonService.getLivraisons();
    this.chargement = false;
  }

  async ouvrirModal() {
    this.commandesDisponibles = await this.livraisonService.getCommandesDisponibles();
    this.commandesSelectionnees.clear(); // Vider tout
    this.modalVisible = true;
  }

  fermerModal() {
    this.modalVisible = false;
  }

  toggleCommande(commandeId: number) {
    if (this.commandesSelectionnees.has(commandeId)) { // Vérifie si la commande a déjà été ajouté
      this.commandesSelectionnees.delete(commandeId);// Rétire la livraison
    } else {
      this.commandesSelectionnees.add(commandeId);// Ajoute la livraison
    }
  }

  estSelectionnee(commandeId: number): boolean {
    return this.commandesSelectionnees.has(commandeId);
  }

  async ajouterLivraison() {
    if (this.commandesSelectionnees.size === 0) {
      console.log('Veuillez sélectionner au moins une commande');
      return;
    }
    
    const commandesIds = Array.from(this.commandesSelectionnees);
    const resultat = await this.livraisonService.creerLivraison(commandesIds);
    
    if (resultat.success) {
      console.log('✅ Livraison créée avec succès');
      this.fermerModal();
      await this.chargerLivraisons();
    } else {
      console.log('❌ Erreur: ' + resultat.message);
    }
  }

  async changerStatut(livraison: Livraison, nouveauStatut: string) {
    console.log(`Changer le statut de la livraison "${livraison.reference}" en "${nouveauStatut}" ?`)
      const resultat = await this.livraisonService.updateStatut(livraison.id, nouveauStatut);
      if (resultat.success) {
        await this.chargerLivraisons();
      } else {
        alert('Erreur: ' + resultat.message);
      }
  }

  getStatutClass(statut: string): string {
    return statut === 'TERMINEE' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700';
  }

  getStatutIcone(statut: string): string {
    return statut === 'TERMINEE' ? '✅' : '⏳';
  }

  formaterDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  }
}