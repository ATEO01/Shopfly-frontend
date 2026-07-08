import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ServiceAuthentification } from '../../services/auth.service';
import { ComposantConnexion } from './composants/connexion/connexion';
import { ComposantInscription } from './composants/inscription/inscription';

@Component({
  selector: 'app-authentification',
  standalone: true,
  imports: [CommonModule, ComposantConnexion, ComposantInscription],
  templateUrl: './authentification.html'
})
export class PageAuthentification {
  private serviceAuth = inject(ServiceAuthentification);
  private routeur = inject(Router);
  
  estModeConnexion = this.serviceAuth.estModeConnexion;

  basculerMode() {
    this.serviceAuth.basculerMode();
  }

  onConnexionReussie() {
    // Après connexion, rediriger selon le rôle
    const role = this.serviceAuth.getRole();
    if (role === 'ADMIN' || role === 'ADMIN_PRINCIPAL') {
      this.routeur.navigate(['/admin/produits']);
    } else {
      this.routeur.navigate(['/client/produits']);
    }
  }
  
  onInscriptionReussie() {
    // Après inscription, l'utilisateur est déjà connecté
    // Vérifier que l'utilisateur est bien connecté
    const utilisateur = this.serviceAuth.utilisateurCourant();
    
    if (utilisateur) {
      console.log('✅ Utilisateur connecté après inscription:', utilisateur.email);
      
      // ✅ Rediriger vers la page d'accueil client
      this.routeur.navigate(['/client/produits']);
    } else {
      // Si pas connecté (cas improbable), rediriger vers connexion
      console.warn('⚠️ Utilisateur non connecté après inscription');
      this.routeur.navigate(['/authentification']);
    }
  }
}