import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { environment } from '../environments/environment';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideAnalytics, getAnalytics } from '@angular/fire/analytics';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),

    // Firebase
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    provideAnalytics(() => getAnalytics())
  ]
};


const firebaseConfig = {
  apiKey: "AIzaSyCDxXOXX3ttTXxlv9YfilmJIW1AVaXmhsM",
  authDomain: "e-commerce-f9c51.firebaseapp.com",
  projectId: "e-commerce-f9c51",
  storageBucket: "e-commerce-f9c51.firebasestorage.app",
  messagingSenderId: "954822087168",
  appId: "1:954822087168:web:0a49ff9add0828a0937ee5",
  measurementId: "G-C3GS3RQ6QH"
};


