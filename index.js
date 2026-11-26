
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "@whiskeysockets/baileys";

import pino from "pino";
import qrcode from "qrcode-terminal";

const BOT_NAME = "NDAHAY'S JR BOT";
const OWNER_NAME = "Singu Ndaha";
const PREFIX = ".";

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth_info");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: [BOT_NAME, "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("SCAN QR CODE KWA WHATSAPP:");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "open") {
      console.log(`${BOT_NAME} IMEUNGANISHWA!`);
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        startBot();
      } else {
        console.log("WhatsApp imetoka. Unganisha tena.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

    const jid = msg.key.remoteJid;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    if (!text.startsWith(PREFIX)) return;

    const command = text.slice(1).trim().toLowerCase();

    if (command === "menu" || command === "help") {
      await sock.sendMessage(jid, {
        text:
`╔════════════════════╗
   👑 ${BOT_NAME}
╚════════════════════╝

👤 OWNER: ${OWNER_NAME}

📌 COMMAND MENU

.ping
.alive
.owner
.menu
.help

⚡ MORE FEATURES COMING SOON`
      });
    }

    else if (command === "ping") {
      await sock.sendMessage(jid, {
        text: "🏓 PONG! NDAHAY'S JR BOT IPO ONLINE."
      });
    }

    else if (command === "alive") {
      await sock.sendMessage(jid, {
        text: `✅ ${BOT_NAME} IPO HAI!`
      });
    }

    else if (command === "owner") {
      await sock.sendMessage(jid, {
        text: `👑 BOT OWNER: ${OWNER_NAME}`
      });
    }
  });
}

startBot().catch(console.error);
