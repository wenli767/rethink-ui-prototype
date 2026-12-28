export const universalRules = [
    ['blockWhenLocked', 'Block all apps when device is locked', 'ic_device_lock'],
    ['blockWhenUnused', 'Block any app not in use', 'ic_foreground'],
    ['blockUnknown', 'Block when source app is unknown', 'ic_unknown_app'],
    ['blockUDP', 'Block UDP except DNS and NTP', 'ic_udp'],
    ['blockDnsBypass', 'Block when DNS is bypassed', 'ic_prevent_dns_leaks'],
    ['blockNewApps', 'Block newly installed apps by default', 'ic_app_info_accent'],
    ['blockMetered', 'Block on metered (mobile) network', 'ic_univ_metered'],
    ['blockHTTP', 'Block unencrypted HTTP', 'ic_http'],
    ['lockdown', 'Universal lockdown', 'ic_global_lockdown'],
  ] as const;
