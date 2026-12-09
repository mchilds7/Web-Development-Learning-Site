/* chatbot-config.js - settings for the chatbot. Safe to publish: it must NEVER contain an API key.
   To turn on Cloud AI mode, deploy worker/chat-proxy.js (see worker/SETUP.md) and paste its URL below. */
window.CHATBOT_CONFIG = {
  // Example: "https://codebuddy-proxy.your-name.workers.dev"
  apiUrl: "",
  // Models for On-device AI mode (run in the visitor's browser with WebGPU; no key needed).
  models: [
    { id: "SmolLM2-360M-Instruct-q4f16_1-MLC", label: "Small and fast (about 0.1 GB download, basic answers)" },
    { id: "Llama-3.2-1B-Instruct-q4f16_1-MLC", label: "Balanced (roughly 1 GB download)" },
    { id: "Llama-3.2-3B-Instruct-q4f16_1-MLC", label: "Best quality (about 2 GB download)" }
  ]
};
