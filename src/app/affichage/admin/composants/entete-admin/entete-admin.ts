import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServiceAuthentification } from '../../../../services/auth.service';
import { ModalProfil } from '../../../partages/modal-profil/modal-profil';
import { NotificationsComponent } from '../../../../composants/notifications/notifications';

@Component({
  selector: 'app-entete-admin',
  standalone: true,
  imports: [CommonModule, RouterLink, ModalProfil, NotificationsComponent],
  templateUrl: './entete-admin.html'
})
export class EnteteAdmin {
  private serviceAuth = inject(ServiceAuthentification);
  
  modalProfilVisible = false;

  getNom(): string {
    return this.serviceAuth.getNomComplet();
  }

  getRole(): string {
    const role = this.serviceAuth.getRole();
    if (role === 'ADMIN_PRINCIPAL') return 'Admin Principal';
    if (role === 'ADMIN') return 'Administrateur';
    return 'Utilisateur';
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
    console.log('Profil admin modifié');
  }
}