import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceCommande, Commande } from '../../../../services/commande.service';
import { KPayService } from '../../../../services/kpay.service';

@Component({
  selector: 'app-commande-client',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commande-client.html'
})
export class CommandeClient implements OnInit {
  
  private commandeService = inject(ServiceCommande);
  private kpayService = inject(KPayService);
  
  commandes: Commande[] = [];
  commandesFiltres:Commande[] = [];
  commandeSelectionnee: Commande | null = null;
  termeRecherche = '';
  filtreStatut = 'TOUS';
  chargement = true;
  paiementEnCours = false;
  
  // Modal détails
  modalDetailsVisible = false;
  
  // Modal paiement
  modalPaiementVisible = false;
  commandeEnCours: Commande | null = null;
  moyenPaiement: 'MTN' | 'ORANGE' = 'MTN';
  numeroTelephone = '';
  erreurPaiement = '';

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
    this.commandes = await this.commandeService.getMesCommandes();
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

  // Ouvrir le modal de détails
  ouvrirModalDetails(commande: Commande) {
    this.commandeSelectionnee = commande;
    this.modalDetailsVisible = true;
  }

  preventPropagation(){
    this.modalDetailsVisible = false;
    this.commandeSelectionnee = null;
  }

  fermerModalDetails() {
    this.modalDetailsVisible = false;
    this.commandeSelectionnee = null;
  }

  // Ouvrir le modal de paiement
  ouvrirModalPaiement(commande: Commande) {
    this.commandeEnCours = commande;
    this.moyenPaiement = 'MTN';
    this.numeroTelephone = '';
    this.erreurPaiement = '';
    this.modalPaiementVisible = true;
  }

  fermerModalPaiement() {
    this.modalPaiementVisible = false;
    this.commandeEnCours = null;
  }

  // Effectuer le paiement
  async effectuerPaiement() {
    if (!this.numeroTelephone) {
      this.erreurPaiement = 'Veuillez entrer votre numéro de téléphone';
      return;
    }
    
    if (this.numeroTelephone.length < 9) {
      this.erreurPaiement = 'Numéro de téléphone invalide';
      return;
    }
    
    if (!this.commandeEnCours) return;
    
    this.paiementEnCours = true;
    this.erreurPaiement = '';
    
    const reference = `KPAY_${this.commandeEnCours.id}_${Date.now()}`;
    
    try {
      // 1. Initialiser le paiement avec KPay
      const paiement = await this.kpayService.initierPaiement(
        this.commandeEnCours.montantTotal,
        reference,
        this.numeroTelephone,
        this.moyenPaiement
      );
      
      // 2. Enregistrer les infos de paiement en base
      await this.commandeService.initierPaiement(
        this.commandeEnCours.id,
        this.moyenPaiement,
        this.numeroTelephone,
        reference
      );
      
      // 3. Vérifier le statut du paiement
      this.verifierPaiement(this.commandeEnCours.id, paiement.paymentId);
      
    } catch (error) {
      console.error('Erreur paiement:', error);
      this.erreurPaiement = 'Erreur lors de l\'initialisation du paiement';
      this.paiementEnCours = false;
    }
  }

async simulerPaiement() {
  if (!this.commandeEnCours) return;
  
  this.paiementEnCours = true;
  this.erreurPaiement = '';
  
  const reference = `SIMU_${this.commandeEnCours.id}_${Date.now()}`;
  
  try {
    // 1. Enregistrer le paiement en base
    await this.commandeService.initierPaiement(
      this.commandeEnCours.id,
      this.moyenPaiement,
      this.numeroTelephone || '690000001',
      reference
    );
    
    // 2. Simuler un délai de paiement (2 secondes)
    setTimeout(async () => {
      // 3. Mettre à jour le statut de la commande
      await this.commandeService.updateStatutClient(this.commandeEnCours!.id, 'PAYEE');
      
      console.log('✅ Paiement simulé avec succès !');
      this.paiementEnCours = false;
      this.fermerModalPaiement();
      await this.chargerCommandes();
      //alert('✅ Paiement simulé avec succès !');
    }, 2000);
    
  } catch (error) {
    console.error('❌ Erreur simulation paiement:', error);
    this.erreurPaiement = 'Erreur lors de la simulation';
    this.paiementEnCours = false;
  }
}

  async verifierPaiement(commandeId: number, paymentId: string) {
    let tentative = 0;
    const maxTentatives = 30;
    const intervalle = 2000;
    
    const interval = setInterval(async () => {
      tentative++;
      
      try {
        const status = await this.kpayService.verifierPaiement(paymentId);
        
        if (status.status === 'SUCCESS') {
          clearInterval(interval);
          await this.commandeService.updateStatut(commandeId, 'PAYEE');
          console.log('✅ Paiement effectué avec succès !');
          this.paiementEnCours = false;
          this.fermerModalPaiement();
          await this.chargerCommandes();
          console.log('✅ Paiement effectué avec succès !');
          
        } else if (status.status === 'FAILED' || status.status === 'CANCELED') {
          clearInterval(interval);
          this.paiementEnCours = false;
          this.erreurPaiement = status.message || 'Le paiement a échoué';
          
        } else if (tentative >= maxTentatives) {
          clearInterval(interval);
          this.paiementEnCours = false;
          this.erreurPaiement = 'Le paiement a expiré. Veuillez réessayer.';
        }
        
      } catch (error) {
        console.error('Erreur vérification:', error);
      }
    }, intervalle);
  }

  async annulerCommande(commandeId: number) {
    console.log('Annulation de la commande ');
      const resultat = await this.commandeService.annulerCommande(commandeId);
      if (resultat.success) {
        await this.chargerCommandes();
      } else {
        console.log('Erreur: ' + resultat.message);
      }
  }

  getStatutClass(statut: string): string {
    switch(statut) {
      case 'EN_ATTENTE': return 'bg-orange-100 text-orange-700';
      case 'EN_COURS_DE_PREPARATION': return 'bg-blue-100 text-blue-700';
      case 'PRET': return 'bg-green-100 text-green-700';
      case 'EN_COURS_DE_LIVRAISON': return 'bg-purple-100 text-purple-700';
      case 'PAYEE': return 'bg-green-100 text-green-700';
      case 'LIVRE': return 'bg-blue-100 text-blue-700';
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
      case 'PAYEE': return '✅';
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
      case 'PAYEE': return 'Payée';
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