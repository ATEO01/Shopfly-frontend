import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceCommande, Commande } from '../../../../services/commande.service';

@Component({
  selector: 'app-commande-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commandes-admin.html'
})
export class CommandeAdmin implements OnInit {
  
  private commandeService = inject(ServiceCommande);
  
  commandes: Commande[] = [];
  commandesFiltres: Commande[] = [];
  commandeSelectionnee: Commande | null = null;
  
  termeRecherche = '';
  filtreStatut = 'TOUS';
  chargement = true;
  modalVisible = false;
  
  // Pour le changement de statut
  nouveauStatut: string = '';
  statutsDisponibles = [
    { valeur: 'EN_ATTENTE', label: '⏳ En attente de paiement' },
    { valeur: 'EN_COURS_DE_PREPARATION', label: '🔧 En cours de préparation' },
    { valeur: 'PRET', label: '✅ Prête' },
    { valeur: 'EN_COURS_DE_LIVRAISON', label: '🚚 En cours de livraison' },
    { valeur: 'LIVRE', label: '📦 Livrée' },
    //{ valeur: 'ANNULEE', label: '❌ Annulée' }
  ];
  
  statutsFiltres = [
    { valeur: 'TOUS', label: '📋 Tous' },
    { valeur: 'EN_ATTENTE', label: '⏳ En attente' },
    { valeur: 'EN_COURS_DE_PREPARATION', label: '🔧 En préparation' },
    { valeur: 'PRET', label: '✅ Prête' },
    { valeur: 'EN_COURS_DE_LIVRAISON', label: '🚚 En livraison' },
    { valeur: 'LIVRE', label: '📦 Livrée' },
    //{ valeur: 'ANNULEE', label: '❌ Annulée' }
  ];

  ngOnInit(): void {
    this.chargerCommandes();
  }

  async chargerCommandes() {
    this.chargement = true;
    this.commandes = await this.commandeService.getAllCommandes();
    this.appliquerFiltres();
    this.chargement = false;
  }

  appliquerFiltres() {
    let resultats = [...this.commandes];
    
    if (this.filtreStatut !== 'TOUS') {
      resultats = resultats.filter(c => c.statut === this.filtreStatut);
    }
    
    if (this.termeRecherche) {
      const terme = this.termeRecherche.toLowerCase();
      resultats = resultats.filter(c => 
        c.utilisateurNom?.toLowerCase().includes(terme) ||
        c.utilisateurEmail?.toLowerCase().includes(terme) ||
        c.id.toString().includes(terme)
      );
    }
    
    this.commandesFiltres = resultats;
  }

  onRecherche() {
    this.appliquerFiltres();
  }

  onFiltreStatut() {
    this.appliquerFiltres();
  }

  ouvrirModal(commande: Commande) {
    this.commandeSelectionnee = commande;
    this.nouveauStatut = commande.statut;
    this.modalVisible = true;
  }

  fermerModal() {
    this.modalVisible = false;
    this.commandeSelectionnee = null;
  }

  // ✅ Changer le statut manuellement
  async changerStatut() {
    if (!this.commandeSelectionnee || this.nouveauStatut === this.commandeSelectionnee.statut) {
      return;
    }
    
    console.log(`Changement de statut de la commande #${this.commandeSelectionnee.id} de "${this.getStatutLabel(this.commandeSelectionnee.statut)}" vers "${this.getStatutLabel(this.nouveauStatut)}" ?`);
      const resultat = await this.commandeService.updateStatut(this.commandeSelectionnee.id, this.nouveauStatut);
      if (resultat.success) {
        await this.chargerCommandes();
        this.fermerModal();
      } else {
        console.log('Erreur: ' + resultat.message);
      }
  }

  // ✅ Marquer comme prête (raccourci)
  async marquerPret(commande: Commande) {
    console.log(`Marquer la commande #${commande.id} comme prête ?`)
      const resultat = await this.commandeService.marquerPret(commande.id);
      if (resultat.success) {
        await this.chargerCommandes();
        this.fermerModal();
      } else {
        console.log('Erreur: ' + resultat.message);
      }
  }

  // ✅ Annuler une commande
  async annulerCommande(commande: Commande) {
    console.log(`Annuler la commande #${commande.id} ?`);
      const resultat = await this.commandeService.annulerCommandeAdmin(commande.id);
      if (resultat.success) {
        await this.chargerCommandes();
        this.fermerModal();
      } else {
        console.log('Erreur: ' + resultat.message);
      }
  }

  getStatutClass(statut: string): string {
    switch(statut) {
      case 'EN_ATTENTE': return 'bg-red-100 text-red-700';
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

  formaterDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}