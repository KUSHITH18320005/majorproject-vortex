const EventSource = require('eventsource');
const { emitToAll } = require('./socketEmitter');

// 🔥 NEW IMPORTS (ML)
const { predictAttack } = require('./mlClient');
const { buildFeatures } = require('./featureBuilder');

const TARGET_BASE = process.env.TARGET_API_BASE;
let es;

function startSSESubscriber(apiKey) {
  const url = `${TARGET_BASE}/api/madps/stream?apiKey=${apiKey}`;

  es = new EventSource(url);

  es.onopen = () => {
    console.log('✅ SSE connected to target');
  };

  // 🔥 UPDATED (async for ML call)
  es.onmessage = async (event) => {
    if (!event.data || event.data.startsWith(':')) return;

    try {
      const data = JSON.parse(event.data);

      console.log('🔥 EVENT:', data.attackType);

      // ⚡ BUILD FEATURES FOR ML
      const features = buildFeatures(data);

      // ⚡ CALL ML MODEL
      const aiPrediction = await predictAttack(features);

      // ⚡ ATTACH AI RESULT
      const enrichedData = {
        ...data,
        aiPrediction
      };

      // ⚡ SEND TO FRONTEND
      emitToAll('attack_event', enrichedData);

    } catch (e) {
      console.error('Parse/ML error:', e.message);
    }
  };

  es.onerror = () => {
    console.log('❌ SSE disconnected, retry...');
    es.close();
    setTimeout(() => startSSESubscriber(apiKey), 5000);
  };
}

module.exports = { startSSESubscriber };