import { google } from 'googleapis';
import * as path from 'path';
import * as fs from 'fs';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Servicio profesional para interactuar con Google Sheets API.
 * Configurado para leer credenciales desde un archivo JSON local.
 */
export class GoogleSheetsService {
    private auth: any;
    private sheets: any;
    private spreadsheetId: string;

    constructor() {
        this.spreadsheetId = process.env.GOOGLE_SHEETS_ID || '';

        // Ruta al archivo de credenciales
        const keyPath = path.join(__dirname, '..', '..', 'google-credentials.json');

        if (fs.existsSync(keyPath)) {
            console.log('🔑 Usando archivo de credenciales local para Google Sheets');
            this.auth = new google.auth.GoogleAuth({
                keyFile: keyPath,
                scopes: ['https://www.googleapis.com/auth/spreadsheets'],
            });
        } else {
            console.warn('⚠️ No se encontró google-credentials.json. Intentando usar variables de entorno...');
            this.auth = new google.auth.GoogleAuth({
                credentials: {
                    client_email: process.env.GOOGLE_CLIENT_EMAIL,
                    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
                },
                scopes: ['https://www.googleapis.com/auth/spreadsheets'],
            });
        }

        this.sheets = google.sheets({ version: 'v4', auth: this.auth });
    }

    /**
     * Añade una nueva fila con los datos de contacto.
     */
    async appendContact(name: string, email: string, message: string): Promise<boolean> {
        if (!this.spreadsheetId) {
            console.warn('⚠️ GOOGLE_SHEETS_ID no configurado en .env');
            return false;
        }

        try {
            const values = [
                [new Date().toLocaleString(), name, email, message]
            ];

            const resource = {
                values,
            };

            await this.sheets.spreadsheets.values.append({
                spreadsheetId: this.spreadsheetId,
                range: 'A:D', // Usa la primera hoja disponible
                valueInputOption: 'RAW',
                requestBody: resource,
            });

            console.log('✅ Datos guardados en Google Sheets');
            return true;
        } catch (error) {
            console.error('❌ Error al guardar en Google Sheets:', error);
            return false;
        }
    }
}
