import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { updateProfile } from 'firebase/auth';  
import { ServiceAuthentification } from '../../../services/auth.service';
import { ConfigService } from '../../../services/config.service';

@Component({
  selector: 'app-modal-profil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './modal-profil.html'
})
export class ModalProfil implements OnInit {
  
  @Input() visible: boolean = false;
  @Output() fermer = new EventEmitter<void>();
  @Output() profilModifie = new EventEmitter<void>();
  
  private configService = inject(ConfigService);
  private serviceAuth = inject(ServiceAuthentification);
  private apiUrl = `${this.configService.getAuthUrl()}/profil`;
  
  profil = {
    prenom: '',
    nom: '',
    adresse: '',
    telephone: '',
    ville: '',
    codePostal: '',
    pays: 'Cameroun'
  };
  
  chargement = false;
  erreurMessage = '';

  ngOnInit(): void {
    this.chargerProfil();
  }

  async chargerProfil() {
    const user = this.serviceAuth.utilisateurCourant();
    if (!user) return;
    
    const token = await user.getIdToken();
    
    try {
      const reponse = await fetch(`${this.apiUrl}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await reponse.json();
      
      if (data.success) {
        this.profil = {
          prenom: data.prenom || '',
          nom: data.nom || '',
          adresse: data.adresse || '',
          telephone: data.telephone || '',
          ville: data.ville || '',
          codePostal: data.codePostal || '',
          pays: data.pays || 'Cameroun'
        };
      }
    } catch (error) {
      console.error('Erreur chargement profil:', error);
    }
  }

  async modifierProfil() {
    this.chargement = true;
    this.erreurMessage = '';
    
    const user = this.serviceAuth.utilisateurCourant();
    if (!user) return;
    
    const token = await user.getIdToken();
    
    try {
      // 1. Mettre à jour la base de données
      const reponse = await fetch(`${this.apiUrl}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(this.profil)
      });
      
      const data = await reponse.json();
      
      if (data.success) {
        // 2. ✅ Mettre à jour Firebase avec updateProfile
        const nomComplet = `${this.profil.prenom} ${this.profil.nom}`;
        await updateProfile(user, {
          displayName: nomComplet
        });
        
        // 3. Recharger l'utilisateur courant
        this.serviceAuth.utilisateurCourant.set(user);
        
        this.profilModifie.emit();
        this.fermer.emit();
        console.log('✅ Profil modifié avec succès');
      } else {
        this.erreurMessage = data.message || 'Erreur lors de la modification';
      }
    } catch (error) {
      console.error('Erreur:', error);
      this.erreurMessage = 'Erreur de connexion';
    } finally {
      this.chargement = false;
    }
  }

  annuler() {
    this.chargerProfil();
    this.erreurMessage = '';
    this.fermer.emit();
  }
}