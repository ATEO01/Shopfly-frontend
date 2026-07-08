import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ServiceAuthentification } from '../../../../services/auth.service';
import { ConfigService } from '../../../../services/config.service';

@Component({
  selector: 'app-inscription',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './inscription.html',
  styleUrls: ['./inscription.css']
})
export class ComposantInscription {
  private fb = inject(FormBuilder);
  public serviceAuth = inject(ServiceAuthentification);  
  private configService = inject(ConfigService);
  
  basculerVersConnexion = output<void>();
  inscriptionReussie = output<void>();
  
  // Signaux pour les étapes
  etapeActuelle = signal(1);
  emailVerifie = signal(false);
  motDePasseVisible = false;
  
  // États pour les boutons
  verificationEnCours = false;
  renvoiEnCours = false;
  
  // Liste des étapes pour l'affichage
  etapes = [
    { numero: 1, titre: 'Remplir le formulaire', icone: '📝', description: 'Créez votre compte' },
    { numero: 2, titre: 'Vérifier votre email', icone: '✉️', description: 'Confirmez votre email' },
    { numero: 3, titre: 'Compléter votre profil', icone: '📍', description: 'Adresse et téléphone' },
    { numero: 4, titre: 'Commencer à shopper', icone: '🛍️', description: 'Accédez à vos avantages' }
  ];
  
  // Formulaire Étape 1
  formulaireEtape1: FormGroup = this.fb.group({
    prenom: ['', [Validators.required, Validators.minLength(2)]],
    nom: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
    accepteConditions: [false, Validators.requiredTrue],
    accepteOffres: [false]
  });
  
  // Formulaire Étape 3
  formulaireEtape3: FormGroup = this.fb.group({
    telephone: ['', [Validators.required]],
    adresse: ['', [Validators.required]],
    ville: ['', [Validators.required]],
    codePostal: [''],
    pays: ['Cameroun']
  });

  get messageErreur() {
    return this.serviceAuth.messageErreur;
  }

  get chargement() {
    return this.serviceAuth.chargement;
  }

  // Passer à l'étape suivante
  etapeSuivante() {
    if (this.etapeActuelle() === 1 && this.formulaireEtape1.valid) {
      this.inscriptionEtape1();
    } else if (this.etapeActuelle() === 2 && this.emailVerifie()) {
      this.etapeActuelle.set(3);
    } else if (this.etapeActuelle() === 3 && this.formulaireEtape3.valid) {
      this.mettreAJourProfil();
      this.etapeActuelle.set(4);
      setTimeout(() => {
        this.inscriptionReussie.emit();
      }, 2000);
    }
  }

  async inscriptionEtape1() {
    if (this.formulaireEtape1.valid) {
      const { prenom, nom, email, motDePasse } = this.formulaireEtape1.value;
      
      this.serviceAuth.chargement.set(true);
      
      try {
        const utilisateur = await this.serviceAuth.inscription(email, motDePasse, prenom, nom);
        
        if (utilisateur) {
          this.etapeActuelle.set(2);
        }
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        this.serviceAuth.chargement.set(false);
      }
    }
  }

async mettreAJourProfil() {
    const utilisateur = this.serviceAuth.utilisateurCourant();
    if (!utilisateur) return;
    
    const token = await utilisateur.getIdToken();
    const telephone = this.formulaireEtape3.get('telephone')?.value || '';
    const adresse = this.formulaireEtape3.get('adresse')?.value || '';
    const ville = this.formulaireEtape3.get('ville')?.value || '';
    const codePostal = this.formulaireEtape3.get('codePostal')?.value || '';
    const pays = this.formulaireEtape3.get('pays')?.value || 'Cameroun';
    
    try {
        const reponse = await fetch(`${this.configService.getAuthUrl()}/completer-profil`, {
            method: 'PUT',  // ← PUT pour mise à jour
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                telephone,
                adresse,
                ville,
                codePostal,
                pays
            })
        });
        
        const data = await reponse.json();
        console.log('✅ Profil mis à jour:', data);
        return data.success;
    } catch (error) {
        console.error('Erreur mise à jour profil:', error);
        return false;
    }
}
  confirmerEmail() {
    this.emailVerifie.set(true);
    this.etapeActuelle.set(3);
  }

  renvoyerEmailFirebase() {
    this.renvoiEnCours = true;
    this.serviceAuth.renvoyerEmailVerification();
    setTimeout(() => {
      this.renvoiEnCours = false;
    }, 2000);
  }

  terminerInscription() {
  this.inscriptionReussie.emit();
  this.basculerVersConnexion.emit();
}

  etapePrecedente() {
    if (this.etapeActuelle() > 1) {
      this.etapeActuelle.update(e => e - 1);
    }
  }

  basculerVisibiliteMotDePasse() {
    this.motDePasseVisible = !this.motDePasseVisible;
  }

getForceMotDePasse(): string {
  const motDePasse = this.formulaireEtape1.get('motDePasse')?.value || '';
  let force = 0;
  
  // Critères
  if (motDePasse.length >= 8) force++;        // Longueur minimale
  if (/[A-Z]/.test(motDePasse)) force++;      // Au moins une majuscule
  if (/[a-z]/.test(motDePasse)) force++;      // Au moins une minuscule
  if (/[0-9]/.test(motDePasse)) force++;      // Au moins un chiffre
  
  if (force <= 2) return 'Faible';
  if (force === 3) return 'Moyen';
  return 'Fort';
}

  getCouleurForce(): string {
    const force = this.getForceMotDePasse();
    if (force === 'Faible') return 'bg-red-500';
    if (force === 'Moyen') return 'bg-orange-500';
    return 'bg-green-500';
  }
}