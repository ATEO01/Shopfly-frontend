// Ce fichier sert 

import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ServiceAuthentification } from '../../../../services/auth.service';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './connexion.html',
  styleUrls: ['./connexion.css']
})
export class ComposantConnexion {
  private fb = inject(FormBuilder);
  private serviceAuth = inject(ServiceAuthentification);
  
  basculerVersInscription = output<void>();
  connexionReussie = output<void>();
  motDePasseVisible:boolean = false;
  
  formulaireConnexion: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
    seSouvenirDeMoi: [false]
  });

  // Avantages Shopify
  avantages = [
    { icone: '🎁', titre: 'Offres exclusives membres', description: 'Accédez à des promotions réservées aux membres' },
    { icone: '🚚', titre: 'Livraison express 48h', description: 'Livraison rapide partout au Camenroun' },
    { icone: '❤️', titre: 'Liste de souhaits & favoris', description: 'Sauvegardez vos produits préférés' },
    { icone: '📦', titre: 'Suivi commandes en temps réel', description: 'Suivez vos colis en direct' }
  ];
  
  
  get messageErreur() {
    return this.serviceAuth.messageErreur;
  }

  get chargement() {
    return this.serviceAuth.chargement;
  }

  async onSubmit() {
    if (this.formulaireConnexion.valid) {
      const { email, motDePasse, seSouvenirDeMoi } = this.formulaireConnexion.value;
      const utilisateur = await this.serviceAuth.connexion(email, motDePasse);
      if (utilisateur) {
        this.connexionReussie.emit();
      }
    }
  }

  basculerVisibiliteMotDePasse() {
    this.motDePasseVisible = !this.motDePasseVisible;
  }
}