import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServiceAuthentification } from '../../../../services/auth.service';
import { ModalProfil } from '../../../partages/modal-profil/modal-profil';
import { NotificationsComponent } from '../../../../composants/notifications/notifications';

@Component({
  selector: 'app-entete-client',
  standalone: true,
  imports: [CommonModule, RouterLink, ModalProfil , NotificationsComponent],
  templateUrl: './entete-client.html'
})
export class EnteteClient {
  private serviceAuth = inject(ServiceAuthentification);
  
  modalProfilVisible = false;

  getNom(): string {
    return this.serviceAuth.getNomComplet();
  }

  deconnexion(): void {
    this.serviceAuth.deconnexion();
  }

  ouvrirModalProfil() {
    this.modalProfilVisible = true;
  }

  fermerModalProfil() {
    this.modalProfilVisible = false;
  }

  onProfilModifie() {
    // Recharger les informations de l'utilisateur si nécessaire
    console.log('Profil modifié');
  }
}