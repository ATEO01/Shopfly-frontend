import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-modal-connexion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal-connexion.html'
})
export class ModalConnexionComponent {
  @Input() visible = false;
  @Input() message = 'Vous devez être connecté pour effectuer cette action.';
  @Output() fermer = new EventEmitter<void>();

  constructor(private routeur: Router) {}

  allerVersConnexion(): void {
    this.routeur.navigate(['/authentification']);
    //this.fermer.emit();
  }
}