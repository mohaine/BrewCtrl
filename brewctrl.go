package main

import (
	"flag"
	"github.com/mohaine/brewctrl/gpio"
	"github.com/mohaine/brewctrl/service"
	"log"
)

func main() {
	mock := flag.Bool("mock", false, "Use Mock GPIO/Sensors")
	port := flag.Uint("port", 80, "Web Server Port")
	mdns := flag.Bool("mdns", true, "Advertise on the local network so clients can find this controller")
	mdnsName := flag.String("mdns-name", "", "Name to advertise under (default \"BrewCtrl on <hostname>\")")
	gpioChip := flag.String("gpio-chip", "", "GPIO chip driving the pins, e.g. gpiochip0 (default: the board's header pins)")
	flag.Parse()

	gpio.Chip = *gpioChip

	log.Printf("mock: %v port: %v mdns: %v\n", *mock, *port, *mdns)

	if *mdns {
		service.StartMdns(*mdnsName, *port)
	}

	service.StartServer(*mock, *port)
}
