package handlers

import "testing"

func TestParseGameInputValid(t *testing.T) {
	in, ok := parseGameInput(map[string]interface{}{
		"action": "attack",
		"data":   map[string]interface{}{"type": "special"},
	})
	if !ok || in.Action != "attack" || in.Data["type"] != "special" {
		t.Fatalf("valid input rejected: %+v ok=%v", in, ok)
	}
}

func TestParseGameInputDropsMalformed(t *testing.T) {
	cases := []interface{}{
		nil,
		"attack",
		map[string]interface{}{},
		map[string]interface{}{"action": 42},
		map[string]interface{}{"action": "teleport"}, // not whitelisted
		map[string]interface{}{"data": map[string]interface{}{}},
	}
	for i, c := range cases {
		if in, ok := parseGameInput(c); ok {
			t.Fatalf("case %d: malformed input accepted: %+v", i, in)
		}
	}
}

func TestParseGameInputMissingDataDefaultsEmpty(t *testing.T) {
	in, ok := parseGameInput(map[string]interface{}{"action": "dash"})
	if !ok || in.Data == nil {
		t.Fatalf("action without data should parse with empty payload: %+v ok=%v", in, ok)
	}
}
