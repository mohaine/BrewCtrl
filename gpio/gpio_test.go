package gpio

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
)

type fakeDriver struct {
	modes map[int32]bool
	high  map[int32]bool
}

func (f *fakeDriver) mode(io int32, input bool) error { f.modes[io] = input; return nil }
func (f *fakeDriver) set(io int32, high bool) error   { f.high[io] = high; return nil }

func reset(t *testing.T, sysPath string, open func(string) (lineDriver, string, error)) {
	oldPath, oldOpen := SYS_PATH, openCdev
	SYS_PATH, openCdev, chosen, charDev = sysPath, open, false, nil
	t.Cleanup(func() { SYS_PATH, openCdev, chosen, charDev = oldPath, oldOpen, false, nil })
}

func sysfsDir(t *testing.T, io string) (sysPath string, pinDir string) {
	dir := t.TempDir()
	pinDir = filepath.Join(dir, "class", "gpio", "gpio"+io)
	if err := os.MkdirAll(pinDir, 0755); err != nil {
		t.Fatal(err)
	}
	return dir + "/", pinDir
}

func expectFile(t *testing.T, path string, want string) {
	t.Helper()
	got, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if string(got) != want {
		t.Errorf("%v holds %q, expected %q", path, got, want)
	}
}

func TestUsesCharacterDeviceWhenAvailable(t *testing.T) {
	fake := &fakeDriver{modes: map[int32]bool{}, high: map[int32]bool{}}
	asked := "unset"
	Chip = "gpiochip4"
	defer func() { Chip = "" }()
	reset(t, realSysPath, func(name string) (lineDriver, string, error) {
		asked = name
		return fake, "fake", nil
	})

	IoMode(11, IO_OUT)
	TurnIoTo(11, true)

	if asked != "gpiochip4" {
		t.Errorf("opened chip %q, expected the configured one", asked)
	}
	if input, ok := fake.modes[11]; !ok || input {
		t.Errorf("io 11 was not set up as an output: %v", fake.modes)
	}
	if !fake.high[11] {
		t.Errorf("io 11 was not turned on")
	}
}

func TestFallsBackToSysfsWithoutCharacterDevice(t *testing.T) {
	sysPath, pinDir := sysfsDir(t, "7")
	opens := 0
	reset(t, realSysPath, func(string) (lineDriver, string, error) {
		opens++
		return nil, "", errors.New("no chip")
	})
	// The decision is made against the real path; the files then go to the temp one.
	mu.Lock()
	driver()
	mu.Unlock()
	SYS_PATH = sysPath

	IoMode(7, IO_OUT)
	TurnIoTo(7, true)

	expectFile(t, filepath.Join(pinDir, "direction"), "out")
	expectFile(t, filepath.Join(pinDir, "value"), "1")
	if opens != 1 {
		t.Errorf("tried the character device %v times, expected once", opens)
	}
}

func TestMockPathNeverTouchesCharacterDevice(t *testing.T) {
	sysPath, pinDir := sysfsDir(t, "8")
	reset(t, sysPath, func(string) (lineDriver, string, error) {
		t.Error("opened the character device while pointed at mock files")
		return nil, "", errors.New("unexpected")
	})

	IoMode(8, IO_OUT)
	TurnIoTo(8, true)
	TurnIoTo(8, false)

	expectFile(t, filepath.Join(pinDir, "value"), "0")
}
