package service

import (
	"fmt"
	"log"
	"net"
	"os"
	"sort"
	"strings"
	"time"

	"github.com/libp2p/zeroconf/v2"
)

// MdnsService is the DNS-SD service type that clients browse for.
const MdnsService = "_brewctrl._tcp"

// How often the network interfaces are checked for a change.
const mdnsWatchInterval = 5 * time.Second

// MdnsInstanceName is the name a client lists this controller under. It has
// to be unique on the network, so the default includes the host name.
func MdnsInstanceName(name string) string {
	name = strings.TrimSpace(name)
	if len(name) > 0 {
		return name
	}
	host, err := os.Hostname()
	if err != nil || len(host) == 0 {
		return "BrewCtrl"
	}
	return fmt.Sprintf("BrewCtrl on %s", strings.SplitN(host, ".", 2)[0])
}

// mdnsInterfaces lists the interfaces worth advertising on, with a signature
// that changes whenever one of them comes, goes or is given another address.
func mdnsInterfaces() ([]net.Interface, string) {
	all, err := net.Interfaces()
	if err != nil {
		return nil, ""
	}
	var ifaces []net.Interface
	var parts []string
	for _, ifi := range all {
		if ifi.Flags&net.FlagUp == 0 || ifi.Flags&net.FlagMulticast == 0 || ifi.Flags&net.FlagLoopback != 0 {
			continue
		}
		addrs, err := ifi.Addrs()
		if err != nil || len(addrs) == 0 {
			continue
		}
		names := make([]string, 0, len(addrs))
		for _, a := range addrs {
			names = append(names, a.String())
		}
		sort.Strings(names)
		ifaces = append(ifaces, ifi)
		parts = append(parts, ifi.Name+"="+strings.Join(names, ","))
	}
	sort.Strings(parts)
	return ifaces, strings.Join(parts, ";")
}

// StartMdns advertises the web server on the local network so that clients
// can find it without knowing its address. The controller often starts before
// the network is up, and an interface only answers once it has joined the
// multicast group, so the advertisement is registered again whenever the
// interfaces change. The returned function withdraws it.
func StartMdns(name string, port uint) func() {
	instance := MdnsInstanceName(name)
	txt := []string{"txtvers=1", "path=/"}
	stop := make(chan struct{})
	done := make(chan struct{})

	go func() {
		defer close(done)
		var server *zeroconf.Server
		current := "\x00" // differs from any real signature, so the first pass registers
		failed := false

		refresh := func() {
			ifaces, signature := mdnsInterfaces()
			if signature == current && !failed {
				return
			}
			if server != nil {
				server.Shutdown()
				server = nil
			}
			current = signature
			failed = false
			if len(ifaces) == 0 {
				log.Printf("mdns: no network interface to advertise on yet\n")
				return
			}
			s, err := zeroconf.Register(instance, MdnsService, "local.", int(port), txt, ifaces)
			if err != nil {
				log.Printf("mdns: failed to advertise, will retry: %v\n", err)
				failed = true
				return
			}
			server = s
			log.Printf("mdns: advertising %q as %s on port %v\n", instance, MdnsService, port)
		}

		refresh()
		ticker := time.NewTicker(mdnsWatchInterval)
		defer ticker.Stop()
		for {
			select {
			case <-ticker.C:
				refresh()
			case <-stop:
				if server != nil {
					server.Shutdown()
				}
				return
			}
		}
	}()

	return func() {
		close(stop)
		<-done
	}
}
