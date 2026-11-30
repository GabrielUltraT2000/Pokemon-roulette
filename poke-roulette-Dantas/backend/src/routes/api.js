
const express = require("express");
const crypto = require("crypto");
const db = require("../db");

const router = express.Router();

function getPokemon(id, req) {
    const pokemon = db.prepare(`
        SELECT
            pokemon.*,
            regions.name AS region,
            regions.id AS generation
        FROM pokemon
        JOIN regions ON pokemon.region_id = regions.id
        WHERE pokemon.id = ?
    `).get(id);

    if (!pokemon) return null;

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const evolutions = db.prepare(`
        SELECT id, name, level, image
        FROM evolutions
        WHERE pokemon_id = ?
        ORDER BY level
    `).all(id);

    const curiosities = db.prepare(`
        SELECT description
        FROM curiosities
        WHERE pokemon_id = ?
    `).all(id);

    return {
        id: pokemon.id,
        name: pokemon.name,
        region: pokemon.region,
        generation: pokemon.generation,
        type: pokemon.type,
        types: [
            pokemon.type,
            pokemon.secondary_type
        ].filter(Boolean),
        description: pokemon.description,
        sprite: pokemon.image
            ? baseUrl + pokemon.image
            : null,
        source: pokemon.source,

        evolutions: evolutions.map(evolution => ({
            ...evolution,
            sprite: evolution.image
                ? baseUrl + evolution.image
                : null
        })),

        curiosities: curiosities.map(
            item => item.description
        )
    };
}

router.get("/regions", (req, res) => {
    const regions = db.prepare(`
        SELECT * FROM regions ORDER BY id
    `).all();

    res.json(regions);
});


router.get("/regions/:name", (req, res) => {
    const region = db.prepare(`
        SELECT * FROM regions
        WHERE LOWER(name) = LOWER(?)
    `).get(req.params.name);

    if (!region) {
        return res.status(404).json({
            error: "Região não encontrada."
        });
    }

    const rows = db.prepare(`
        SELECT id FROM pokemon
        WHERE region_id = ?
    `).all(region.id);

    res.json({
        region: region.name,
        pokemon: rows.map(
            row => getPokemon(row.id, req)
        )
    });
});


router.get("/pokemon", (req, res) => {
    const rows = db.prepare(`
        SELECT id FROM pokemon ORDER BY id
    `).all();

    res.json(rows.map(
        row => getPokemon(row.id, req)
    ));
});


router.get("/pokemon/:id", (req, res) => {
    const pokemon = getPokemon(
        Number(req.params.id), req
    );

    if (!pokemon) {
        return res.status(404).json({
            error: "Pokémon não encontrado."
        });
    }

    res.json(pokemon);
});


router.get("/pokemon/:id/evolutions", (req, res) => {
    const pokemon = getPokemon(
        Number(req.params.id), req
    );

    if (!pokemon) {
        return res.status(404).json({
            error: "Pokémon não encontrado."
        });
    }

    res.json(pokemon.evolutions);
});


router.post("/roulette/spin", (req, res) => {
    const generation = req.body?.generation;

    let available;

    if (
        generation === undefined ||
        generation === null ||
        generation === ""
    ) {
        available = db.prepare(`
            SELECT id FROM pokemon
        `).all();
    } else {
        const regionId = Number(generation);

        if (![1, 2, 3, 4].includes(regionId)) {
            return res.status(400).json({
                error: "Escolha uma geração de 1 a 4."
            });
        }

        available = db.prepare(`
            SELECT id FROM pokemon
            WHERE region_id = ?
        `).all(regionId);
    }

    if (!available.length) {
        return res.status(404).json({
            error: "Nenhum Pokémon disponível."
        });
    }

    const index = crypto.randomInt(available.length);

    const pokemon = getPokemon(
        available[index].id, req
    );

    const result = db.prepare(`
        INSERT INTO history (
            pokemon_id, pokemon_name, sprite
        )
        VALUES (?, ?, ?)
    `).run(
        pokemon.id,
        pokemon.name,
        pokemon.sprite
    );

    res.json({
        message: "Sorteio realizado com sucesso!",
        historyId: result.lastInsertRowid,
        pokemon
    });
});


router.get("/history", (req, res) => {
    const limit = Math.min(
        Math.max(parseInt(req.query.limit, 10) || 30, 1),
        100
    );

    const rows = db.prepare(`
        SELECT
            id,
            pokemon_id AS pokemonId,
            pokemon_name AS name,
            sprite,
            created_at AS createdAt
        FROM history
        ORDER BY id DESC
        LIMIT ?
    `).all(limit);

    res.json(rows);
});


router.get("/collection", (req, res) => {
    const rows = db.prepare(`
        SELECT
            pokemon_id AS pokemonId,
            pokemon_name AS name,
            sprite,
            added_at AS addedAt
        FROM collection
        ORDER BY added_at DESC
    `).all();

    res.json(rows);
});


router.post("/collection", (req, res) => {
    const pokemonId = Number(req.body?.pokemonId);

    const pokemon = getPokemon(pokemonId, req);

    if (!pokemon) {
        return res.status(404).json({
            error: "Pokémon não encontrado."
        });
    }

    db.prepare(`
        INSERT INTO collection (
            pokemon_id, pokemon_name, sprite
        )
        VALUES (?, ?, ?)
        ON CONFLICT(pokemon_id) DO UPDATE SET
            pokemon_name = excluded.pokemon_name,
            sprite = excluded.sprite
    `).run(
        pokemon.id,
        pokemon.name,
        pokemon.sprite
    );

    res.status(201).json({
        message: "Pokémon salvo na coleção.",
        pokemon
    });
});

router.delete("/collection/:pokemonId", (req, res) => {
    const pokemonId = Number(req.params.pokemonId);

    if (!Number.isInteger(pokemonId)) {
        return res.status(400).json({
            error: "ID inválido."
        });
    }

    const result = db.prepare(`
        DELETE FROM collection
        WHERE pokemon_id = ?
    `).run(pokemonId);

    if (!result.changes) {
        return res.status(404).json({
            error: "Pokémon não encontrado na coleção."
        });
    }

    res.json({
        message: "Pokémon removido da coleção."
    });
});

module.exports = router;
