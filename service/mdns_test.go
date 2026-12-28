package service

import (
	"os"
	"strings"
	"testing"
)

func TestMdnsInstanceName(t *testing.T) {
	if got := MdnsInstanceName("  Garage brewery "); got != "Garage brewery" {
		t.Errorf("given name: got %q", got)
	}

	got := MdnsInstanceName("")
	if !strings.HasPrefix(got, "BrewCtrl") {
		t.Errorf("default name should start with BrewCtrl: got %q", got)
	}
	if host, err := os.Hostname(); err == nil && len(host) > 0 {
		short := strings.SplitN(host, ".", 2)[0]
		if got != "BrewCtrl on "+short {
			t.Errorf("default name should use the short host name %q: got %q", short, got)
		}
	}
}
