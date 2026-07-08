import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceGestionClient, Utilisateur } from '../../../../services/admin/gestion-client.service';
import { ServiceAuthentification } from '../../../../services/auth.service';

@Component({
  selector: 'app-gestion-client',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-client.html'
})
export class GestionClient implements OnInit {
  
  private serviceGestion = inject(ServiceGestionClient);
  private serviceAuth = inject(ServiceAuthentification);
  
  utilisateurs: Utilisateur[] = [];
  utilisateursFiltres: Utilisateur[] = [];
  termeRecherche = '';
  filtreRole: string = 'tous'; // 'tous', 'admin', 'client'
  chargement = true;
  
  optionsFiltre = [
    { valeur: 'tous', label: ' Tous les utilisateurs', icone: 'fa-users' },
    { valeur: 'admin', label: ' Admins', icone: 'fa-crown' },
    { valeur: 'client', label: ' Clients', icone: 'fa-user' }
  ];

  ngOnInit(): void {
    this.chargerUtilisateurs();
  }
  
  async chargerUtilisateurs() {
    this.chargement = true;
    this.utilisateurs = await this.serviceGestion.getAllUtilisateurs();
    this.appliquerFiltres();
    this.chargement = false;
  }
  
  appliquerFiltres() {
    let resultats = [...this.utilisateurs];
    
    // Filtre par rôle
    if (this.filtreRole === 'admin') {
      resultats = resultats.filter(u => u.role === 'ADMIN' || u.role === 'ADMIN_PRINCIPAL');
    } else if (this.filtreRole === 'client') {
      resultats = resultats.filter(u => u.role === 'CLIENT');
    }
    
    // Filtre par recherche
    if (this.termeRecherche) {
      const terme = this.termeRecherche.toLowerCase();
      resultats = resultats.filter(u => 
        u.email.toLowerCase().includes(terme) ||
        u.prenom.toLowerCase().includes(terme) ||
        u.nom.toLowerCase().includes(terme)
      );
    }
    
    this.utilisateursFiltres = resultats;
  }
  
  onRecherche() {
    this.appliquerFiltres();
  }
  
  onFiltreRole() {
    this.appliquerFiltres();
  }
  
  getRoleClass(role: string): string {
    if (role === 'ADMIN_PRINCIPAL') return 'bg-purple-100 text-purple-700';
    if (role === 'ADMIN') return 'bg-green-100 text-green-700';
    return 'bg-blue-100 text-blue-700';
  }
  
  getRoleIcone(role: string): string {
    if (role === 'ADMIN_PRINCIPAL') return '👑';
    if (role === 'ADMIN') return '⭐';
    return '👤';
  }
  
  getRoleLabel(role: string): string {
    if (role === 'ADMIN_PRINCIPAL') return 'Admin Principal';
    if (role === 'ADMIN') return 'Admin';
    return 'Client';
  }
  
  async changerRole(utilisateur: Utilisateur) {
    const nouveauRole = utilisateur.role === 'ADMIN' || utilisateur.role === 'ADMIN_PRINCIPAL' ? 'CLIENT' : 'ADMIN';
    const action = nouveauRole === 'ADMIN' ? 'promouvoir' : 'rétrograder';
    
    console.log(`Voulez-vous ${action} "${utilisateur.email}" en ${nouveauRole} `)
      const resultat = await this.serviceGestion.changerRole(utilisateur.id, nouveauRole);
      
      if (resultat.success) {
        utilisateur.role = resultat.nouveauRole;
        console.log(`✅ ${utilisateur.email} est maintenant ${resultat.nouveauRole}`);
        await this.chargerUtilisateurs();
      } else {
        console.log(`❌ Erreur: ${resultat.message}`);
      }
    
  }
  
  formaterDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }
  
  getNombreAdmins(): number {
    return this.utilisateurs.filter(u => u.role === 'ADMIN').length;
  }
  
  getNombreClients(): number {
    return this.utilisateurs.filter(u => u.role === 'CLIENT').length;
  }
}