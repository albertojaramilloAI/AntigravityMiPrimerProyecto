import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import * as querystring from 'querystring';
import { GoogleSheetsService } from './services/googleSheets';

const PORT = process.env.PORT || 3000;
const googleSheetsService = new GoogleSheetsService();

const server = http.createServer((req, res) => {
    // 1. Manejar el POST para el formulario de contacto
    if (req.method === 'POST' && req.url === '/enviar-contacto') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            const formData = querystring.parse(body);
            const name = String(formData.name || 'Usuario');
            const email = String(formData.email || 'N/A');
            const message = String(formData.message || 'Sin mensaje');

            // --- PASO PROFESIONAL: Intentar guardar en Google Sheets ---
            const savedToSheets = await googleSheetsService.appendContact(name, email, message);

            // Siempre guardamos copia local de backup
            const contactEntry = `
-----------------------------------------
Fecha: ${new Date().toLocaleString()}
Nombre: ${name}
Email: ${email}
Mensaje: ${message}
Sheet Status: ${savedToSheets ? '✅ Sincronizado' : '⚠️ Falló o no configurado'}
-----------------------------------------
`;

            const contactsFilePath = path.join(__dirname, '..', 'contactos.txt');

            fs.appendFile(contactsFilePath, contactEntry, (err) => {
                if (err) {
                    console.error('Error al guardar contacto local:', err);
                }

                // Mostrar respuesta al usuario
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(`
                    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; text-align: center; padding: 100px 20px; background: #000; color: #fff; height: 100vh;">
                        <h1 style="color: #6366f1; font-size: 3rem; margin-bottom: 20px;">¡Gracias, ${name}!</h1>
                        <p style="font-size: 1.25rem; color: #9ca3af; margin-bottom: 20px;">Tu mensaje ha sido recibido con éxito.</p>
                        <p style="font-size: 1rem; color: #4ade80; margin-bottom: 40px;">
                            ${savedToSheets ? '📧 Datos sincronizados con Google Sheets.' : '📥 Datos guardados localmente (Esperando configuración de Sheets).'}
                        </p>
                        <a href="/" style="display: inline-block; background: #6366f1; color: #fff; padding: 15px 30px; border-radius: 12px; text-decoration: none; font-weight: 600; transition: transform 0.3s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">Volver al Inicio</a>
                    </div>
                `);
            });
        });
        return;
    }

    // 2. Manejar el servicio de archivos estáticos (GET)
    // --- Lógica de archivos estáticos ---
    let fileName = 'index.html';
    if (req.url === '/contacto') {
        fileName = 'contacto.html';
    }

    // Buscamos en src/public (ajustado para funcionar desde dist/)
    const filePath = path.join(__dirname, '..', 'src', 'public', fileName);

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end('<h1>404 Error - Página no encontrada</h1>');
            return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log(`\n🚀 Servidor Profesional Antigravity operacional`);
    console.log(`🌐 URL: http://localhost:${PORT}`);
    console.log(`📈 Google Sheets Service: Listo para configurar\n`);
});