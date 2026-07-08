import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationService, Notification } from '../../services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.html'
})
export class NotificationsComponent implements OnInit {
  
  private notificationService = inject(NotificationService);
  
  notifications: Notification[] = [];
  nonLues = 0;
  chargement = true;
  modalVisible = false;

  ngOnInit(): void {
    this.chargerNotifications();
  }

  ouvrirModal() {
    this.modalVisible = true;
  }

  fermerModal() {
    this.modalVisible = false;
  }

  async chargerNotifications() {
    this.chargement = true;
    const data = await this.notificationService.getNotifications();
    this.notifications = data.notifications;
    this.nonLues = data.nonLues;
    this.chargement = false;
  }

  async marquerToutLu() {
    await this.notificationService.marquerToutLu();
    await this.chargerNotifications();
  }

  async supprimerToutes() {
    console.log('Suppression de toutes les notifications! ');
    await this.notificationService.supprimerToutesNotifications();
    await this.chargerNotifications();
  }

  async supprimerNotification(id: number) {
    await this.notificationService.supprimerNotification(id);
    await this.chargerNotifications();
  }

  formaterDate(dateStr: string): string {
    const date = new Date(dateStr);
    const maintenant = new Date();
    const diffMs = maintenant.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'à l\'instant';
    if (diffMins < 60) return `il y a ${diffMins} min`;
    if (diffHours < 24) return `il y a ${diffHours} h`;
    return `il y a ${diffDays} j`;
  }

  getIcone(type: string): string {
    switch(type) {
      case 'NOUVEAU_PRODUIT': return '🛍️';
      case 'COMMANDE_CREE': return '📦';
      case 'NOUVELLE_COMMANDE': return '🆕';
      case 'PAIEMENT_EFFECTUE': return '💳';
      case 'LIVRAISON_EN_COURS': return '🚚';
      case 'NOUVELLE_LIVRAISON': return '📦';
      case 'COMMANDE_LIVREE': return '✅';
      case 'LIVRAISON_TERMINEE': return '✅';
      case 'PROMU_ADMIN': return '👑';
      case 'RETROGRADE_CLIENT': return '📉';
      case 'CHANGEMENT_ROLE': return '👑';
      default: return '🔔';
    }
  }
}