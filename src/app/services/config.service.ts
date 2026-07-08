import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  
  //URL de base du backend (pour les images)
  getBackendUrl(): string {
    return environment.backendUrl;
  }
  
  // URL de l'API
  getApiUrl(): string {
    return environment.apiUrl;
  }
  
  // URLs spécifiques
  getAuthUrl(): string {
    return `${this.getApiUrl()}/auth`;
  }
  
  getAdminUrl(): string {
    return `${this.getApiUrl()}/admin`;
  }
  
  getClientUrl(): string {
    return `${this.getApiUrl()}/client`;
  }
  
  getNotificationsUrl(): string {
    return `${this.getApiUrl()}/notifications`;
  }
  
  // Pour les images (construit l'URL complète)
  getImageUrl(relativePath: string): string {
    if (!relativePath) return '';
    if (relativePath.startsWith('http')) return relativePath;
    if (relativePath.startsWith('data:')) return relativePath;
    return `${this.getBackendUrl()}${relativePath}`;
  }
}