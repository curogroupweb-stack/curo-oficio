# Piper en el navegador

Copia de `@mintplex-labs/piper-tts-web` 1.0.5 (licencia MIT), fork de `@diffusion-studio/vits-web`.
Voces: proyecto Piper de Rhasspy (repositorio `rhasspy/piper-voices` en Hugging Face).

Cambios de CURO:
- Las voces se descargan del repositorio oficial `rhasspy/piper-voices` (incluye español de Argentina).
- Se agregó la voz `es_AR-daniela-high`.
- onnxruntime-web 1.18.0 se carga desde jsDelivr.
- Un solo hilo de procesamiento cuando la página no tiene aislamiento de origen (necesario en iPhone).
