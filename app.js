import express from "express";
import dotenv from "dotenv";
import ApiArtRoutes from "./api/routes/ApiArtsRoutes.js";
import ArtRoutes from "./routes/ArtRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas API
app.use("/api", ApiArtRoutes);

// Rutas vistas
app.use("/", ArtRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Servidor corriendo en http://localhost:${PORT}`));
