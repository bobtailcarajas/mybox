// Configuración de claves de API para servicios de IA
// Este archivo contiene las claves de API para diferentes servicios de análisis de imágenes

module.exports = {
  // Google Cloud Vision API
  googleVision: {
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS || './config/google-vision-key.json',
    projectId: process.env.GOOGLE_CLOUD_PROJECT || 'mybox-inventory'
  },
  
  // AWS Rekognition
  awsRekognition: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'us-east-1'
  },
  
  // Azure Computer Vision
  azureVision: {
    endpoint: process.env.AZURE_VISION_ENDPOINT,
    key: process.env.AZURE_VISION_KEY
  },
  
  // OpenAI GPT-4 Vision
  openAI: {
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4-vision-preview'
  },
  
  // Configuración por defecto
  defaultProvider: 'google' // Opciones: 'google', 'aws', 'azure', 'openai'
};