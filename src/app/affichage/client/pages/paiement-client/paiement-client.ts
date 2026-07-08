import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ServicePanier, PanierResponse } from '../../../../services/panier.service';
import { ServiceAuthentification } from '../../../../services/auth.service';
import { ServiceCommande } from '../../../../services/commande.service';
import { KPayService } from '../../../../services/kpay.service';

@Component({
  selector: 'app-paiement-client',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './paiement-client.html'
})
export class PaiementClient implements OnInit {
  
  private servicePanier = inject(ServicePanier);
  private serviceAuth = inject(ServiceAuthentification);
  private commandeService = inject(ServiceCommande);
  private kpayService = inject(KPayService);
  private routeur = inject(Router);
  
  panier: PanierResponse = { items: [], total: 0, nombreArticles: 0, success: true };
  chargement = true;
  
  // Etapes
  etape: 'recap' | 'adresse' | 'paiement' | 'verification' = 'recap';
  
  // Adresse
  adresse = {
    adresse: '',
    ville: '',
    codePostal: '',
    pays: 'Cameroun'
  };
  
  // Commande
  commandeId: number | null = null;
  
  // Paiement
  moyenPaiement: 'MTN' | 'ORANGE' = 'MTN';
  numeroTelephone = '';
  referencePaiement = '';
  paiementId: string = '';
  paiementEnCours = false;
  paiementStatus: string = '';
  
  erreurMessage = '';

  ngOnInit(): void {
    this.chargerPanier();
  }

  async chargerPanier() {
    this.chargement = true;
    const resultat = await this.servicePanier.getPanier();
    if (resultat && resultat.success) {
      this.panier = resultat;
    }
    this.chargement = false;
  }

  passerAdresse() {
    if (this.panier.items.length === 0) {
      this.erreurMessage = 'Votre panier est vide';
      return;
    }
    this.etape = 'adresse';
    this.erreurMessage = '';
  }

  annuler() {
    this.routeur.navigate(['/client/panier']);
  }

  retour() {
    if (this.etape === 'adresse') {
      this.etape = 'recap';
    } else if (this.etape === 'paiement') {
      this.etape = 'adresse';
    }
    this.erreurMessage = '';
  }

  // ETAPE 1 : Valider l'adresse et créer la commande
  async creerCommande() {
    if (!this.adresse.adresse || !this.adresse.ville) {
      this.erreurMessage = 'Veuillez remplir l\'adresse et la ville';
      return;
    }
    
    this.chargement = true;
    this.erreurMessage = '';
    
    try {
      const adresseComplete = `${this.adresse.adresse}, ${this.adresse.ville}, ${this.adresse.codePostal}, ${this.adresse.pays}`;
      
      const resultat = await this.commandeService.creerCommande(adresseComplete);
      
      if (resultat.success) {
        this.commandeId = resultat.commandeId;
        this.etape = 'paiement';
      } else {
        this.erreurMessage = resultat.message || 'Erreur lors de la création de la commande';
      }
    } catch (error) {
      console.error('Erreur:', error);
      this.erreurMessage = 'Erreur lors de la création de la commande';
    } finally {
      this.chargement = false;
    }
  }

  // ETAPE 2 : Effectuer le paiement
  async effectuerPaiement() {
  if (!this.numeroTelephone) {
    this.erreurMessage = 'Veuillez entrer votre numéro de téléphone';
    return;
  }
  
  if (this.numeroTelephone.length < 9) {
    this.erreurMessage = 'Numéro de téléphone invalide';
    return;
  }
  
  if (!this.commandeId) {
    this.erreurMessage = 'Aucune commande en cours';
    return;
  }
  
  this.paiementEnCours = true;
  this.erreurMessage = '';
  
  const reference = `KPAY_${this.commandeId}_${Date.now()}`;
  this.referencePaiement = reference;
  
  try {
    // ✅ 1. Initialiser le paiement avec KPay
    const paiement = await this.kpayService.initierPaiement(
      this.panier.total,
      reference,
      this.numeroTelephone,
      this.moyenPaiement
    );
    
    this.paiementId = paiement.paymentId || paiement.id;
    console.log('✅ Paiement initialisé:', paiement);
    
    // ✅ 2. Enregistrer dans la base de données
    await this.commandeService.initierPaiement(
      this.commandeId,
      this.moyenPaiement,
      this.numeroTelephone,
      reference
    );
    
    // ✅ 3. Démarrer la vérification du statut
    this.etape = 'verification';
    this.paiementStatus = 'PENDING';
    this.verifierStatutPaiement();
    
  } catch (error: any) {
    console.error('❌ Erreur paiement:', error);
    this.erreurMessage = error.message || 'Erreur lors du paiement';
    this.paiementEnCours = false;
  }
}

simulerPaiement() {
  if (!this.numeroTelephone) {
    this.erreurMessage = 'Veuillez entrer votre numéro de téléphone';
    return;
  }
  
  this.paiementEnCours = true;
  this.erreurMessage = '';
  
  // Simuler un paiement réussi
  setTimeout(async () => {
    this.referencePaiement = 'SIMU_' + Date.now();
    this.paiementEnCours = false;
    this.etape = 'verification';
    this.paiementStatus = 'SUCCESS';
    
    // Mettre à jour la commande
    await this.commandeService.updateStatutClient(this.commandeId!, 'PAYEE');
    
   // alert('✅ Paiement simulé avec succès !');
    this.routeur.navigate(['/client/commandes']);
  }, 2000);
}

  async verifierStatutPaiement() {
    let tentative = 0;
    const maxTentatives = 30;
    const intervalle = 2000;
    
    const interval = setInterval(async () => {
      tentative++;
      
      try {
        const status = await this.kpayService.verifierPaiement(this.paiementId);
        
        if (status.status === 'SUCCESS') {
          clearInterval(interval);
          this.paiementStatus = 'SUCCESS';
          this.paiementEnCours = false;
          
          await this.commandeService.updateStatut(this.commandeId!, 'PAYEE');
          
          console.log('✅ Paiement effectué avec succès !');
          this.routeur.navigate(['/client/commandes']);
          
        } else if (status.status === 'FAILED' || status.status === 'CANCELED') {
          clearInterval(interval);
          this.paiementStatus = 'FAILED';
          this.paiementEnCours = false;
          this.erreurMessage = status.message || 'Le paiement a échoué';
          this.etape = 'paiement';
          
        } else if (tentative >= maxTentatives) {
          clearInterval(interval);
          this.paiementEnCours = false;
          this.erreurMessage = 'Le paiement a expiré. Veuillez réessayer.';
          this.etape = 'paiement';
        }
        
      } catch (error) {
        console.error('Erreur vérification:', error);
      }
    }, intervalle);
  }
}