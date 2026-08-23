/**
 * End-to-end test: connect a WebSocket client to the ws-chat server,
 * then POST a /broadcast message and verify the client receives it.
 *
 * Usage: node scripts/test-ws-broadcast.mjs
 */
import http from "node:http";
import { WebSocket } from "ws";

const WS_URL = "ws://localhost:3001/chat/ws?sessionId=42";
const BROADCAST_URL = "http://localhost:3001/broadcast";

console.log("1. Connecting WebSocket client to", WS_URL);

const ws = new WebSocket(WS_URL);
const received = [];

ws.on("open", () => {
  console.log("   ✓ WebSocket connected");
});

ws.on("message", (data) => {
  const msg = JSON.parse(data.toString());
  received.push(msg);
  console.log("   ← received:", msg.type, msg.type === "message" ? msg.data.content : "");
});

ws.on("error", (e) => {
  console.error("   ✗ WebSocket error:", e.message);
});

// After 1.5s, POST a broadcast to trigger delivery
setTimeout(() => {
  console.log("\n2. POSTing /broadcast to ws-chat server...");
  const payload = JSON.stringify({
    sessionId: 42,
    message: {
      id: 100,
      role: "agent",
      senderId: "admin",
      content: "Hello from broadcast test!",
      createdAt: new Date().toISOString(),
    },
  });

  const req = http.request(
    BROADCAST_URL,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
    (res) => {
      let body = "";
      res.on("data", (c) => (body += c));
      res.on("end", () => {
        console.log("   ✓ POST response:", body);
      });
    },
  );
  req.write(payload);
  req.end();
}, 1500);

// Close after 3s and report
setTimeout(() => {
  ws.close();
  console.log("\n3. Results:");
  console.log("   Messages received:", received.length);
  const broadcastMsg = received.find(
    (m) => m.type === "message" && m.data.content === "Hello from broadcast test!",
  );
  if (broadcastMsg) {
    console.log("   ✅ SUCCESS: WS broadcast works! Client received the broadcasted message.");
  } else {
    console.log("   ❌ FAIL: WS broadcast did not reach client.");
    process.exitCode = 1;
  }
  process.exit();
}, 3000);
