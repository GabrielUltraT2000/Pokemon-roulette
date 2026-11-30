
const db = require("./db");
const pokemonInfo = require("./data/pokemonInfo");

const updateDescription = db.prepare(`
    UPDATE pokemon
    SET description = ?
    WHERE id = ?
`);

const deleteCuriosities = db.prepare(`
    DELETE FROM curiosities
    WHERE pokemon_id = ?
`);

const insertCuriosity = db.prepare(`
    INSERT INTO curiosities (
        pokemon_id, description
    )
    VALUES (?, ?)
`);

const seedInfo = db.transaction(() => {
    for (const [id, info] of Object.entries(pokemonInfo)) {

        updateDescription.run(
            info.description,
            Number(id)
        );

        deleteCuriosities.run(Number(id));

        for (const curiosity of info.curiosities) {
            insertCuriosity.run(
                Number(id),
                curiosity
            );
        }
    }
});

seedInfo();

console.log("Informações adicionadas com sucesso!");

console.log("Descrições:", db.prepare(`
    SELECT COUNT(*) AS total
    FROM pokemon
    WHERE description IS NOT NULL
`).get().total);

console.log("Curiosidades:", db.prepare(`
    SELECT COUNT(*) AS total
    FROM curiosities
`).get().total);

db.close();
