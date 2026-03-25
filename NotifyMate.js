// ==========================================
// 1. VARIABLES GLOBALES Y CONFIGURACIÓN
// ==========================================
const PROPS = PropertiesService.getScriptProperties();
const TELEGRAM_TOKEN = PROPS.getProperty("TELEGRAM_TOKEN").trim();
const CHAT_IDS = ["TU_ID_AQUI", "OTRO_ID_AQUI"];

// ==========================================
// 2. FUNCIÓN UTILITARIA (La usan todas las demás)
// ==========================================
function sendTelegram(mensaje, chatId) {
  const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    payload: JSON.stringify({
      chat_id: chatId,
      text: mensaje,
      parse_mode: "Markdown"
    })
  });

  const jsonResponse = JSON.parse(response.getContentText());
  if (!jsonResponse.ok) {
    console.error(`Error enviando al chat ${chatId}:`, jsonResponse.description);
  }
}

// ==========================================
// 3. TAREAS AUTOMATIZADAS (Los "Workers")
// ==========================================

// Tarea A: Revisa correos nuevos (Se ejecuta cada 5 o 15 min)
function checkNewEmails() {
  const threads = GmailApp.search("is:unread newer_than:15m", 0, 5); // Ajustado a 15m
  threads.forEach(thread => {
    const msg = thread.getMessages()[thread.getMessageCount() - 1];
    if (msg.isUnread()) {
      const asunto = msg.getSubject() || "(sin asunto)";
      const remitente = msg.getFrom();
      const texto = `📧 *Nuevo mail*\n👤 *De:* ${remitente}\n📌 *Asunto:* ${asunto}`;
      
      CHAT_IDS.forEach(id => sendTelegram(texto, id));
      msg.markRead();
    }
  });
}

// Tarea B: Avisa de reuniones inminentes (Se ejecuta cada 15 min)
function checkUpcomingMeetings() {
  const now = new Date();
  const inicioBusqueda = new Date(now.getTime() + (120 * 60 * 1000)); // 2 horas
  const finBusqueda = new Date(now.getTime() + (135 * 60 * 1000));    // 2 horas y 15 min 

  const eventos = CalendarApp.getDefaultCalendar().getEvents(inicioBusqueda, finBusqueda);

  eventos.forEach(evento => {
    const invitados = evento.getGuestList();
    if (invitados.length > 0 && !evento.isAllDayEvent()) {
      const titulo = evento.getTitle() || "(Sin título)";
      const horaInicio = Utilities.formatDate(evento.getStartTime(), Session.getScriptTimeZone(), "HH:mm");
      const texto = `📅 *Reunión en 2 horas*\n📌 *Asunto:* ${titulo}\n⏰ *Hora:* ${horaInicio}`;
      
      CHAT_IDS.forEach(id => sendTelegram(texto, id));
    }
  });
}

// Tarea C: Resumen Matutino (Se ejecuta 1 vez al día a las 8:00 AM)
function dailyBriefing() {
  const now = new Date();
  
  // 1. Contar correos no leídos en general (opcional, puedes filtrarlo más)
  const unreadCount = GmailApp.search("is:unread").length;
  
  // 2. Buscar reuniones de HOY
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  const eventosHoy = CalendarApp.getDefaultCalendar().getEvents(startOfDay, endOfDay);
  
  // Filtramos solo las reuniones (tienen invitados y no son de todo el día)
  const reunionesHoy = eventosHoy.filter(e => e.getGuestList().length > 0 && !e.isAllDayEvent());
  
  // 3. Armar el mensaje
  let texto = `🌅 *¡Buen día! Aquí tienes tu resumen:*\n\n`;
  texto += `📥 Tienes *${unreadCount}* correos sin leer en tu bandeja.\n`;
  texto += `📅 Hoy tienes *${reunionesHoy.length}* reuniones programadas:\n\n`;
  
  reunionesHoy.forEach(reunion => {
    const hora = Utilities.formatDate(reunion.getStartTime(), Session.getScriptTimeZone(), "HH:mm");
    const titulo = reunion.getTitle() || "(Sin título)";
    texto += `🔹 ${hora} - ${titulo}\n`;
  });
  
  // 4. Enviar a Telegram
  CHAT_IDS.forEach(id => sendTelegram(texto, id));
}