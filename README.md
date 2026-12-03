# ☕ CAFÉ IA — "La cápsula perfecta para ti"
### Proyecto Integrador de Filosofía Empresarial, Entorno Logístico y Redes de Suministro
**Santiago de Querétaro, México — 2026**

Esta aplicación web es el prototipo interactivo funcional y la plataforma estática oficial de **Café IA**.

---

## 🚀 Características Implementadas

1. **Huella Sensorial IA (Prototipo 1 & 2)**:
   - Cuestionario de 5 pasos interactivos con calibración sensorial (Intensidad 1 a 10, estilo de preparación, selección de hasta 3 notas aromáticas mexicanas, nivel de acidez y momento del día).
   - Motor de coincidencia algorítmica (Machine Learning simplificado en JS) que genera en tiempo real el arquetipo sensorial, el balance de sabor y la simulación visual de las **10 cápsulas personalizadas**.

2. **Planes de Suscripción & Checkout Dinámico**:
   - **Plan Descubre** (10 cápsulas - $220/mes)
   - **Plan Personal** (20 cápsulas - $440/mes - *Más Popular*)
   - **Plan Coffee Lover** (30 cápsulas - $660/mes)
   - Formulario de checkout simulado con entrega a domicilio en Querétaro y generación de número de guía/orden con ventana de entrega de 72 horas.

3. **Simulador de Calificaciones (El ciclo de retención y aprendizaje)**:
   - Permite al usuario calificar con estrellas (1 a 5) las variedades recibidas (Oaxaca Pluma Hidalgo, Veracruz Huatusco, Chiapas Tapachula).
   - Recalibra el algoritmo de aprendizaje en vivo, mostrando cómo el sistema incrementa la afinidad sensorial hacia la Caja #2.

4. **Instrumento de Encuesta de Campo (Anexo B)**:
   - Formulario interactivo con las **14 preguntas oficiales** del estudio de mercado dirigidas a los 50 jóvenes de 20 a 34 años en Querétaro.
   - Las respuestas se almacenan localmente en el navegador (`localStorage`).
   - Métricas en vivo (tasa de adopción de cápsulas para validar el supuesto del 10%, intención de suscripción y aceptación de precio).
   - Botón de **"Descargar CSV / Excel"** para exportar de inmediato las respuestas para el reporte y análisis estadístico.

5. **Autenticación Ligera en JS**:
   - Registro e Inicio de Sesión que guarda el estado del usuario y actualiza la barra de navegación de forma persistente.

6. **Cumplimiento Normativo y Filosofía**:
   - Aviso de Privacidad integral conforme a la nueva Ley de Protección de Datos Personales (DOF 2025/2026) y supervisión de la Secretaría Anticorrupción y Buen Gobierno.
   - Mapeo de la red logística en Querétaro y compromiso con el café de especialidad mexicano.

---

## 💻 ¿Cómo abrir y usar el proyecto?

### Opción 1: Abrir directamente en el navegador
Basta con hacer doble clic en `index.html` o abrirlo desde cualquier navegador moderno (Chrome, Edge, Firefox, Safari).

### Opción 2: Usar un servidor local ligero
Si tienes Python o Node.js instalado:

```bash
# Con Python
python -m http.server 8080

# Con Node (npx)
npx serve .
```
Luego abre `http://localhost:8080` en tu navegador.

---

## 📁 Archivos del Proyecto

- `index.html`: Estructura semántica, diseño vanguardista, secciones y modales.
- `styles.css`: Estilos visuales con paleta café/dorado gourmet y acentos tecnológicos cyan IA, totalmente responsivo (móvil y escritorio).
- `app.js`: Lógica funcional de autenticación, quiz de recomendación, checkout, simulación de calificaciones y recolección de encuestas del Anexo B.
