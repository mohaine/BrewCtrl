//go:build linux

package gpio

import (
	"errors"
	"fmt"
	"strings"

	"github.com/warthog618/go-gpiocdev"
)

const consumer = "brewctrl"

// A pin stays ours only while its line is held open, so every line that has
// been set up is kept here for the life of the process.
type cdevDriver struct {
	chip  *gpiocdev.Chip
	lines map[int32]*cdevLine
}

type cdevLine struct {
	line  *gpiocdev.Line
	input bool
}

// headerChip picks the chip that carries the header pins. That is gpiochip0 on
// most boards, but a Raspberry Pi 5 has had its header on gpiochip4, and other
// chips (the PMIC, the firmware expander) sit beside it, so the pin controller
// is recognised by its label.
func headerChip() (string, error) {
	names := gpiocdev.Chips()
	if len(names) == 0 {
		return "", errors.New("no /dev/gpiochip* found")
	}
	fallback := ""
	for _, name := range names {
		c, err := gpiocdev.NewChip(name)
		if err != nil {
			continue
		}
		label := c.Label
		c.Close()
		if strings.HasPrefix(label, "pinctrl-") {
			return name, nil
		}
		if fallback == "" {
			fallback = name
		}
	}
	if fallback == "" {
		return "", errors.New("no /dev/gpiochip* could be opened")
	}
	return fallback, nil
}

func openCharDev(name string) (lineDriver, string, error) {
	if name == "" {
		var err error
		name, err = headerChip()
		if err != nil {
			return nil, "", err
		}
	}
	chip, err := gpiocdev.NewChip(name, gpiocdev.WithConsumer(consumer))
	if err != nil {
		return nil, "", fmt.Errorf("%v: %w", name, err)
	}
	d := &cdevDriver{chip: chip, lines: make(map[int32]*cdevLine)}
	return d, fmt.Sprintf("/dev/%v (%v)", chip.Name, chip.Label), nil
}

func (d *cdevDriver) mode(io int32, input bool) error {
	if held, ok := d.lines[io]; ok {
		if held.input == input {
			return nil
		}
		var err error
		if input {
			err = held.line.Reconfigure(gpiocdev.AsInput)
		} else {
			err = held.line.Reconfigure(gpiocdev.AsOutput(0))
		}
		if err == nil {
			held.input = input
		}
		return err
	}

	var direction gpiocdev.LineReqOption = gpiocdev.AsOutput(0)
	if input {
		direction = gpiocdev.AsInput
	}
	line, err := d.chip.RequestLine(int(io), direction)
	if err != nil {
		return err
	}
	d.lines[io] = &cdevLine{line: line, input: input}
	return nil
}

func (d *cdevDriver) set(io int32, high bool) error {
	held, ok := d.lines[io]
	if !ok {
		// Not set up yet; an output is the only thing that can be set.
		if err := d.mode(io, false); err != nil {
			return err
		}
		held = d.lines[io]
	}
	value := 0
	if high {
		value = 1
	}
	return held.line.SetValue(value)
}
