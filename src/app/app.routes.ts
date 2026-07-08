import { Routes } from '@angular/router';
import { VisiteurComponent } from './affichage/visiteur/visiteur';
import { ClientComponent } from './affichage/client/client';
import { AdminComponent } from './affichage/admin/admin';
import { AccueilVisiteur } from './affichage/visiteur/pages/accueil-visiteur/accueil-visiteur';
import { ProduitsVisiteur } from './affichage/visiteur/pages/produits-visiteur/produits-visiteur';
import { PanierVisiteurComponent } from './affichage/visiteur/pages/panier-visiteur/panier-visiteur';
import { CommandeVisiteur } from './affichage/visiteur/pages/commande-visiteur/commande-visiteur';
import { ProduitsClient } from './affichage/client/pages/produits-client/produits-client';
import { PanierClient } from './affichage/client/pages/panier-client/panier-client';
import { PaiementClient } from './affichage/client/pages/paiement-client/paiement-client';
import { CommandeClient } from './affichage/client/pages/commande-client/commande-client';
import { ProduitsAdmin } from './affichage/admin/pages/produits-admin/produits-admin';
import { CommandeAdmin } from './affichage/admin/pages/commandes-admin/commandes-admin';
import { LivraisonAdmin } from './affichage/admin/pages/livraison-admin/livraison-admin';
import { GestionClient } from './affichage/admin/pages/gestion-client/gestion-client';
import { PageAuthentification } from './pages/authentification/authentification';

export const routes: Routes = [
  // Visiteur (non connecté)
  {
    path:'',
    redirectTo:'/visiteur',
    pathMatch:'full'
  },

  {
    path: 'visiteur',
    component: VisiteurComponent,
    children: [
      { path: '', redirectTo: 'accueil-visiteur', pathMatch: 'full' },
      { path: 'accueil-visiteur', component: AccueilVisiteur },
      { path: 'produits-visiteur', component: ProduitsVisiteur },
      { path: 'panier-visiteur', component: PanierVisiteurComponent},
      { path: 'commande-visiteur', component: CommandeVisiteur}
    ]
  },
  // Client (connecté, rôle CLIENT)
  {
    path: 'client',
    component: ClientComponent,
    children: [
      { path: '', redirectTo: 'produits', pathMatch: 'full' },
      { path: 'produits', component: ProduitsClient },
      { path: 'panier', component: PanierClient },
      { path: 'paiement', component: PaiementClient},
      { path: 'commandes', component: CommandeClient}
    ]
  },
  // Admin (connecté, rôle ADMIN)
  {
    path: 'admin',
    component: AdminComponent,
    children: [
      { path: '', redirectTo: 'produits', pathMatch: 'full' },
      { path: 'produits', component: ProduitsAdmin },
      { path: 'commande' , component: CommandeAdmin },
      { path: 'livraisons', component: LivraisonAdmin},
      { path: 'gestion-client' , component: GestionClient}
    ]
  },
  { path: 'authentification', component: PageAuthentification },
  { path: '**', redirectTo: '/visiteur', pathMatch:'full' }
];