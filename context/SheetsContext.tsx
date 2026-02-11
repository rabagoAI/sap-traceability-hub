import React, { createContext, useContext, useState, useEffect } from 'react';
import { googleSheetsService } from '../services/googleSheetsService';

interface SheetsContextType {
    isAuthenticated: boolean;
    accessToken: string | null;
    spreadsheetId: string | null;
    setSpreadsheetId: (id: string) => void;
    login: () => void;
    logout: () => void;
    isInitialized: boolean;
}

const SheetsContext = createContext<SheetsContextType | undefined>(undefined);

export const SheetsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [spreadsheetId, setSpreadsheetIdState] = useState<string | null>(null);
    const [isInitialized, setIsInitialized] = useState(false);
    const [tokenClient, setTokenClient] = useState<any>(null);

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    // Cargar Google Identity Services
    useEffect(() => {
        if (!clientId) {
            console.error('VITE_GOOGLE_CLIENT_ID no está configurado en .env.local');
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => {
            // @ts-ignore
            const client = window.google.accounts.oauth2.initTokenClient({
                client_id: clientId,
                scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
                callback: async (response: any) => {
                    if (response.access_token) {
                        const token = response.access_token;
                        setAccessToken(token);
                        sessionStorage.setItem('google_access_token', token);

                        await googleSheetsService.initialize(token);
                        setIsInitialized(true);

                        console.log('✅ Autenticado con Google Sheets API');
                    }
                },
            });
            setTokenClient(client);
        };
        document.body.appendChild(script);

        return () => {
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, [clientId]);

    // Cargar configuración guardada
    useEffect(() => {
        const savedToken = sessionStorage.getItem('google_access_token');
        const savedSpreadsheetId = localStorage.getItem('google_spreadsheet_id');

        if (savedToken) {
            setAccessToken(savedToken);
            googleSheetsService.initialize(savedToken).then(() => {
                setIsInitialized(true);
            }).catch(() => {
                // Token expirado, limpiar
                sessionStorage.removeItem('google_access_token');
                setAccessToken(null);
            });
        }

        if (savedSpreadsheetId) {
            setSpreadsheetIdState(savedSpreadsheetId);
        }
    }, []);

    const login = () => {
        if (!tokenClient) {
            console.error('Token client no está inicializado. Espera unos segundos y vuelve a intentar.');
            alert('El sistema de autenticación aún se está cargando. Por favor, espera unos segundos e intenta de nuevo.');
            return;
        }

        // Solicitar token con prompt de consentimiento
        tokenClient.requestAccessToken({ prompt: 'consent' });
    };

    const logout = () => {
        if (accessToken) {
            // @ts-ignore
            if (window.google?.accounts?.oauth2) {
                // @ts-ignore
                window.google.accounts.oauth2.revoke(accessToken, () => {
                    console.log('Token revocado');
                });
            }
        }

        setAccessToken(null);
        setSpreadsheetIdState(null);
        setIsInitialized(false);
        sessionStorage.removeItem('google_access_token');
        localStorage.removeItem('google_spreadsheet_id');
    };

    const setSpreadsheetId = (id: string) => {
        setSpreadsheetIdState(id);
        localStorage.setItem('google_spreadsheet_id', id);
    };

    return (
        <SheetsContext.Provider
            value={{
                isAuthenticated: !!accessToken,
                accessToken,
                spreadsheetId,
                setSpreadsheetId,
                login,
                logout,
                isInitialized,
            }}
        >
            {children}
        </SheetsContext.Provider>
    );
};

export const useSheets = () => {
    const context = useContext(SheetsContext);
    if (!context) {
        throw new Error('useSheets debe usarse dentro de SheetsProvider');
    }
    return context;
};
