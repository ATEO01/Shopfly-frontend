//ce fifhier permet de gerer tous ce qui concerne les comptes utilisateurs

import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  User
} from 'firebase/auth';
import { authFirebase } from './firebase.config';
import { Router } from '@angular/router';
import { ConfigService } from './config.service';
import { PanierVisiteurService } from './panier-visiteur.service';
import { ServicePanier } from './panier.service';
import { user } from '@angular/fire/auth';


@Injectable({ providedIn: 'root' })
export class ServiceAuthentification {
  private auth = authFirebase;
  private routeur = inject(Router);
  private configService = inject(ConfigService);
  private apiUrl = this.configService.getAuthUrl();
 
private platformId = inject(PLATFORM_ID);
private panierVisiteurService = inject(PanierVisiteurService);
private panierClientService = inject(ServicePanier);
  
  utilisateurCourant = signal<User | null>(null);
  messageErreur = signal<string>('');
  chargement = signal<boolean>(false);
  estModeConnexion = signal<boolean>(true);
  role = signal<string>('VISITEUR');

  constructor() {
    this.auth.onAuthStateChanged(async utilisateur => {
      this.utilisateurCourant.set(utilisateur);
      // if (utilisateur) {
      //   await this.chargerRole();
      // }
    });
  }

  private async getToken(): Promise<string> {
    const user = this.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  // async chargerRole() {
  //   const token = await this.getToken();
  //   if (!token) return;
  //   try {
  //     const response = await fetch(`${this.apiUrl}/role`, {
  //       headers: { Authorization: `Bearer ${token}` }
  //     });
  //     const data = await response.json();
  //     this.role.set(data.role);
  //     console.log('Rôle chargé:', data.role);
  //   } catch (error) {
  //     console.error('Erreur chargement rôle:', error);
  //   }
  // }

  async someMethod() {
    const token = await this.getToken();
    const panier = await this.panierVisiteurService.getPanier();
  }

  basculerMode() {
    this.estModeConnexion.update(mode => !mode);
    this.messageErreur.set('');
  }

  async inscription(email: string, motDePasse: string, prenom: string, nom: string) {
    this.chargement.set(true);
    this.messageErreur.set('');
    
    try {
      const resultat = await createUserWithEmailAndPassword(this.auth, email, motDePasse);
      await updateProfile(resultat.user, { displayName: `${prenom} ${nom}` });
      await sendEmailVerification(resultat.user);
      
      const token = await resultat.user.getIdToken();
      await fetch(`${this.configService.getAuthUrl()}/inscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          firebaseUid: resultat.user.uid,
          email: email,
          prenom: prenom,
          nom: nom,
          firebaseToken: token
        })
      });
      
      return resultat.user;
    } catch (erreur: any) {
      this.messageErreur.set(erreur.message);
      return null;
    } finally {
      this.chargement.set(false);
    }
  }


// Dans la méthode connexion, après avoir récupéré le rôle on ajoute la synchronisation des paniers
async connexion(email: string, motDePasse: string) {
  this.chargement.set(true);
  this.messageErreur.set('');
  
  try {
    const resultat = await signInWithEmailAndPassword(this.auth, email, motDePasse);
    
    // if (!resultat.user.emailVerified) {
    //   this.messageErreur.set('Veuillez vérifier votre email avant de vous connecter.');
    //   return null;
    // }

    this.utilisateurCourant.set(resultat.user);
    
    const token = await resultat.user.getIdToken();
    //console.log(token);
    const reponse = await fetch(`${this.apiUrl}/role`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await reponse.json();
    
    console.log(data.role);

    localStorage.setItem('userRole', data.role);
    this.role.set(data.role);
    
    // Synchroniser les paniers si l'utilisateur est CLIENT
    if (data.role === 'CLIENT') {
      await this.panierVisiteurService.synchroniserAvecBackend(this.panierClientService, this);
    }
    
    // Redirection
    if (data.role === 'ADMIN_PRINCIPAL' || data.role === 'ADMIN') {
      this.routeur.navigate(['/admin/produits']);
    } else if (data.role === 'CLIENT') {
      this.routeur.navigate(['/client/produits']);
    } else {
      this.routeur.navigate(['/visiteur/accueil-visiteur']);
    }
    
    return resultat.user;
  } catch (erreur: any) {
    this.messageErreur.set(erreur.message);
    return null;
  } finally {
    this.chargement.set(false);
  }
}
  async deconnexion() {
    await signOut(this.auth);
    this.role.set('VISITEUR');
    this.routeur.navigate(['/visteur/accueil-visiteur']);
  }

  async renvoyerEmailVerification() {
    const utilisateur = this.utilisateurCourant();
    if (utilisateur) {
      await sendEmailVerification(utilisateur);
    }
  }

  estConnecteEtVerifie(): boolean {
    const utilisateur = this.utilisateurCourant();
    return utilisateur !== null && utilisateur.emailVerified === true;
  }

  getNomComplet(): string {
    const utilisateur = this.utilisateurCourant();
    return utilisateur?.displayName || 'Utilisateur';
  }

  getEmail(): string {
    const utilisateur = this.utilisateurCourant();
    return utilisateur?.email || '';
  }

  getRole(): string {
    // Récupérer le rôle depuis le localStorage
    if(isPlatformBrowser(this.platformId)){
      const role = localStorage.getItem('userRole');
      return role || 'VISITEUR';
    }
    return 'VISITEUR';
  }
}