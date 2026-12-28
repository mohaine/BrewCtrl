//go:build !linux

package gpio

import "errors"

// The GPIO character device is a Linux interface.
func openCharDev(name string) (lineDriver, string, error) {
	return nil, "", errors.New("only available on Linux")
}
