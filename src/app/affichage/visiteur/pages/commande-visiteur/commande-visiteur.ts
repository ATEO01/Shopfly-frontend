import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ServiceAuthentification } from '../../../../services/auth.service';
import { ModalConnexionComponent } from '../../composants/partages/modal-connexion/modal-connexion';

@Component({
  selector: 'app-commande-visiteur',
  standalone: true,
  imports: [CommonModule, ModalConnexionComponent],
  templateUrl: './commande-visiteur.html'
})
export class CommandeVisiteur implements OnInit {
  modalVisible = false;

  constructor(
    private routeur: Router,
    public serviceAuth: ServiceAuthentification
  ) {}

  ngOnInit(): void {
    if (!this.serviceAuth.estConnecteEtVerifie()) {
      this.modalVisible = true;
    }
  }

  onFermer(): void {
    this.modalVisible = false;
    this.routeur.navigate(['/accueil-visiteur']);
  }
}