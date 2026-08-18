import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/server.js";

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

test("health endpoint reports ok", async () => {
  const { server, base } = await listen(createApp());
  try {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
  } finally {
    server.close();
  }
});

test("messages can be created and listed", async () => {
  const { server, base } = await listen(createApp());
  try {
    const empty = await (await fetch(`${base}/api/messages`)).json();
    assert.deepEqual(empty.messages, []);

    const created = await fetch(`${base}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Ada", text: "Hello world" }),
    });
    assert.equal(created.status, 201);
    const entry = await created.json();
    assert.equal(entry.name, "Ada");
    assert.equal(entry.text, "Hello world");
    assert.ok(entry.id);

    const list = await (await fetch(`${base}/api/messages`)).json();
    assert.equal(list.messages.length, 1);
    assert.equal(list.messages[0].text, "Hello world");
  } finally {
    server.close();
  }
});

test("invalid message is rejected", async () => {
  const { server, base } = await listen(createApp());
  try {
    const res = await fetch(`${base}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", text: "" }),
    });
    assert.equal(res.status, 400);
  } finally {
    server.close();
  }
});
