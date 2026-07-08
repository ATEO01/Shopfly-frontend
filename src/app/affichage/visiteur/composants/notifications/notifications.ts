import { Component, OnInit, inject, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
//import { NotificationService, Notification } from '../../services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.html'
})
export class NotificationComponent implements OnInit {
  @Output() fermer = new EventEmitter<void>();

  constructor(private routeur: Router) {}
  allerVersConnexion(): void {
    this.routeur.navigate(['/authentification']);
    //this.fermer.emit();
  }

  modalVisible = false;

  ngOnInit(): void {

  }

  ouvrirModal() {
    this.modalVisible = true;
  }

  fermerModal() {
    this.modalVisible = false;
  }

}