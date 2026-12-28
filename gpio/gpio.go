// Package gpio drives the output pins that switch heaters and pumps.
//
// Pins are driven through the kernel's GPIO character device (/dev/gpiochipN).
// The older /sys/class/gpio files are deprecated, renumbered on current
// Raspberry Pi kernels and absent from kernels built without them, so they are
// only used when no character device can be opened, and for the mock files.
//
// io numbers are the chip's line offsets, which on a Raspberry Pi are the BCM
// GPIO numbers.
package gpio

import (
	"fmt"
	"log"
	"os"
	"sync"
)

const IO_OUT = false
const IO_IN = true

const realSysPath = "/sys/"

// SYS_PATH is where the sysfs files are looked for. Pointing it somewhere else
// (the mock does) keeps everything on files there and off the real pins.
var SYS_PATH = realSysPath

// Chip names the GPIO chip to use, as "gpiochip0" or "/dev/gpiochip0". Empty
// picks the chip that carries the board's header pins.
var Chip = ""

// The character device, or nil when the sysfs files are in use.
type lineDriver interface {
	mode(io int32, input bool) error
	set(io int32, high bool) error
}

var (
	mu       sync.Mutex
	chosen   bool
	charDev  lineDriver
	openCdev = openCharDev
)

// driver decides once, on first use, which interface the pins go through.
// Call with mu held.
func driver() lineDriver {
	if chosen {
		return charDev
	}
	chosen = true
	if SYS_PATH != realSysPath {
		return nil
	}
	d, name, err := openCdev(Chip)
	if err != nil {
		log.Printf("GPIO character device not available (%v); falling back to the deprecated %v", err, gpioRoot())
		return nil
	}
	log.Printf("GPIO through %v", name)
	charDev = d
	return charDev
}

func gpioRoot() string {
	return SYS_PATH + "class/gpio"
}

func IoMode(io int32, inout bool) {
	mu.Lock()
	defer mu.Unlock()
	if d := driver(); d != nil {
		if err := d.mode(io, inout != IO_OUT); err != nil {
			log.Printf("Failed to set up io %v: %v", io, err)
		}
		return
	}
	sysfsMode(io, inout)
}

func TurnIoTo(io int32, hilow bool) {
	mu.Lock()
	defer mu.Unlock()
	if d := driver(); d != nil {
		if err := d.set(io, hilow); err != nil {
			log.Printf("Failed to set output on io %v to %v: %v", io, onOff(hilow), err)
		}
		return
	}
	sysfsSet(io, hilow)
}

func onOff(hilow bool) string {
	if hilow {
		return "on"
	}
	return "off"
}

func sysfsMode(io int32, inout bool) {
	direction := "out"
	if inout != IO_OUT {
		direction = "in"
	}
	// Export pin. This fails when the pin is already exported, which is fine.
	path := fmt.Sprintf("%v/export", gpioRoot())
	os.WriteFile(path, []byte(fmt.Sprintf("%v", io)), 0644)

	path = fmt.Sprintf("%v/gpio%v/direction", gpioRoot(), io)
	os.WriteFile(path, []byte(direction), 0644)
}

func sysfsSet(io int32, hilow bool) {
	oneZero := "0"
	if hilow {
		oneZero = "1"
	}
	path := fmt.Sprintf("%v/gpio%v/value", gpioRoot(), io)
	err := os.WriteFile(path, []byte(oneZero), 0644)
	if err != nil {
		log.Printf("Failed to set output on io %v to %v (%v): %v", io, onOff(hilow), path, err)
	}
}
