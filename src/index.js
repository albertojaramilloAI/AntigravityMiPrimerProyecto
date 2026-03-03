"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function () { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function () { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var http = require("http");
var fs = require("fs");
var path = require("path");
var querystring = require("querystring");
var googleSheets_1 = require("./services/googleSheets");
var PORT = process.env.PORT || 3000;
var googleSheetsService = new googleSheets_1.GoogleSheetsService();
var server = http.createServer(function (req, res) {
    // 1. Manejar el POST para el formulario de contacto
    if (req.method === 'POST' && req.url === '/enviar-contacto') {
        var body_1 = '';
        req.on('data', function (chunk) {
            body_1 += chunk.toString();
        });
        req.on('end', function () {
            return __awaiter(void 0, void 0, void 0, function () {
                var formData, name, email, message, savedToSheets, contactEntry, contactsFilePath;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            formData = querystring.parse(body_1);
                            name = String(formData.name || 'Usuario');
                            email = String(formData.email || 'N/A');
                            message = String(formData.message || 'Sin mensaje');
                            return [4 /*yield*/, googleSheetsService.appendContact(name, email, message)];
                        case 1:
                            savedToSheets = _a.sent();
                            contactEntry = "\n-----------------------------------------\nFecha: ".concat(new Date().toLocaleString(), "\nNombre: ").concat(name, "\nEmail: ").concat(email, "\nMensaje: ").concat(message, "\nSheet Status: ").concat(savedToSheets ? '✅ Sincronizado' : '⚠️ Falló o no configurado', "\n-----------------------------------------\n");
                            contactsFilePath = path.join(__dirname, '..', 'contactos.txt');
                            fs.appendFile(contactsFilePath, contactEntry, function (err) {
                                if (err) {
                                    console.error('Error al guardar contacto local:', err);
                                }
                                // Mostrar respuesta al usuario
                                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                                res.end("\n                    <div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; text-align: center; padding: 100px 20px; background: #000; color: #fff; height: 100vh;\">\n                        <h1 style=\"color: #6366f1; font-size: 3rem; margin-bottom: 20px;\">\u00A1Gracias, ".concat(name, "!</h1>\n                        <p style=\"font-size: 1.25rem; color: #9ca3af; margin-bottom: 20px;\">Tu mensaje ha sido recibido con \u00E9xito.</p>\n                        <p style=\"font-size: 1rem; color: #4ade80; margin-bottom: 40px;\">\n                            ").concat(savedToSheets ? '📧 Datos sincronizados con Google Sheets.' : '📥 Datos guardados localmente (Esperando configuración de Sheets).', "\n                        </p>\n                        <a href=\"/\" style=\"display: inline-block; background: #6366f1; color: #fff; padding: 15px 30px; border-radius: 12px; text-decoration: none; font-weight: 600; transition: transform 0.3s;\" onmouseover=\"this.style.transform='scale(1.05)'\" onmouseout=\"this.style.transform='scale(1)'\">Volver al Inicio</a>\n                    </div>\n                "));
                            });
                            return [2 /*return*/];
                    }
                });
            });
        });
        return;
    }
    // 2. Manejar el servicio de archivos estáticos (GET)
    // --- Lógica de archivos estáticos ---
    var fileName = 'index.html';
    if (req.url === '/contacto') {
        fileName = 'contacto.html';
    }
    var filePath = path.join(__dirname, 'public', fileName);
    fs.readFile(filePath, function (err, data) {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end('<h1>404 Error - Página no encontrada</h1>');
            return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
    });
});
server.listen(PORT, function () {
    console.log("\n\uD83D\uDE80 Servidor Profesional Antigravity operacional");
    console.log("\uD83C\uDF10 URL: http://localhost:".concat(PORT));
    console.log("\uD83D\uDCC8 Google Sheets Service: Listo para configurar\n");
});
