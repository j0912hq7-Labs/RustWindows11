/* SV09 shell icon artwork and the project's existing Arke/Argus assets. */
(() => {
  'use strict';

  const assetIcons = {
    arke: 'assets/arke.png',
    argus: 'assets/argus.svg'
  };

  const bluetooth = '<path d="m7 7 10 10-5 4V3l5 4L7 17"/>';
  const speaker = '<path d="M3 9h4l5-4v14l-5-4H3z"/>';

  const lineIcons = {
    thispc: '<rect x="2.5" y="3.9" width="19" height="13" rx="1.2"/><path d="M8.5 21h7M12 17v4"/>',
    network: '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
    'settings-line': '<path d="m10 2.5-.7 2.6-1.8 1-2.6-.7-2 3.5 1.9 1.9v2.3l-1.9 2 2 3.5 2.6-.7 1.8 1 .7 2.6h4l.7-2.6 1.8-1 2.6.7 2-3.5-1.9-2v-2.3l1.9-1.9-2-3.5-2.6.7-1.8-1-.7-2.6z"/><circle cx="12" cy="12" r="3.1"/>',
    control: '<path d="M3 5.5h4m4 0h10m-12-3v6M3 12h11m4 0h3m-5-3v6M3 18.5h4m4 0h10m-12-3v6"/>',
    features: '<rect x="2" y="6" width="8.1" height="8.1" rx=".9"/><rect x="13.9" y="2" width="8.1" height="8.1" rx=".9"/><rect x="2" y="14.1" width="8.1" height="8.1" rx=".9"/><rect x="10.1" y="14.1" width="8.1" height="8.1" rx=".9"/>',
    devices: bluetooth,
    devmgr: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M4 6h2m12 0h2M4 12h2m12 0h2M4 18h2m12 0h2M10 7h4m-4 5h4m-4 5h4"/>',
    registry: '<ellipse cx="12" cy="5.3" rx="8.4" ry="3"/><path d="M3.6 5.3v13.4c0 3.8 16.8 3.8 16.8 0V5.3M3.6 12c0 3.8 16.8 3.8 16.8 0"/>',
    run: '<path d="m4 5 6.4 6.2L4 17.4m8.5 1.1H20"/>',
    user: '<circle cx="12" cy="6.8" r="3.5"/><path d="M5 20.8v-2.4a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2.4"/>',
    shutdown: '<path d="M12 2.2v9.3m-5-6.1a8.5 8.5 0 1 0 10 0"/>',
    bluetooth,
    sound: speaker + '<path d="M15.3 8.3a5.1 5.1 0 0 1 0 7.4m2-10a8.7 8.7 0 0 1 0 12.6m2-15a12.2 12.2 0 0 1 0 17.4"/>',
    muted: speaker + '<path d="m16 9 5.5 6m0-6L16 15"/>',
    wired: '<rect x="2" y="3.4" width="15.4" height="13.3" rx="1.2"/><path d="M8.3 17v4m-3 0H17m2.5-8v8M17 3.4h4.3v6.3h-4.3m1.2-3.9h1.8"/>',
    wifi: '<path d="M2.4 8a15.7 15.7 0 0 1 19.2 0M5.3 11.6a11.1 11.1 0 0 1 13.4 0M8.5 15a5.6 5.6 0 0 1 7 0"/><circle cx="12" cy="18.6" r=".95" fill="currentColor" stroke="none"/>',
    ime: '<path d="M3.5 7h17v9h-17zM12 3v18"/>'
  };

  const monitor = `
    <path d="M12.5 23.1h7v4.2h4.3v1.45H8.2V27.3h4.3Z" fill="url(#stand)" stroke="#182c3b" stroke-width=".7"/>
    <path d="M9 27.55h14" stroke="#edf7ff" stroke-opacity=".55" stroke-width=".55"/>
    <rect x="1.75" y="3.85" width="28.5" height="20.5" rx=".55" fill="#172e3c" stroke="url(#bezel)" stroke-width=".8"/>
    <path d="M2.7 4.8h26.6v18.45H2.7Z" fill="url(#screen)"/>
    <path d="M3.05 22.9V5.15h25.9" stroke="#a2f4ff" stroke-opacity=".67" stroke-width=".65"/>
    <path d="M2.7 23h26.6v.5H2.7Z" fill="#07557d"/>
  `;

  const folder = {
    gradients: {
      tab: ['#ffe986', '#ffbc24', '#d79307'],
      face: ['#fff0b1', '#ffda67', '#ffc44b']
    },
    body: `
      <path d="M2 8a2 2 0 0 1 2-2h7.3c.9 0 1.6.4 2.2 1.1l1.2 1.4H28c1.1 0 2 .9 2 2v14.75c0 1.25-.9 2-2 2H4c-1.2 0-2-.8-2-2Z" fill="url(#tab)" stroke="#96600f" stroke-width=".5"/>
      <path d="M2.2 10.5h8.45c.7 0 1.3-.3 1.9-.9l.75-.75H28c1.13 0 1.7.66 1.7 1.7v14.7c0 .95-.66 1.5-1.56 1.5H3.9c-1.04 0-1.7-.65-1.7-1.6Z" fill="url(#face)" stroke="#f3c056" stroke-width=".55"/>
      <path d="M3.4 11.6h7.1c1 0 1.6-.4 2.3-1l.7-.7h14.3" stroke="#fff7d0" stroke-opacity=".9" stroke-width=".65"/>
      <path d="M3 25.8h25.5" stroke="#ffec91" stroke-opacity=".65" stroke-width=".65"/>
    `
  };

  const monitorGradients = {
    screen: ['#53d9e8', '#159ccc', '#056ca8'],
    bezel: ['#e3edf3', '#94a3ac', '#244152'],
    stand: ['#49535b', '#bdc7cd', '#647782']
  };

  const gear = 'm13.05 3-.83 3.3-2.66 1.55-3.28-.92-2.98 5.16 2.45 2.38v3.06L3.3 19.91l2.98 5.16 3.28-.92 2.66 1.55.83 3.3h5.9l.83-3.3 2.66-1.55 3.28.92 2.98-5.16-2.45-2.38v-3.06l2.45-2.38-2.98-5.16-3.28.92-2.66-1.55-.83-3.3Z';

  const colorIcons = {
    folder,
    administrator: folder,
    pc: {
      gradients: monitorGradients,
      body: monitor
    },
    net: {
      gradients: {
        ...monitorGradients,
        globe: ['#a1e3f7', '#489cc4', '#1c587c'],
        land: ['#f5ffff', '#b4e1ef', '#68a3ba']
      },
      body: `
        <g transform="translate(5 7) scale(.86)">${monitor}</g>
        <circle cx="9" cy="9.75" r="7.55" fill="url(#globe)" stroke="#73a9be" stroke-width=".48"/>
        <path d="m3.42 5.85.93-1.37 2.1-1.24 1.7-.04-.56 1.38-1.88 1.06-.39 1.24-1.16.23Zm8.16-2.68 1.74.9.37 1.42 1.65 1.28.83 2.54-.78.95-1.53-.7-.44-1.7-1.4-.65-.97-1.75Zm-9.14 4.4 1.1 1.92 2.45.44 1.57 1.54 1.42.27.91 1.56-1.55 1.62-.18 2.09-2.51-.85-.79-1.38-1.56-.64a7.1 7.1 0 0 1-.86-6.57Z" fill="url(#land)"/>
        <path d="M3 6.5a7 7 0 0 1 5.5-3.7" stroke="#e1faff" stroke-opacity=".8" stroke-width=".65"/>
      `
    },
    bin: {
      gradients: {
        glass: ['#e5f3f7', '#9aaeb6', '#bfc9ce'],
        rim: ['#f0ffff', '#aab9c3', '#728590'],
        arrow: ['#00a6e5', '#0086cc', '#006aa8']
      },
      body: `
        <path d="m4.4 5.9 1.2-3.1h20.8l1.2 3.1-2.5 23.7H6.9Z" fill="url(#glass)" stroke="#7c929c" stroke-width=".7"/>
        <path d="M5.4 7h21.2l-2.25 20.8H7.65Z" fill="#355c70" opacity=".19"/>
        <path d="M4.4 5.9 5.6 2.8h20.8l1.2 3.1v1.6H4.4Z" fill="url(#rim)" stroke="#d5e1e6" stroke-width=".5"/>
        <path d="m5.8 8.7 1.9 18.8m18.5-18.8-1.9 18.8M7.5 28.2h17" stroke="#e4f0f3" stroke-opacity=".62" stroke-width=".65"/>
        <path d="M12.15 12.5 14 9.8h4.17l1.82 3.05 1.68-.92-1 4.43-4.45-1.07 1.64-1-1.67-2.65-1.72 2.65Zm8.65 3.82 2.18.2 1.2 3.1-2.12 3.8-3.84.1.03 1.58-3.22-2.94 3.02-3.22.12 1.64h2.04l1.2-2.02Zm-7.48.75 1.38 3.89-1.49-.46-.94 1.74h1.92v2.85h-3.21l-2.4-3.33 1.42-2.42-1.51-.43Z" fill="url(#arrow)"/>
      `
    },
    panel: {
      gradients: {
        border: ['#67dbf5', '#1a9bce', '#0b5da4'],
        panel: ['#e4f9ff', '#91d7f4', '#429cd8'],
        chart: ['#4cc7ff', '#1793d2', '#106da6']
      },
      body: `
        <rect x=".9" y="4.55" width="30.2" height="23.1" rx="1.1" fill="url(#border)" stroke="#074d87" stroke-width=".7"/>
        <rect x="2.3" y="6" width="27.35" height="20" rx=".72" fill="url(#panel)" stroke="#8cf0ff" stroke-width=".7"/>
        <path d="M10.5 8.4v6.8h6.9a6.2 6.2 0 1 1-6.9-6.8Z" fill="url(#chart)"/>
        <path d="M11.6 8.2a6.1 6.1 0 0 1 6 6.1h-6Z" fill="#fba329" stroke="#fff2bb" stroke-width=".65"/>
        <path d="M20 9.7h7.7v2.1H20zm0 5h7.7v2.1H20zm0 4.9h7.7v2.1H20z" fill="#217eb4"/>
        <path d="M22.2 9.2h3.1v3.1h-3.1zm2.3 5h3.1v3.1h-3.1zm-2.9 4.9h3.1v3.1h-3.1z" fill="#c4f2fd" stroke="#387fac" stroke-width=".45"/>
        <path d="M5 23h21.8v1.6H5Z" fill="#238bc2"/><path d="M5 23h9.7v1.6H5Z" fill="#faba43"/><rect x="14.35" y="22.4" width="2.2" height="2.8" rx=".5" fill="#dffaff" stroke="#1d80af" stroke-width=".5"/>
      `
    },
    text: {
      gradients: { paper: ['#fff', '#f0f8ff', '#bacddd'] },
      body: `
        <path d="M6.2 2.7h13.6l6.1 6.15v20.45H6.2Z" fill="url(#paper)" stroke="#72899e" stroke-width=".85"/>
        <path d="M19.8 2.7v6.15h6.1" fill="#d0e0ef" stroke="#829cb4" stroke-width=".65"/>
        <path d="M9.6 13h12.7M9.6 16.6h12.7M9.6 20.2h12.7M9.6 23.8h8.9" stroke="#6b879e" stroke-width=".85"/>
      `
    },
    notepad: {
      gradients: {
        cover: ['#bce9fd', '#69bacf', '#338aaa'],
        page: ['#fffdf4', '#fbf5e4', '#c9c1a8']
      },
      body: `
        <path d="M7 3.2 27 3l.65 28-20.2-5Z" fill="url(#page)" stroke="#777e80" stroke-width=".65"/>
        <path d="M10 5.3 25.85 5l.3 23.6-17.4-4.2Z" fill="#fffcf2" opacity=".75"/>
        <path d="M23.7 24.75 25.85 5l.3 23.6-3.55-.87Z" fill="#dfd9c3"/>
        <path d="M8.8 2.1 26 3.65l-1.7 7.45-6 16.9-8.25-2.3-7.85-5.1C5 17.4 5.55 9 8.8 2.1Z" fill="url(#cover)" stroke="#2c758a" stroke-width=".8"/>
        <path d="M9 2.7c-.8 1.6-1.55 3.6-2.1 5.3l17.9 1.7L26 3.65Z" fill="#388fa7"/>
        <path d="m9.1 5.6 15.1 1.48M7.1 10.2l15.7 1.65M6.25 13.2l15.5 1.8m-16.45 1.3 15.3 1.95m-16.4 1.1 15.2 2.35" stroke="#dcf7ff" stroke-opacity=".54" stroke-width=".65"/>
      `
    },
    powershell: {
      gradients: { shell: ['#80c7ff', '#3b83ed', '#1e4fbd'] },
      body: `
        <path d="M6.1 4.7h24.3l-5.5 22.5H1.3Z" fill="url(#shell)" stroke="#29426e" stroke-width=".65"/>
        <path d="M6.6 5.3h23.2L24.55 26.6H2.35" stroke="#acd9ff" stroke-opacity=".78" stroke-width=".65"/>
        <path d="m10 9 7.7 6.8-10.15 6.05m8.8.4h5.5" stroke="#f4fbff" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round"/>
      `
    },
    terminal: {
      gradients: {
        case: ['#5a5b64', '#36363d', '#19191f'],
        screen: ['#1d1e23', '#131318', '#09090b']
      },
      body: `
        <rect x="1.8" y="4" width="28.4" height="24" rx="2.9" fill="url(#case)" stroke="#101116" stroke-width=".7"/>
        <rect x="3.15" y="6.9" width="25.7" height="19.9" rx="1.75" fill="url(#screen)"/>
        <path d="M4.2 5.75h20.3" stroke="#ebedf4" stroke-opacity=".53" stroke-width=".85" stroke-linecap="round"/>
        <path d="m7.7 11 5 4.5-5 4.5m7.5-.05h7" stroke="#f4f6fb" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>
      `
    },
    cmd: {
      gradients: { frame: ['#e2e6ec', '#9d9da2', '#5f6369'] },
      body: `
        <rect x="1.7" y="5" width="28.6" height="22" rx=".45" fill="#050506" stroke="url(#frame)" stroke-width="1.35"/>
        <path d="M2.3 5.5h27.4v3.15H2.3Z" fill="#686b72"/><path d="M3 6.1h6.5" stroke="#ccd0d7" stroke-width=".7"/>
        <path d="M6.3 10h-2v3h2m1.35-2.5h.2m-.2 2h.2M9.3 10l1.55 3m1.2-2.65 1.35 1.25-1.35 1.25m2.55.5h2.15" stroke="#d9dbe0" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>
      `
    },
    events: {
      gradients: {
        spine: ['#b7d9f1', '#7298b8', '#465e79'],
        page: ['#f8fcff', '#ccddf0', '#839fbe']
      },
      body: `
        <path d="M6 1.9 24.6 5.1v25L6 26Z" fill="url(#page)" stroke="#758eab" stroke-width=".6"/>
        <path d="M5 2.1h3.8v25.15L5 25.9Z" fill="url(#spine)" stroke="#9cc0d8" stroke-width=".5"/>
        <path d="m24.6 5.1 2.4-.9v24.4l-2.4 1.5Z" fill="#4f6a89"/>
        <path d="m10 6.1 12 2m-12 2.5 4.3.63m-4.3 3 3.1.5m-3.1 3.9 1.8.3m-1.8 5.2 1.8.3" stroke="#849bb4" stroke-width=".75"/>
        <path d="m17.85 9.7 3.75 7.75-7.45-.75Z" fill="#ffd545" stroke="#c09329" stroke-width=".57"/>
        <path d="M17.85 12.45v2.05m0 1.15v.2" stroke="#594427" stroke-width=".82" stroke-linecap="round"/>
        <ellipse cx="16.2" cy="22.6" rx="4.15" ry="4.3" fill="#da352d" stroke="#a32728" stroke-width=".55"/>
        <path d="m14.65 21.05 3.1 3.1m0-3.1-3.1 3.1" stroke="#ffe3da" stroke-width="1" stroke-linecap="round"/>
      `
    },
    paint: {
      gradients: {
        palette: ['#f5ffff', '#c7e2f2', '#79abc9'],
        wood: ['#ffda8f', '#e7a857', '#a46430'],
        bristle: ['#e8ceaa', '#b08759', '#6d4c32']
      },
      body: `
        <path d="M2 18C5 9.7 13.5 4.55 22.4 6.45c5.6 1.15 7.35 4.4 6.9 9.1-.55 5.65-5.55 11.45-11.8 13.35-3.15.95-6.6 1.1-8.65-.2-1.7-1.1.1-3.85-1.85-4.35-1.7-.45-2.45 2-4.1 1.5C.75 25.25.75 21.4 2 18Z" fill="url(#palette)" stroke="#4e89ab" stroke-width=".55"/>
        <path d="M3.15 18.15C5.9 11.2 13.45 5.85 21.5 7.3" stroke="#fff" stroke-opacity=".82" stroke-width=".7"/>
        <ellipse cx="7.15" cy="19.25" rx="1.7" ry="1.35" transform="rotate(-40 7.15 19.25)" fill="#ec644e"/>
        <ellipse cx="10.35" cy="14.7" rx="1.65" ry="1.35" transform="rotate(-40 10.35 14.7)" fill="#fcbb2b"/>
        <ellipse cx="14.95" cy="11.6" rx="1.75" ry="1.4" transform="rotate(-32 14.95 11.6)" fill="#38a9e1"/>
        <ellipse cx="20" cy="11" rx="1.6" ry="1.35" fill="#665bc5"/>
        <ellipse cx="10.9" cy="23.2" rx="1.75" ry="1.3" transform="rotate(-25 10.9 23.2)" fill="#174976"/>
        <path d="M25.4 6.5 28 7.8l-8.8 20.8c-.42 1-.99 1.42-1.48 1.25-.5-.16-.6-.9-.21-2.01Z" fill="url(#wood)" stroke="#8d5a36" stroke-width=".43"/>
        <path d="m24.6 8.8 3 1.25-1.9 4.25-2.6-1Z" fill="#d2dbe3" stroke="#7a8a9a" stroke-width=".43"/>
        <path d="M24.8 7.9c.91-1.65 1.85-3.6.15-5.6 3.95-.1 6.9 2 6.7 4.65-.22 2.56-2.55 3.8-4.3 3.18Z" fill="url(#bristle)" stroke="#a67a4c" stroke-width=".42"/>
      `
    },
    snip: {
      gradients: {
        paper: ['#fff', '#f5fbff', '#c0d6e6'],
        metal: ['#f7fbff', '#c3d4e4', '#7e91a3'],
        blue: ['#63c2ed', '#2197cf', '#026391']
      },
      body: `
        <path d="M4.2 12.8c2-4.2 7.1-8 14.3-9.05 5.85-.85 10.75.85 10.75 4.15 0 3.6-5.2 8.85-11.4 11.4C12.25 21.6 3 22.1 2.5 18.35c-.25-1.9.65-3.5 1.7-5.55Z" fill="url(#paper)" stroke="#9f514c" stroke-width="1.08"/>
        <path d="M5 14.65c1.7 2.8 7.2 3.3 12 1.15 5.6-2.4 10.2-7.05 9.6-9.2" stroke="#e67d71" stroke-width=".8" stroke-linecap="round"/>
        <path d="m10.4 8.55 9.1 9.2.7 5.2-4.15-4.2Zm15.9-1.5-5.1 10.7 5.7.85-6.25 1.45-2.7-.6Z" fill="url(#metal)" stroke="#738993" stroke-width=".45"/>
        <path d="M18.7 19.6c-1.7.06-2.65 3.8-1.95 7.05.67 3.25 2.25 4.05 3.42 3.7 1.48-.46 1.1-3.65.25-5.65-.5-1.2-.65-2.4-.15-3.7m.7-1.3c1.45-.5 3.15-.57 5.05-.37 3.45.38 5.5 1.5 4.9 3.3-.47 1.45-4.17 1.12-6 .1-1.45-.82-2.25-.9-3.75-.6" stroke="url(#blue)" stroke-width="1.55" stroke-linecap="round"/>
        <circle cx="19.45" cy="19.65" r="1.15" fill="#d4ecfa" stroke="#226e99" stroke-width=".65"/>
      `
    },
    settings: {
      gradients: { steel: ['#eff5fc', '#a7b7c9', '#607389'] },
      body: `
        <path d="${gear}" fill="url(#steel)" stroke="#384d62" stroke-width=".9" stroke-linejoin="round"/>
        <path d="m13.5 4.2-.75 2.85-3.1 1.7-2.9-.8L4.37 12.2" stroke="#f2f7ff" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="6.1" fill="#506477" stroke="#dce8f6" stroke-width="1"/>
        <circle cx="16" cy="16" r="4.3" fill="#192632" stroke="#526f85" stroke-width=".7"/>
      `
    },
    arch: {
      gradients: { plate: ['#a9efff', '#4ba8e0', '#2a5c99'], shade: ['#63a4d8', '#365e9c', '#182d59'] },
      body: `
        <path d="m2 21.4 14-7.75 14 7.75v2L16 31 2 23.4Z" fill="url(#shade)" stroke="#202f5a" stroke-width=".55"/>
        <path d="m2 15.55 14-7.75 14 7.75v2L16 25.15 2 17.55Z" fill="url(#shade)" stroke="#223c67" stroke-width=".7"/>
        <path d="m2 9.55 14-7.75 14 7.75v2L16 19.15 2 11.55Z" fill="url(#plate)" stroke="#1f5882" stroke-width=".7"/>
        <path d="M2.65 9.6 16 2.25 29.35 9.6 16 16.95Z" fill="url(#plate)" stroke="#a1e5fb" stroke-width=".6"/>
        <path d="m2.75 15.6 13.25 7.2 13.25-7.2M2.75 21.45 16 28.7l13.25-7.25" stroke="#84c6f1" stroke-width=".57" stroke-opacity=".78"/>
      `
    },
    footage: {
      gradients: { frame: ['#cda5f1', '#7764b9', '#514881'], screen: ['#49466c', '#302b4d', '#1b152f'] },
      body: `
        <rect x="1.6" y="5.45" width="28.8" height="21.1" rx="3" fill="url(#frame)" stroke="#3e2e66" stroke-width=".66"/>
        <rect x="6.8" y="7.45" width="18.4" height="17.1" rx="1.3" fill="url(#screen)" stroke="#d0b3f5" stroke-width=".55"/>
        <path d="M4 8.55h1.55m-1.55 5h1.55m-1.55 4.9h1.55m-1.55 4.95h1.55m20.9-14.85H28m-1.55 5H28m-1.55 4.9H28m-1.55 4.95H28" stroke="#eddbff" stroke-width="1.2" stroke-linecap="round"/>
        <path d="m13 10.85 8.6 5.15L13 21.15Z" fill="#f4e4ff" stroke="#c2b2ee" stroke-width=".5" stroke-linejoin="round"/>
      `
    },
    start: {
      gradients: { pane: ['#5bdbfb', '#41bcef', '#299ee8'] },
      body: '<path d="M3.1 3.1h12v12h-12zm13.8 0h12v12h-12zM3.1 16.9h12v12h-12zm13.8 0h12v12h-12z" fill="url(#pane)"/>'
    }
  };

  // Keep icon dimensions independent of generic shell rules for descendant SVGs.
  const svgStyle = 'style="width:100%;height:100%;fill:none;stroke:none"';
  let sequence = 0;

  function colorMarkup({ gradients, body }) {
    // Each rendered copy owns its gradient IDs, including copies of the same icon.
    const uid = `sv09-ink-${++sequence}-`;
    const defs = Object.entries(gradients).map(([name, stops]) =>
      `<linearGradient id="${uid}${name}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${stops[0]}"/><stop offset=".56" stop-color="${stops[1]}"/><stop offset="1" stop-color="${stops[2]}"/></linearGradient>`
    ).join('');
    const artwork = body.replace(/url\(#([a-z]+)\)/g, (_match, name) => `url(#${uid}${name})`);
    return `<svg viewBox="0 0 32 32" width="32" height="32" focusable="false" ${svgStyle}><defs>${defs}</defs>${artwork}</svg>`;
  }

  function lineMarkup(artwork) {
    return `<svg viewBox="0 0 24 24" width="24" height="24" focusable="false" ${svgStyle}><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${artwork}</g></svg>`;
  }

  window.SV09Icon = (id) => {
    // Callers can use an empty result for IDs outside the SV09 icon set.
    let artwork;
    if (Object.hasOwn(assetIcons, id)) {
      artwork = `<img src="${assetIcons[id]}" alt="" draggable="false" width="32" height="32">`;
    } else if (Object.hasOwn(lineIcons, id)) {
      artwork = lineMarkup(lineIcons[id]);
    } else if (Object.hasOwn(colorIcons, id)) {
      artwork = colorMarkup(colorIcons[id]);
    } else {
      return '';
    }
    return `<span class="sv09-icon" aria-hidden="true">${artwork}</span>`;
  };
})();
