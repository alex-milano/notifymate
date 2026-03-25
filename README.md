# NotifyMate 🤖

NotifyMate es un asistente automatizado y ligero construido en Google Apps Script que centraliza notificaciones críticas de Google Workspace directamente en Telegram.

## 🚀 Funcionalidades Principales

1. **Monitor de Bandeja de Entrada:** Escanea Gmail cada 15 minutos en busca de correos no leídos y envía una alerta a Telegram con el remitente y asunto. Automáticamente marca el correo como leído en la alerta para evitar notificaciones duplicadas.
2. **Recordatorio de Reuniones:** Se integra con Google Calendar para detectar reuniones próximas (con 2 horas de antelación) que incluyan invitados, entregando alertas con el título del evento, hora y ubicación o enlace de Meet.
3. **Resumen Matutino (Daily Briefing):** Se ejecuta diariamente a las 08:00 AM, brindando un estado de situación rápido: la cantidad de correos pendientes de lectura y el cronograma completo de las reuniones del día.

## 🛠️ Instalación y Configuración

### Requisitos Previos
- Una cuenta de Google (Workspace o Gmail estándar).
- Un bot de Telegram creado a través de [@BotFather](https://t.me/botfather) (necesitarás el Token).
- Los IDs numéricos de Telegram de los usuarios que recibirán las notificaciones (se pueden obtener vía [@userinfobot](https://t.me/userinfobot)).

### Configuración en Google Apps Script
1. Crea un nuevo proyecto en [Google Apps Script](https://script.google.com/).
2. Copia el contenido del archivo `NotifyMate.js` en tu editor.
3. Ve a **Configuración del proyecto** (ícono de engranaje) > **Propiedades del script**.
4. Añade una propiedad llamada `TELEGRAM_TOKEN` y pega el token de tu bot.
5. En el código, actualiza la variable `CHAT_IDS` con los IDs reales de destino.

### Configuración de los Triggers (Desencadenadores)
Para automatizar la ejecución, configura los siguientes activadores basados en tiempo dentro de Apps Script:
- `checkNewEmails`: Según el tiempo -> Basado en minutos -> Cada 15 minutos.
- `checkUpcomingMeetings`: Según el tiempo -> Basado en minutos -> Cada 15 minutos.
- `dailyBriefing`: Según el tiempo -> Temporizador diario -> 08:00 AM a 09:00 AM.

## 🔒 Aviso de Seguridad
**Importante:** Nunca expongas tu `TELEGRAM_TOKEN` ni los `CHAT_IDS` reales en repositorios públicos. Utiliza siempre el `PropertiesService` de Google Apps Script para manejar estas credenciales de forma segura.