
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const apiKeyMiddleware = require("./middleware/apiKey");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(
    "/images",
    express.static(
        path.join(__dirname, "..", "public", "images")
    )
);

app.get("/", (req, res) => {
    res.json({
        application: "Pokémon Roulette API",
        version: "2.0.0",
        status: "online",
        regions: 4,
        starters: 12,
        database: "SQLite"
    });
});

app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        application: "Pokémon Roulette API"
    });
});

app.use("/api", apiKeyMiddleware, apiRoutes);

app.use((err, req, res, next) => {
    console.error(err);

    const status = err.status || 500;

    res.status(status).json({
        error: status === 500
            ? "Erro interno do servidor."
            : err.message
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `Pokémon Roulette API rodando em http://localhost:${PORT}`
    );
});
