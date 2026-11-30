
const db = require("./db");
const starters = require("./data/starters");

const regions = [
    { id: 1, name: "Kanto" },
    { id: 2, name: "Johto" },
    { id: 3, name: "Hoenn" },
    { id: 4, name: "Sinnoh" }
];

const evolutionData = {
    1: [[2, "Ivysaur", 16], [3, "Venusaur", 32]],
    4: [[5, "Charmeleon", 16], [6, "Charizard", 36]],
    7: [[8, "Wartortle", 16], [9, "Blastoise", 36]],

    152: [[153, "Bayleef", 16], [154, "Meganium", 32]],
    155: [[156, "Quilava", 14], [157, "Typhlosion", 36]],
    158: [[159, "Croconaw", 18], [160, "Feraligatr", 30]],

    252: [[253, "Grovyle", 16], [254, "Sceptile", 36]],
    255: [[256, "Combusken", 16], [257, "Blaziken", 36]],
    258: [[259, "Marshtomp", 16], [260, "Swampert", 36]],

    387: [[388, "Grotle", 18], [389, "Torterra", 32]],
    390: [[391, "Monferno", 14], [392, "Infernape", 36]],
    393: [[394, "Prinplup", 16], [395, "Empoleon", 36]]
};

const insertRegion = db.prepare(`
    INSERT OR IGNORE INTO regions (id, name)
    VALUES (?, ?)
`);

const insertPokemon = db.prepare(`
    INSERT OR IGNORE INTO pokemon (
        id, name, region_id, type,
        secondary_type, image, source
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const insertEvolution = db.prepare(`
    INSERT OR IGNORE INTO evolutions (
        id, pokemon_id, name, level, image
    )
    VALUES (?, ?, ?, ?, ?)
`);

const seed = db.transaction(() => {

    for (const region of regions) {
        insertRegion.run(region.id, region.name);
    }

    for (const pokemon of starters) {

        const folder = pokemon.region.toLowerCase();

        insertPokemon.run(
            pokemon.id,
            pokemon.name,
            pokemon.generation,
            pokemon.type,
            pokemon.id === 1 ? "Venenoso" : null,
            `/images/${folder}/${pokemon.name.toLowerCase()}.png`,
            `https://bulbapedia.bulbagarden.net/wiki/${pokemon.name}_(Pokémon)`
        );

        for (const evolution of evolutionData[pokemon.id]) {

            const [id, name, level] = evolution;

            insertEvolution.run(
                id,
                pokemon.id,
                name,
                level,
                `/images/${folder}/${name.toLowerCase()}.png`
            );
        }
    }
});

seed();

console.log("Banco de dados preenchido com sucesso!");

console.log("Regiões:", db.prepare(
    "SELECT COUNT(*) AS total FROM regions"
).get().total);

console.log("Pokémon:", db.prepare(
    "SELECT COUNT(*) AS total FROM pokemon"
).get().total);

console.log("Evoluções:", db.prepare(
    "SELECT COUNT(*) AS total FROM evolutions"
).get().total);

db.close();
