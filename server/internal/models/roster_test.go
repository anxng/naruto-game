package models

import "testing"

func TestLookupCharacterCopyIsolation(t *testing.T) {
	a, ok := LookupCharacter("kakashi")
	if !ok {
		t.Fatal("kakashi not found")
	}
	a.Stats.Health = 1
	a.Abilities.Basic.Damage = 9999

	b, ok := LookupCharacter("kakashi")
	if !ok {
		t.Fatal("kakashi not found on second lookup")
	}
	if b.Stats.Health != 92 || b.Abilities.Basic.Damage != 16 {
		t.Fatalf("roster mutated via returned copy: %+v %+v", b.Stats, b.Abilities.Basic)
	}
}

func TestLookupCharacterUnknown(t *testing.T) {
	if c, ok := LookupCharacter("not-a-shinobi"); ok || c != nil {
		t.Fatalf("expected miss for unknown id, got %+v ok=%v", c, ok)
	}
}

func TestRosterSize(t *testing.T) {
	if got := len(RosterIDs()); got != 18 {
		t.Fatalf("expected 18 characters, got %d: %v", got, RosterIDs())
	}
	for _, id := range []string{"shisui", "guy", "jiraiya", "shikamaru", "orochimaru", "danzo", "hashirama", "tsunade", "hiruzen"} {
		if _, ok := LookupCharacter(id); !ok {
			t.Fatalf("new character %q missing from roster", id)
		}
	}
	for _, id := range RosterIDs() {
		c, ok := LookupCharacter(id)
		if !ok {
			t.Fatalf("id %s listed but not resolvable", id)
		}
		if c.Stats.Health <= 0 || c.Abilities.Basic.Damage <= 0 || c.Abilities.Special.Damage <= 0 {
			t.Fatalf("character %s has non-positive stats: %+v", id, c)
		}
	}
}
