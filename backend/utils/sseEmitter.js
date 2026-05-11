// Store connected clients
const clients = new Map();

function addSSEClient(org_id, res) {
  if (!clients.has(org_id)) {
    clients.set(org_id, new Set());
  }
  clients.get(org_id).add(res);
}

function removeSSEClient(org_id, res) {
  if (clients.has(org_id)) {
    clients.get(org_id).delete(res);
  }
}

function emitAttackEvent(data) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;

  clients.forEach((set) => {
    set.forEach((res) => {
      try {
        res.write(payload);
      } catch (e) {}
    });
  });
}

module.exports = {
  addSSEClient,
  removeSSEClient,
  emitAttackEvent,
};