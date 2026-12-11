package models

// Canonical roster — the server derives characters from the client-sent id
// alone, never trusting client-sent stats. MUST stay in sync with
// src/data/characters.ts (stats, abilities, names, avatars).

func char(id, name, titleDesc, avatar string, hp, speed, atk int, basic Ability, special Ability) *Character {
	return &Character{
		ID: id, Name: name, Description: titleDesc, Avatar: avatar,
		Stats:     Stats{Health: hp, Speed: speed, Attack: atk},
		Abilities: Abilities{Basic: basic, Special: special},
	}
}

func ability(name string, dmg int, cd int64, rng int) Ability {
	return Ability{Name: name, Damage: dmg, Cooldown: cd, Range: rng}
}

var roster = map[string]*Character{
	"naruto": char("naruto", "Naruto Uzumaki",
		"Unpredictable brawler with Nine-Tails chakra. Forgiving range, solid HP pool.", "🍜",
		100, 85, 80,
		ability("Rasengan", 15, 1000, 50), ability("Shadow Clone Jutsu", 30, 8000, 100)),
	"sasuke": char("sasuke", "Sasuke Uchiha",
		"High-damage precision fighter. Chidori chains punish anyone who stays in range.", "⚡",
		90, 90, 95,
		ability("Chidori", 18, 1200, 60), ability("Amaterasu", 35, 10000, 80)),
	"itachi": char("itachi", "Itachi Uchiha",
		"Fragile genjutsu master. Longest basic reach; Tsukuyomi deletes almost half a health bar.", "👁️",
		85, 95, 90,
		ability("Kunai Throw", 12, 800, 120), ability("Tsukuyomi", 40, 12000, 90)),
	"kakashi": char("kakashi", "Kakashi Hatake",
		"Calm all-rounder with copied jutsu. Kamui snipes from mid-range.", "🐺",
		92, 88, 88,
		ability("Lightning Blade", 16, 1100, 55), ability("Kamui", 38, 11000, 90)),
	"sakura": char("sakura", "Sakura Haruno",
		"Slowest feet, heaviest fists. Highest HP pool — trade hits and win the war of attrition.", "🌸",
		108, 76, 92,
		ability("Chakra Punch", 20, 1300, 48), ability("Sakura Impact", 34, 9000, 70)),
	"hinata": char("hinata", "Hinata Hyuga",
		"Fastest basic cycle in the roster. Gentle Fist overwhelms with pressure.", "🪷",
		88, 84, 80,
		ability("Gentle Fist", 13, 700, 52), ability("Twin Lion Fists", 28, 8000, 78)),
	"gaara": char("gaara", "Gaara",
		"Slow on foot, controls huge space with sand. Never let him set his range.", "🏜️",
		97, 72, 86,
		ability("Sand Shuriken", 14, 1000, 135), ability("Sand Burial", 36, 10500, 115)),
	"obito": char("obito", "Obito Uchiha",
		"Blinks through attacks with Kamui. Relentless mid-range fireball pressure.", "🌀",
		94, 92, 90,
		ability("Fireball Jutsu", 17, 1000, 118), ability("Kamui Rift", 39, 11500, 92)),
	"madara": char("madara", "Madara Uchiha",
		"The final boss. Massive HP, heavy Susanoo slashes, and a meteor for a special.", "🔥",
		112, 86, 98,
		ability("Susanoo Blade", 21, 1400, 72), ability("Tengai Shinsei", 45, 13000, 135)),
	"shisui": char("shisui", "Shisui Uchiha",
		"Body-flicker phantom with the ultimate genjutsu. Fastest feet in the roster — blink in, strike, vanish.", "🌠",
		88, 97, 90,
		ability("Body Flicker Slash", 16, 900, 65), ability("Kotoamatsukami", 42, 12000, 95)),
	"guy": char("guy", "Might Guy",
		"Pure taijutsu, zero ninjutsu. Opens the Eight Gates and ends fights by force alone.", "🍃",
		105, 94, 95,
		ability("Leaf Hurricane", 18, 900, 55), ability("Eight Inner Gates", 44, 12000, 80)),
	"jiraiya": char("jiraiya", "Jiraiya",
		"Sannin sage who fights with oil fire and summoned toads. Dangerous at every range.", "🐸",
		100, 82, 88,
		ability("Flame Bomb Jutsu", 16, 1100, 90), ability("Summoning: Gamabunta", 38, 11000, 110)),
	"shikamaru": char("shikamaru", "Shikamaru Nara",
		"Fights ten moves ahead. Traps you with shadows from across the arena — approach carefully.", "🦌",
		90, 80, 78,
		ability("Shadow Imitation", 13, 1000, 125), ability("Shadow Dominance", 36, 10500, 115)),
	"orochimaru": char("orochimaru", "Orochimaru",
		"Immortal snake sage. Kusanagi strikes and the eight-headed Yamata crush pursuers.", "🐍",
		95, 88, 92,
		ability("Snake Strike", 17, 1050, 75), ability("Eight Branches", 40, 11500, 100)),
	"danzo": char("danzo", "Danzo Shimura",
		"Root commander hiding a stolen Sharingan. Vacuum winds and Izanagi rewrite his mistakes.", "🌪️",
		102, 84, 94,
		ability("Wind Vacuum Wave", 18, 1150, 105), ability("Izanagi", 43, 12500, 85)),
	"hashirama": char("hashirama", "Hashirama Senju",
		"God of Shinobi and founder of the Leaf. Wood-release roots crush entire battlefields.", "🌳",
		115, 78, 92,
		ability("Wood Style: Branch Attack", 19, 1200, 65), ability("Deep Forest Emergence", 40, 11500, 110)),
	"tsunade": char("tsunade", "Tsunade",
		"Legendary Sannin medic whose punch can crater the ground. Slow to anger, fatal to underestimate.", "💎",
		110, 80, 96,
		ability("Sky Kick", 20, 1250, 55), ability("Heavenly Foot of Pain", 42, 12000, 85)),
	"hiruzen": char("hiruzen", "Hiruzen Sarutobi",
		"Third Hokage who mastered every Leaf technique. Fire-style barrages backed by Enma\u2019s staff.", "🐒",
		98, 82, 90,
		ability("Dragon Flame Jutsu", 16, 1050, 100), ability("Summoning: Enma", 39, 11500, 105)),
}

// LookupCharacter returns a copy of the canonical character for id.
func LookupCharacter(id string) (*Character, bool) {
	c, ok := roster[id]
	if !ok {
		return nil, false
	}
	cp := *c
	return &cp, true
}

// RosterIDs returns all valid character ids (sorted for determinism in tests/logs).
func RosterIDs() []string {
	ids := make([]string, 0, len(roster))
	for id := range roster {
		ids = append(ids, id)
	}
	for i := 1; i < len(ids); i++ {
		for j := i; j > 0 && ids[j] < ids[j-1]; j-- {
			ids[j], ids[j-1] = ids[j-1], ids[j]
		}
	}
	return ids
}
