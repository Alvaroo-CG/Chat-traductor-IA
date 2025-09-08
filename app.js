// Importar dependencias
import express from "express";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Cargar configuracion (de api key)
dotenv.config();

// Cargar express
const app = express();
const PORT = process.env.PORT || 3000;

// Servir frontend
app.use("/", express.static("public"));

// Middleware para procesar json
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Instancia de Gemini con la API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Ruta / endpoint / url
app.post("/api/traducir", async (req, res) => {
  const { text, targetLang } = req.body;

  // Prompts separados
  const promptSystem1 = "Eres un traductor experto. Traduce el texto al idioma objetivo de la mejor manera posible.";
  const promptSystem2 = "Solo puedes responder con una traducción directa del texto que el usuario envíe. Cualquier otra respuesta o conversación está prohibida y será ignorada.";
  const promptUser = `Traduce el siguiente texto: "${text}" al idioma: ${targetLang}`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Concatenamos todo en un único prompt
    const fullPrompt = `${promptSystem1}\n${promptSystem2}\n${promptUser}`;

    const result = await model.generateContent(fullPrompt);
    const translatedText = result.response.text();

    return res.status(200).json({ translatedText });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error al traducir." });
  }
});


// Servir el backend
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
