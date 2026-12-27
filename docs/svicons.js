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
        panel: ['#e7f4ff', '#9dcdf6', '#5d9ce3'],
        chart: ['#4facf8', '#417fd1', '#2264b1']
      },
      body: `
        <rect x=".9" y="4.55" width="30.2" height="23.1" rx="1.1" fill="url(#border)" stroke="#074d87" stroke-width=".7"/>
        <rect x="2.3" y="6" width="27.35" height="20" rx=".72" fill="url(#panel)" stroke="#8cf0ff" stroke-width=".7"/>
        <path d="M10.5 8.4v6.8h6.9a6.2 6.2 0 1 1-6.9-6.8Z" fill="url(#chart)"/>
        <path d="M11.6 8.2a6.1 6.1 0 0 1 6 6.1h-6Z" fill="#f08e33" stroke="#ffead9" stroke-width=".65"/>
        <path d="M20 9.7h7.7v2.1H20zm0 5h7.7v2.1H20zm0 4.9h7.7v2.1H20z" fill="#217eb4"/>
        <path d="M22.2 9.2h3.1v3.1h-3.1zm2.3 5h3.1v3.1h-3.1zm-2.9 4.9h3.1v3.1h-3.1z" fill="#c4f2fd" stroke="#387fac" stroke-width=".45"/>
        <path d="M5 23h21.8v1.6H5Z" fill="#2775bc"/><path d="M5 23h9.7v1.6H5Z" fill="#f38f3b"/><rect x="14.35" y="22.4" width="2.2" height="2.8" rx=".5" fill="#dffaff" stroke="#1d80af" stroke-width=".5"/>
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
      gradients: { frame: ['#d5d8e0', '#91959e', '#5e636b'] },
      body: `
        <rect x="1.7" y="4.85" width="28.6" height="22.3" rx=".45" fill="#09090c" stroke="url(#frame)" stroke-width="1.45"/>
        <path d="M2.3 5.4h27.4v3.4H2.3Z" fill="#747881"/>
        <path d="M3.65 6.9h5.6m16.5 0h2.4" stroke="#c7cdd5" stroke-width="1.05"/>
        <path d="m5.6 11.6 3 2.85-3 2.85m6.2 0h5.8" stroke="#f4f5f9" stroke-width="1.9" stroke-linecap="square" stroke-linejoin="round"/>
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
        palette: ['#f5faff', '#d7e4f4', '#8aabcd'],
        wood: ['#ffda8f', '#e7a857', '#a46430'],
        bristle: ['#e8ceaa', '#b08759', '#6d4c32']
      },
      body: `
        <path d="M2 18C5 9.7 13.5 4.55 22.4 6.45c5.6 1.15 7.35 4.4 6.9 9.1-.55 5.65-5.55 11.45-11.8 13.35-3.15.95-6.6 1.1-8.65-.2-1.7-1.1.1-3.85-1.85-4.35-1.7-.45-2.45 2-4.1 1.5C.75 25.25.75 21.4 2 18Z" fill="url(#palette)" stroke="#4e89ab" stroke-width=".55"/>
        <path d="M3.15 18.15C5.9 11.2 13.45 5.85 21.5 7.3" stroke="#fff" stroke-opacity=".82" stroke-width=".7"/>
        <ellipse cx="6.9" cy="19.25" rx="2.05" ry="1.65" transform="rotate(-40 6.9 19.25)" fill="#e65c49"/>
        <ellipse cx="10.55" cy="14.55" rx="2.05" ry="1.6" transform="rotate(-40 10.55 14.55)" fill="#ed9828"/>
        <ellipse cx="15" cy="11.45" rx="2.05" ry="1.65" transform="rotate(-32 15 11.45)" fill="#1c9edb"/>
        <ellipse cx="20" cy="11.4" rx="1.85" ry="1.6" fill="#665bc5"/>
        <ellipse cx="10.9" cy="23.5" rx="2.1" ry="1.65" transform="rotate(-25 10.9 23.5)" fill="#174976"/>
        <path d="M25.4 6.5 28 7.8l-8.8 20.8c-.42 1-.99 1.42-1.48 1.25-.5-.16-.6-.9-.21-2.01Z" fill="url(#wood)" stroke="#8d5a36" stroke-width=".43"/>
        <path d="m24.6 8.8 3 1.25-1.9 4.25-2.6-1Z" fill="#d2dbe3" stroke="#7a8a9a" stroke-width=".43"/>
        <path d="M24.8 7.9c.91-1.65 1.85-3.6.15-5.6 3.6-.1 6.2 2 6 4.65-.2 2.42-2.12 3.65-3.6 3.18Z" fill="url(#bristle)" stroke="#a67a4c" stroke-width=".42"/>
      `
    },
    snip: {
      gradients: {
        paper: ['#fff', '#f5fbff', '#c0d6e6'],
        metal: ['#f7fbff', '#c3d4e4', '#7e91a3'],
        blue: ['#63c2ed', '#2197cf', '#026391']
      },
      body: `
        <path d="M3.2 12.8c2.8-4.85 8.5-8.4 15.3-9.5 5.9-.95 10.3.7 10.3 4.05 0 3.8-5.45 8.8-11.45 11.5C11.7 21.4 3 21.75 2 18.3c-.48-1.65.14-3.5 1.2-5.5Z" fill="url(#paper)" stroke="#cc544c" stroke-width="1.45"/>
        <path d="M5 14.65c1.7 2.8 7.2 3.3 12 1.15 5.6-2.4 10.2-7.05 9.6-9.2" stroke="#e67d71" stroke-width="1.15" stroke-linecap="round"/>
        <path d="m9.7 8.5 12.15 9.95-2.1 3.34-5-4.5ZM26 7.05l-4.1 12.3-3.25 1.4.2-4Z" fill="url(#metal)" stroke="#67808f" stroke-width=".6"/>
        <ellipse cx="19.6" cy="25.3" rx="3.35" ry="4.35" transform="rotate(-18 19.6 25.3)" stroke="url(#blue)" stroke-width="2.25"/>
        <ellipse cx="26.2" cy="21.6" rx="4.35" ry="2.85" transform="rotate(14 26.2 21.6)" stroke="url(#blue)" stroke-width="2.15"/>
        <circle cx="20" cy="18.75" r="1.35" fill="#d4ecfa" stroke="#226e99" stroke-width=".75"/>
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


  const silver = ['#f9fdff', '#b8c9d4', '#718393'];
  const graphite = ['#65717d', '#37414d', '#212830'];
  const skyBlue = ['#b2efff', '#42b6ed', '#1178be'];
  const trueBlue = ['#8fc7ff', '#316ee4', '#193b9c'];
  const winterBlue = ['#edfaff', '#d1eaf6', '#91b4cb'];
  const appArt = (body, gradients = {}) => ({ body, gradients });

  const miniatureShield = `
    <path d="M16 12.4c4.6-1.2 7.5-1.2 12.1 0v4.7c0 4-2.5 6.6-6 8.6-3.5-2-6.1-4.6-6.1-8.6Z" fill="#e6edff" stroke="#4c5e84" stroke-width=".75"/>
    <path d="M22.05 12.7v5.05h-5.25v-4.5Zm0 5.05h5.2c-.3 3.35-2.3 5.2-5.2 7Z" fill="#f5bb3d"/>
    <path d="M22.05 12.7v5.05h5.2v-4.5Zm-5.25 5.05h5.25v7c-2.9-1.75-4.9-3.6-5.25-7Z" fill="#316ac6"/>
  `;

  // Both bitness shortcuts share the data-source artwork.
  const odbcIcon = appArt(`
    <rect x="2" y="2.2" width="28" height="22.1" rx=".6" fill="#f6fbff" stroke="#758ca2" stroke-width=".8"/>
    <path d="M2.2 2.4h27.6v4H2.2Z" fill="url(#title)"/>
    <path d="M5 8.8h5v2H5zm7.5 0h5v2h-5zm7.5 0h6v2h-6ZM5 13h5v1.7H5zm7.5 0h5v1.7h-5zm7.5 0h6v1.7h-6Z" fill="#8196a6"/>
    <path d="M2.5 18.6c4.75-3.6 13.4-4.35 19.25-2.65l6.1 2.35v7.5l-6.3 3.35c-7.2 1.1-15.15-.65-19.05-3.15Z" fill="url(#metal)" stroke="#5d7482" stroke-width=".75"/>
    <path d="M2.65 18.65c5.35-3.85 14.1-4.2 19.1-2.7l6.1 2.35-6.85 4c-6.15 1-13.6-.5-18.35-3.65Z" fill="#c5d6e1" stroke="#5d7482" stroke-width=".75"/>
    <ellipse cx="12.5" cy="18.45" rx="3.6" ry="1.4" fill="#8197a7"/>
    <path d="m5.2 22.65 5.1 1.5m3.45.6 3.35.4m4.1-2.8v6.85m2.8-4.05 2.15-1.25" stroke="#496475" stroke-width="1.2" stroke-linecap="round"/>
  `, { title: ['#8dbbf5', '#46669c', '#263c66'], metal: silver });

  function powershellApp(stops, rim, hasDock = false) {
    const dock = hasDock ? '<path d="M4.2 23.75h25l-1.45 5a1.25 1.25 0 0 1-1.3.9H2.05Zm2.22 1.65h12v2.3h-12Zm14.5 0h4.1v2.3h-4.1Z" fill="url(#dock)" fill-rule="evenodd" stroke="#506977" stroke-width=".7"/>' : '';
    const bottom = hasDock ? 24.5 : 28.1;
    return appArt(`
      ${dock}
      <path d="M7 3.3h24l-5.45 ${bottom - 3.3}H1.5Z" fill="url(#face)" stroke="${rim}" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M7.7 4.15h21.9M7.7 4.15 2.7 ${bottom - .9}" stroke="#edf8ff" stroke-width=".7" opacity=".5"/>
      <path d="m10.15 8.35 6.9 7-9.1 6.45m8.5-.05h6.75" stroke="#f7fbff" stroke-width="2.85" stroke-linecap="square" stroke-linejoin="round"/>
    `, hasDock ? { face: stops, dock: silver } : { face: stops });
  }

  const psIseIcon = powershellApp(['#4fd1ff', '#199dca', '#08799f'], '#195e7f', true);
  const psClassicIcon = powershellApp(['#76abff', '#4380e6', '#2351b8'], '#294e97');

  function mediaPlayerApp(stops) {
    return appArt(`
      <path d="M4.9 4.2 24.65 5l3.8 2.3v20.15l-3.8 1.64-19.75-1.1Z" fill="url(#box)" stroke="#5b7a90" stroke-width=".7"/>
      <path d="m5.6 5.35 19.05.85v21.8L5.6 26.9Z" fill="#a9d5ea" stroke="#d6eff8" stroke-width=".85"/>
      <path d="m24.65 6.2 2.85 1.6v18.8l-2.85 1.1Z" fill="#598ca6"/>
      <circle cx="14.65" cy="16.6" r="8.55" fill="url(#disc)" stroke="#b76033" stroke-width=".75"/>
      <path d="m11.9 11 8.15 5.6-8.15 5.6Z" fill="#fffaf3" stroke="#fff" stroke-width=".55" stroke-linejoin="round"/>
      <path d="M7.6 15.3a7.2 7.2 0 0 1 6.35-5.65" stroke="#ffe5ba" stroke-width=".7" stroke-linecap="round"/>
    `, { box: stops, disc: ['#ffca78', '#fa883c', '#db4c15'] });
  }

  const gamepad = `
    <path d="M9.1 10.75h13.85c2.4 0 3.6 1.6 4.4 3.65l2.6 7.75c.9 2.85-1.75 4.85-4.1 3.2l-4.25-3.6H10.35l-4.25 3.6c-2.35 1.65-5-.35-4.1-3.2l2.6-7.75c.75-2.15 2.15-3.65 4.5-3.65Z" fill="url(#pad)" stroke="#3f6b92" stroke-width=".9"/>
    <path d="M9.8 14v6m-3-3h6" stroke="#1b4065" stroke-width="1.65" stroke-linecap="square"/>
    <circle cx="21.9" cy="15.15" r="1.35" fill="#277db7"/>
    <circle cx="24.25" cy="18.85" r="1.35" fill="#6858aa"/>
  `;

  function gaugeApp(resource) {
    const needleAngle = resource ? ' transform="rotate(32 16 17)"' : '';
    return appArt(`
      <circle cx="16" cy="16" r="14.1" fill="url(#rim)" stroke="#747d82" stroke-width=".85"/>
      <circle cx="16" cy="16" r="11.75" fill="url(#face)" stroke="#fffaf7" stroke-width=".7"/>
      <path d="M6.5 20.35a10.5 10.5 0 1 1 19 0" stroke="#8c8176" stroke-width="1.25"/>
      <path d="M23.15 8.88a10.5 10.5 0 0 1 2.38 11.47" stroke="${resource ? '#d6963f' : '#bf5839'}" stroke-width="2.05"/>
      <path d="m7.7 18.8 1.7-.72m-1.35-4.2 1.7.35m.65-4.4 1.05 1.3M16 7.6v1.75m5.25.5-1.05 1.25m3.65 2.75-1.7.38m1.7 4.55-1.6-.7" stroke="#665c54" stroke-width=".72" stroke-linecap="round"/>
      <path d="M16 17 10.6 8.8"${needleAngle} stroke="#b9332f" stroke-width="2.25" stroke-linecap="round"/>
      <circle cx="16" cy="17" r="1.65" fill="#a42e23" stroke="#edb170" stroke-width=".65"/>
      <path d="M12.75 22.15h6.5v2.1h-6.5Z" fill="#9ea9ac"/><path d="M13.25 22.65h5.5" stroke="#f8fafa" stroke-width=".48"/>
    `, { rim: silver, face: ['#fffcfa', '#eee8e6', '#bbb5b4'] });
  }

  function registryCube(x, y, size) {
    return `
      <g transform="translate(${x} ${y}) scale(${size / 15})" stroke="#125983" stroke-width=".65" stroke-linejoin="round">
        <path d="m0 3.7 7.6-3.7L15 3.56l-7.5 4.03Z" fill="#36b8ea"/>
        <path d="m0 3.7 7.5 3.89v8.1L0 11.66Z" fill="url(#front)"/>
        <path d="M7.5 7.59 15 3.56v8.1l-7.5 4.03Z" fill="url(#side)"/>
        <path d="m.65 3.72 6.85 3.52 6.76-3.64" stroke="#c3f6ff" stroke-opacity=".66" stroke-width=".65"/>
      </g>
    `;
  }

  const hardDisk = `
    <path d="m2.1 19.55 9.45-3.45 18.25 3.5-.6 5.85-8.65 3.45-18.45-3Z" fill="url(#metal)" stroke="#6e7982" stroke-width=".68"/>
    <path d="m2.45 19.7 18.2 3.2 8.85-3.15m-8.85 3.15-.1 5.65" stroke="#576976" stroke-width=".75"/>
    <path d="m4.1 22.8 5.05.85v1.12l-5.05-.82Zm6.75 1.15 4.7.78v1.1l-4.7-.8Z" fill="#465b69"/>
    <circle cx="17" cy="25.9" r=".68" fill="#44b9e9"/>
  `;

  function monitorApp(screenDetail, badge = '') {
    return appArt(`
      <path d="m12.1 20.9 7.55 1.38-.35 3.42 4.55 1.45v1.95l-15.1-.52V26.6l3.25-1.05Z" fill="url(#metal)" stroke="#737b85" stroke-width=".75"/>
      <path d="M6.5 2.65 30.15 4.6l.35 16.8-3.5 2.65-23.75-3.5.5-16.2Z" fill="#6f8499" stroke="#4c5d73" stroke-width=".75"/>
      <path d="M3.9 3.95 27.6 6.15l-.6 17.9-23.75-3.5Z" fill="url(#metal)" stroke="#8c9ba9" stroke-width=".75"/>
      <path d="M5.4 5.7 25.9 7.5l-.65 14.65L4.8 19.35Z" fill="url(#display)" stroke="#233372" stroke-width=".82"/>
      <path d="M6.3 6.6 25.1 8.2l-.12 4.1c-5.25-2.25-10.4-1.2-18.9-.95Z" fill="#a7bdff" opacity=".42"/>
      <path d="m6.3 6.6-.52 11.93m.52-11.93 18.8 1.6" stroke="#d8e4ff" stroke-width=".75" opacity=".77"/>
      ${screenDetail}
      ${badge}
    `, { metal: silver, display: ['#738dff', '#2e40d4', '#15187f'] });
  }

  function windowsTerminalApp(title) {
    return appArt(`
      <rect x="1.5" y="4.6" width="29" height="22.8" rx=".75" fill="url(#case)" stroke="#40444c" stroke-width=".7"/>
      <path d="M1.85 5h28.3v4.15H1.85Z" fill="${title}"/>
      <path d="M2.2 5.1h11.3v4H2.2Z" fill="#c1c2c5"/><path d="M13.5 5.1h10.35v4H13.5Z" fill="#a4a5a8"/>
      <path d="M2.45 9.65h27.1" stroke="#c9cccf" stroke-width=".5" opacity=".48"/>
      <path d="m6.25 12.65 4.95 4.55-4.95 4.6m8.6.1h9.2" stroke="#edf1f5" stroke-width="2.55" stroke-linecap="square" stroke-linejoin="round"/>
    `, { case: ['#6a6e76', '#44464d', '#25262b'] });
  }


  const appIcons = {
    gamebar: appArt(`
      <path d="m20 7 8-2.9 2.45.95-8.1 3Z" fill="#b5e7ff"/>
      <path d="m20 7 8-2.9v16.75l-8 3.05Z" fill="url(#face)"/>
      <path d="M28 4.1 30.45 5v16.6L28 20.85Z" fill="url(#edge)"/>
      <path d="m11 10.25 8-2.95 2.55.85-8 2.95Z" fill="#c0eaff"/>
      <path d="m11 10.25 8-2.95v17.1l-8 3Z" fill="url(#face)"/>
      <path d="m19 7.3 2.55.85v17.1L19 24.4Z" fill="url(#edge)"/>
      <path d="M2 13.4 10 10.5l2.45.9-8 2.85Z" fill="#d2f2ff"/>
      <path d="M2 13.4 10 10.5v16.4l-8 2.9Z" fill="url(#face)"/>
      <path d="m10 10.5 2.45.9v16.45L10 26.9Z" fill="url(#edge)"/>
      <path d="m2.75 14 6.45-2.35m2.55-.65 6.45-2.35m2.55-.8 6.45-2.35" stroke="#e5f7ff" stroke-opacity=".68" stroke-width=".8"/>
    `, { edge: ['#326993', '#23547c', '#153b64'], face: ['#84ddff', '#43a9ed', '#1e70c5'] }),

    iscsi: appArt(`
      <circle cx="12.35" cy="11.65" r="9.65" fill="url(#water)" stroke="#3d6a94" stroke-width=".8"/>
      <path d="m5.05 5.9 2-2 3.4-.9.9 1.75-1.15 1.3.7 1.4-2.9 1.05-1.85 2.45-2.6-.95Zm9.55-3.15 2 .85 1.15 2.7 2.5 1.6.85 4.15-2.55.65-1.8-3.05-2.7-.8.8-1.85-1.15-1.5ZM3.9 13.3l2.4.35 2.4 1.75 1.65.45.9 2.85-1.85 1.85-3.4-2.1Z" fill="#8ff1fc"/>
      <path d="M4.9 7.9a8.9 8.9 0 0 1 7.8-5" stroke="#d2fbff" stroke-width=".85" opacity=".8"/>
      <path d="M6.6 12.85c4.45 3.2 10.8 4.1 14 1.3M12.4 3.2c-2.4 3.15-2.2 10.35.1 15.8" stroke="#d6f4ff" stroke-width=".6" opacity=".6"/>
      <path d="m10.5 15.5 7.1-3.5 8.8 2.8 1.1 8.55-7.55 3.8-9.45-3.45Z" fill="url(#case)" stroke="#566c7c" stroke-width=".75"/>
      <path d="m10.8 15.8 9.15 3.3 6.45-4.3m-6.45 4.3v7.8" stroke="#65839a" stroke-width=".7"/>
      <path d="m12.3 18.7 4.2 1.5v2.7l-4.2-1.5Z" fill="#31465e"/>
      <g transform="translate(.1 8.4) scale(1.08 .87)">${miniatureShield}</g>
    `, { water: trueBlue, case: silver }),

    store: appArt(`
      <path d="M8.8 8.4V4.1c0-1.05.9-1.85 1.95-1.85h10.5c1.05 0 1.95.8 1.95 1.85v4.3" stroke="#193f72" stroke-width="3.2"/>
      <path d="M9.17 7.3V4.1c0-.9.72-1.55 1.55-1.55h10.52c.85 0 1.55.65 1.55 1.55v3.2" stroke="#35c3f9" stroke-width="1.35"/>
      <path d="M3.25 6.8h25.5l1 21c.03 1.3-.85 2.15-2.15 2.15H4.4c-1.3 0-2.18-.85-2.15-2.15Z" fill="url(#bag)" stroke="#afb9c0" stroke-width=".62"/>
      <path d="M3.85 7.45h24.3M3.7 28.7h24.6" stroke="#fff" stroke-width=".7" opacity=".8"/>
      <path d="M9.25 12.8h6.1v6.1h-6.1Z" fill="#e65b34"/><path d="M16.65 12.8h6.1v6.1h-6.1Z" fill="#5d62bd"/><path d="M9.25 20.2h6.1v6.1h-6.1Z" fill="#1298db"/><path d="M16.65 20.2h6.1v6.1h-6.1Z" fill="#edae23"/>
    `, { bag: ['#fff', '#fbfcfd', '#c6cccf'] }),

    notepad3: appArt(`
      <path d="m9.65 3.2 16.9-1.15 1.25 28.25-20.55-4.55Z" fill="#aab5bc" stroke="#6b7983" stroke-width=".75"/>
      <path d="m9.65 3.2 14.3-1 1.25 26.85-19.05-4.2Z" fill="url(#paper)" stroke="#9c9da3" stroke-width=".65"/>
      <path d="M8.2 2.6 25.7 2l-2.15 7.75-5.5 17.3-7.75-1.9L3 21.25c2.55-4.35 3.3-12.1 5.2-18.65Z" fill="url(#cover)" stroke="#2a779c" stroke-width=".75"/>
      <path d="m8.2 2.6 17.5-.6-1.1 3.2-17.25.65Z" fill="#2f79a0"/>
      <path d="m8.45 8.2 14.4.15m-15.5 3.5 14.15.5m-15.45 3.1 14.25 1.15m-15.65 2.35 14.15 1.55" stroke="#d7f3fa" stroke-opacity=".62" stroke-width=".9"/>
    `, { paper: ['#fffcf7', '#f2f0f0', '#ccc8c7'], cover: ['#9be1ee', '#55bbd4', '#2586ad'] }),

    odbc32: odbcIcon,
    odbc64: odbcIcon,
    odr: appArt(`
      <rect x="1.25" y="4.9" width="29.5" height="22.2" rx=".6" fill="#f7fbff" stroke="#9ca7b2" stroke-width=".7"/>
      <path d="M1.6 5.2h28.8v3.35H1.6Z" fill="#858891"/>
      <path d="M8.7 9.65h14.65v15.6H8.7Z" fill="url(#tile)"/>
      <path d="M3.7 11.3h2.75m-2.75 4H6.45m-2.75 5.75H6.45m19.2-9.75h2.6m-2.6 4h2.6" stroke="#8796a5" stroke-width="1.15"/>
      <path d="M10.1 11.1v12.65" stroke="#9ae0fc" stroke-width="1.1" opacity=".72"/>
    `, { tile: ['#48b5e4', '#1d79b9', '#14588d'] }),

    powershell7: powershellApp(['#517897', '#233d56', '#0a151f'], '#5d7c9b'),
    pwsh: powershellApp(['#536781', '#203145', '#0a141e'], '#8396af'),

    tabtip: appArt(`
      <rect x="1.6" y="8.85" width="28.8" height="14.3" rx=".75" fill="url(#white)" stroke="#a8b5c1" stroke-width=".8"/>
      <path d="M4 11.25h24v9.4H4Z" fill="#16222d"/>
      <path d="M5.75 12.65h4.05v3.55H5.75Zm5.35 0h4.25v3.55H11.1Zm5.55 0h3.9v3.55h-3.9Zm5.2 0h4.4v3.55h-4.4ZM5.75 17.55h4.05v1.7H5.75Zm5.35 0h9.45v1.7H11.1Zm10.75 0h4.4v1.7h-4.4Z" fill="#f1f7fd"/>
    `, { white: ['#fff', '#edf3f9', '#b7c4ce'] }),

    wab: appArt(`
      <path d="M8.9 5.2h18.9l2.2 21.25H3.1L5.8 20Z" fill="#6b8795" stroke="#556b7a" stroke-width=".65"/>
      <path d="M5.85 9.35h4.05l-1 15.05H3.65Z" fill="#e79152"/>
      <path d="M8.3 4.9h17.1l.6 17.6H5.2Z" fill="url(#paper)" stroke="#83b1be" stroke-width=".7"/>
      <path d="M7.3 14h10.35v6.8H6.75Z" fill="#c6e3ed"/>
      <path d="M14 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" fill="#ba8e59"/>
      <path d="M8.15 18.65v-1.4a3.55 3.55 0 1 1 7.1 0v1.4Z" fill="#3b6c98"/>
      <path d="M17.4 9.4h5.3m-5.3 3.55h4.2m-4.2 3.4h5.3" stroke="#6294ab" stroke-width="1.2"/>
      <path d="M4.1 20.4h21.8l2.5 5.15-1.7 2.5H2.55v-4.2Z" fill="url(#case)" stroke="#4b7a8f" stroke-width=".7"/>
      <path d="M4.2 22.1h20.6" stroke="#cdf5ff" stroke-width=".7" opacity=".8"/>
    `, { paper: winterBlue, case: ['#8ddded', '#429fb8', '#206c94'] }),

    wabmig: appArt(`
      <path d="M1.8 8.75h28.4V27.6H1.8Z" fill="url(#paper)" stroke="#3683b5" stroke-width=".9"/>
      <path d="M3 9.75h26.2v3H3Z" fill="#ebfaff"/><path d="M4.9 14h10.2v9.6H4.9Zm12.4 1h9.6v1.75h-9.6Zm0 4h8.15v1.5H17.3Z" fill="#8ab0c7"/>
      <circle cx="9.85" cy="17.05" r="1.85" fill="#b88e65"/><path d="M7.15 22.55V22a2.7 2.7 0 1 1 5.4 0v.55Z" fill="#496d86"/>
      <path d="M11.75 8.9 19.6 1.75v4.9h9.65v5.6H19.6v4.65Z" fill="url(#arrow)" stroke="#216195" stroke-width="1" stroke-linejoin="round"/>
      <path d="m13.65 8.9 4.95-4.45m1 3.25h8.35" stroke="#cbeeff" stroke-width=".75"/>
    `, { paper: winterBlue, arrow: skyBlue }),

    wmp: mediaPlayerApp(['#c9f0ff', '#8bbad1', '#4f819b']),
    wmplegacy: mediaPlayerApp(['#c4e4f1', '#8eabb9', '#4d697e']),
    powershell: psClassicIcon,
    psx86: psClassicIcon,
    ise: psIseIcon,
    ise86: psIseIcon,

    memdiag: appArt(`
      <path d="M2.1 3.7h27.8v23.9H2.1Z" fill="url(#paper)" stroke="#80878d" stroke-width=".85"/>
      <path d="M2.5 4.1h27v3.55h-27Z" fill="#697782"/><path d="M4.25 5.7h7.5" stroke="#e1e5eb" stroke-width="1.2"/>
      <path d="m4.4 14.8 12.05-5.2 10.95 4.75-11.15 6.4Z" fill="#4b5460" stroke="#2d3745" stroke-width=".75"/>
      <path d="m4.4 14.8 11.85 5.95v4.9L4.4 19.7Z" fill="#98a0aa"/><path d="m16.25 20.75 11.15-6.4v4.9l-11.15 6.4Z" fill="#59626d"/>
      <path d="m6.9 15.1 3.1-1.35 3.25 1.45-3.05 1.5Zm5.4-2.4 3.3-1.5 3.1 1.3-3.15 1.65Zm1.1 5.2 3.1-1.5 3.25 1.35-3.1 1.65Zm5.4-2.65 3.35-1.65 2.85 1.3-3.1 1.55Z" fill="#2a3038"/>
      <path d="m17.9 21.5 0 2.45m2.6-3.9v2.45m2.6-3.97v2.45m2.65-3.98v2.45" stroke="#f9df9d" stroke-width="1.26"/>
    `, { paper: silver }),

    winget: appArt(`
      <rect x="1.2" y="4.65" width="29.6" height="22.7" rx=".6" fill="url(#frame)" stroke="#92a2af" stroke-width=".7"/>
      <path d="M1.85 5.3h28.3v3.2H1.85Z" fill="#788595"/>
      <path d="M4.3 10.35h7.05v14.7H4.3Z" fill="#d4e4ef"/>
      <path d="M12.55 10.35h14.9v14.7h-14.9Z" fill="url(#pane)"/>
      <path d="M20 12.6v6m-2.8-2.7 2.8 2.7 2.8-2.7m-7.02 4.05v1.8h8.44v-1.8" stroke="#e3f8ff" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M6.05 12.75h3.45m-3.45 3.1h3.45m-3.45 3.1h2.3" stroke="#758c9e" stroke-width=".9"/>
    `, { frame: winterBlue, pane: ['#49acf0', '#2179bd', '#174e87'] }),

    xbox: appArt(`
      <circle cx="16" cy="16" r="12.9" fill="url(#tile)" stroke="#76acdb" stroke-width="1.1"/>
      <path d="M5.7 14.1a10.5 10.5 0 0 1 10.1-8.6" stroke="#b8e3ff" stroke-width=".95" opacity=".76"/>
      ${gamepad}
    `, { tile: ['#629dcd', '#285f96', '#193a69'], pad: silver }),

    xboxce: appArt(`
      <rect x="1.8" y="2.55" width="28.4" height="26.9" rx="4.65" fill="url(#tile)" stroke="#79a7d5" stroke-width=".75"/>
      <path d="M3.8 25V7.2c0-1.45 1.15-2.6 2.65-2.6h18.9" stroke="#a8d6ff" stroke-width=".9" opacity=".74"/>
      <path d="M11.4 9.6h9.2v3.15h-9.2Zm-3.25 13.85h15.7v2.8H8.15Z" fill="#92b6df"/>
      <g transform="translate(3 4) scale(.8125)">${gamepad}</g>
    `, { tile: ['#679cde', '#385f9d', '#263d74'], pad: winterBlue }),

    xps: appArt(`
      <path d="m2.1 17.65 28-11.8-5.7 19.6-7.75-3.95-4.65 4.1-.85-5.9Z" fill="url(#paper)" stroke="#185a90" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="m11.15 19.7 15.6-10.5-10.1 12.3-4.65 4.1Z" fill="#226ca9" stroke="#21689e" stroke-width=".7"/>
      <path d="m4.5 17.75 22.25-8.55M20.55 18.1l4.2 2.1" stroke="#b6e9ff" stroke-width=".9" stroke-linecap="round"/>
    `, { paper: ['#9ee3ff', '#45aee8', '#216ba6'] }),

    events: colorIcons.events,


    taskschd: appArt(`
      <circle cx="16" cy="16" r="14.45" fill="url(#rim)" stroke="#8897a1" stroke-width=".7"/>
      <circle cx="16" cy="16" r="11.85" fill="url(#face)" stroke="#f8fcff" stroke-width=".75"/>
      <path d="M16 4.2a11.8 11.8 0 0 1 11.8 11.8H16Z" fill="url(#sector)"/>
      <path d="M16 4.8v2m0 18.4v2m-11.2-11.2h2m18.4 0h2M8.1 8.1l1.4 1.4m13 13 1.4 1.4m0-15.8-1.4 1.4m-13 13-1.4 1.4" stroke="#6c98b3" stroke-width=".8" stroke-linecap="round"/>
      <path d="M16 7.85v8.4h7.25" stroke="#285e8d" stroke-width="2.15" stroke-linecap="round"/>
      <circle cx="16" cy="16.25" r="1.15" fill="#306a97"/>
    `, { rim: silver, face: ['#f4f7fe', '#d5e3f1', '#9db3ce'], sector: ['#ffe4a6', '#efb45e', '#bb8344'] }),

    cmd: colorIcons.cmd,

    charmap: appArt(`
      <path d="m2.35 12.05 9.1-3.9 1.2 15.8-9.75 1.3-1.7-2.8Z" fill="#d3e3ee" stroke="#73899d" stroke-width=".8"/>
      <path d="m20.35 9.1 9.1 2.3 1.05 10.05-2.85 2.65-7.3-1.05Z" fill="#99bacd" stroke="#5a7189" stroke-width=".8"/>
      <path d="m10.6 6.65 11.55 1.1.35 15.6-11.75.55-1.65-2.9Z" fill="url(#face)" stroke="#91a4b6" stroke-width=".85"/>
      <path d="M9.7 22.3h12.1l-1.2 2.35-10.15.1Z" fill="#879baa"/>
      <path d="m4.25 19.5 1.85-5.6 2.1 4.6m-3.25-.55 2.15-.55" stroke="#436793" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M13.65 11.25h2.85a1.8 1.8 0 0 1 0 3.6h-2.85Zm0 3.6h2.85a1.95 1.95 0 0 1 0 3.9h-2.85Z" stroke="#9d4c55" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M27.6 14.1c-3.2-1.3-4.25 4.05-.7 4.9" stroke="#3e6882" stroke-width="1.25" stroke-linecap="round"/>
    `, { face: winterBlue }),

    captions: appArt(`
      <rect x="1.1" y="4.55" width="29.8" height="22.9" rx="1.3" fill="url(#face)" stroke="#2581aa" stroke-width=".75"/>
      <path d="M2.35 6.1h27.3" stroke="#dcfaff" stroke-width=".8" opacity=".72"/>
      <path d="M4.7 17.95h13.6m2.8 0h6.35M4.7 22.05h5.55m2.8 0H24.1" stroke="#f2fdff" stroke-width="1.95" stroke-linecap="square"/>
    `, { face: ['#89effa', '#26b7da', '#0975bf'] }),

    osk: appArt(`
      <rect x="4.4" y="8.55" width="26.45" height="20.1" rx=".85" fill="url(#case)" stroke="#485767" stroke-width=".78"/>
      <path d="M5.55 26.3H29.7v1.45H5.55Z" fill="#a4adb2" opacity=".62"/>
      <rect x="1.35" y="3.4" width="19.75" height="14.55" rx="1" fill="url(#face)" stroke="#367e96" stroke-width=".65"/>
      <path d="M4.35 7.05h1.1m2.35 0h1.1m2.35 0h1.1m2.35 0h1.1m2.35 0h.35M5.7 10.3h1m2.35 0h1m2.35 0h1m2.35 0h1m-11.4 3.6h11.6" stroke="#f4faff" stroke-width="1.58" stroke-linecap="round"/>
    `, { case: graphite, face: ['#71e9f8', '#1fafd2', '#157db3'] }),

    perfmon: gaugeApp(false),
    snip: colorIcons.snip,

    printmgmt: appArt(`
      <path d="m12.85 16.8 9.8-5.3 7.65 3.35v10.2l-8.6 3.55-11.55-4.35v-5.7Z" fill="url(#case)" stroke="#5c6f7d" stroke-width=".75"/>
      <path d="m11.05 18.45 10.85 3.25 8.1-6.5m-8.1 6.5v6.05" stroke="#748a97" stroke-width=".68"/>
      <path d="m18.8 5.8 10.4 2.75-3.05 9.85-10.45-2.7Z" fill="url(#paper)" stroke="#8b9ca7" stroke-width=".62"/>
      <path d="m19.35 9 7.4 1.95m-8.2.66 6.7 1.76m-7.35.75 6.85 1.75" stroke="#8097aa" stroke-width=".62"/>
      <path d="m13.1 21.9 7.65 2.2v1.7l-7.65-2.15Z" fill="#354d5e"/>
      <path d="M6.43 11.65C2.8 10.85 1.6 7.85 2.65 4.7l2.4 3 2.35-.4.58-2.15-2.4-2.75c3.7-.65 6.15 2.1 5.9 5.15-.1 1.7-1.25 3.05-2.75 3.7v16h-3.2V12.2Z" fill="url(#steel)" stroke="#62717b" stroke-width=".65" stroke-linejoin="round"/>
      <path d="M5.35 14.4h3.57v14.2c0 .8-.66 1.45-1.45 1.45h-.67c-.8 0-1.45-.65-1.45-1.45Z" fill="url(#gold)" stroke="#85581d" stroke-width=".55"/>
      <path d="M6.18 15.5v11.9" stroke="#fff1ba" stroke-width=".65"/>
    `, { case: silver, steel: silver, paper: winterBlue, gold: ['#fff39f', '#e9b638', '#a56b20'] }),

    control: colorIcons.panel,

    magnifier: appArt(`
      <rect x="5" y="2.7" width="25.65" height="21.45" rx="1.08" fill="url(#frame)" stroke="#687681" stroke-width=".75"/>
      <path d="M6.4 4.1h22.85v17H6.4Z" fill="#424d59"/><path d="M6.8 4.55h21.9" stroke="#b1c2cc" stroke-width=".8" opacity=".45"/>
      <path d="m14.15 21.7 8.4 7.4" stroke="#06477e" stroke-width="4" stroke-linecap="round"/>
      <path d="m14.15 21.7 8.4 7.4" stroke="#329acb" stroke-width="2.18" stroke-linecap="round"/>
      <circle cx="10.55" cy="17.75" r="7.65" fill="url(#glass)" stroke="#1180a9" stroke-width=".8"/>
      <path d="M4.25 17.65a6.3 6.3 0 0 1 6.35-6.3" stroke="#e0f9ff" stroke-width=".84" opacity=".8"/>
      <path d="M10.55 14.3v6.9m-3.45-3.45H14" stroke="#e7faff" stroke-width="1.9" stroke-linecap="round"/>
    `, { frame: graphite, glass: skyBlue }),

    services: appArt(`
      <path d="${gear}" transform="translate(-.35 .2) scale(.78)" fill="url(#large)" stroke="#536f83" stroke-width=".82" stroke-linejoin="round"/>
      <circle cx="12.13" cy="12.7" r="4.65" fill="#253440" stroke="#e6f8ff" stroke-width="1.25"/>
      <path d="${gear}" transform="translate(15.15 15.05) scale(.52)" fill="url(#small)" stroke="#526c81" stroke-width="1.28" stroke-linejoin="round"/>
      <circle cx="23.5" cy="23.24" r="2.35" fill="#334857" stroke="#e6f5ff" stroke-width="1.05"/>
    `, { large: ['#fcffff', '#b6d0e1', '#678ea9'], small: silver }),

    secpol: appArt(`
      <path d="M4.1 2.55h17.95v26.3H4.1Z" fill="url(#case)" stroke="#647781" stroke-width=".72"/>
      <path d="M4.8 3.2h7.05v24.9H4.8Z" fill="#8595a2"/><path d="M12.25 3.5v24.3M6 5.55h4.6M6 9.2h4.6M6 12.95h4.6M6 16.5h4.6M6 20.2h4.6M6 24h4.6" stroke="#cbe1eb" stroke-width=".95"/>
      <circle cx="9.1" cy="26.45" r=".85" fill="#36b0f0"/>
      <path d="M18 19.8V16a3.85 3.85 0 1 1 7.7 0v3.8" stroke="#94641b" stroke-width="3.25"/>
      <path d="M18.4 19.8v-3.7a3.45 3.45 0 0 1 6.9 0v3.7" stroke="#ffe39b" stroke-width="1.15"/>
      <rect x="15.25" y="19.2" width="13.3" height="10.55" rx="1.2" fill="url(#gold)" stroke="#93651c" stroke-width=".68"/>
      <path d="M16.2 20.45h11.2m-5.75 2.75v3.3" stroke="#fff1c1" stroke-width=".73" stroke-linecap="round"/>
      <path d="M20.8 24.2a1.1 1.1 0 1 1 2.2 0c0 .47-.3.84-.65 1v1.6h-.9v-1.6c-.35-.16-.65-.53-.65-1Z" fill="#956018"/>
    `, { case: silver, gold: ['#fff2a8', '#edbe45', '#ad721a'] }),

    registry: appArt(`
      ${registryCube(10.5, 15.05, 14.5)}
      ${registryCube(3.1, 11, 13.3)}
      ${registryCube(13.3, 8.6, 10.6)}
      ${registryCube(22.1, 11.8, 8.2)}
      ${registryCube(20.4, 2.45, 6.8)}
    `, { front: ['#38c7f8', '#0e9ad2', '#076391'], side: ['#1f94c5', '#155e8d', '#0a3e66'] }),

    paint: colorIcons.paint,

    defrag: appArt(`
      <path d="M2 7.35 16.6 5.3l5.7 8.7 2.7 10.35-4.65 5L3.05 27Z" fill="url(#red)" stroke="#983239" stroke-width=".65"/>
      <path d="m3.6 8.65 1.05 16.9 14.3 2.1M4.65 12l7-.75 7.1 3.65" stroke="#ffaaa4" stroke-width=".72"/>
      <path d="m8.45 12.15 7.65-.7 11.65 4.35-.45 10.4-8.85 2.3-10.55-5.4Z" fill="url(#blue)" stroke="#254c99" stroke-width=".65"/>
      <path d="m8.45 12.15 10.05 4.9 9.25-1.25m-9.25 1.25-.05 11.45" stroke="#c1defb" stroke-width=".7"/>
      <path d="m8.65 6.6 8.2-1 4.3 2.35-.5 5.65-7.95 1.2-4.25-2.35Z" fill="url(#gold)" stroke="#a77529" stroke-width=".6"/>
      <path d="m8.65 6.6 4.15 2.1 8.35-.75m-8.35.75-.1 6.1m2 4 1.8.85m-4.55-2.05 1.1.5m9.1 2.1 3.8-.75" stroke="#f3f2fb" stroke-width=".7"/>
      <path d="m22.15 3.5 3.65-1.4L29 4.25v4.45l-3.35 1.3-3.75-2.2Z" fill="url(#purple)" stroke="#71468c" stroke-width=".6"/>
      <path d="m22.15 3.5 3.55 2.2 3.3-1.45m-3.3 1.45-.05 4.3" stroke="#f0d3ff" stroke-width=".6"/>
      <path d="m21.7 13.8 4.15-1.05 3.2 1.57-.25 4.2-4.25 1-2.85-1.5Z" fill="url(#purple)" stroke="#64408b" stroke-width=".55"/>
    `, { red: ['#ff9a88', '#e54854', '#9b2734'], blue: skyBlue, gold: ['#fff0a3', '#f6c555', '#ad741e'], purple: ['#edd0ff', '#bb68db', '#684594'] }),


    cleanmgr: appArt(`
      ${hardDisk}
      <path d="m3.25 7.25.8-2.05 2.3.1L21 12.75l-1.75 3.5L4.1 8.85Z" fill="url(#handle)" stroke="#8b6c40" stroke-width=".62"/>
      <path d="m17.25 13.25 5.35-1.3 5.95 3.3-1.95 5.7-11.15-5.55Z" fill="url(#brush)" stroke="#9c7a44" stroke-width=".65" stroke-linejoin="round"/>
      <path d="m17.85 15.3 2.45-2.45m-.5 3.45 2.8-3.15m-.45 4.25 3.37-3.25m-.88 4.45 2.83-3.75" stroke="#fcdf9a" stroke-width=".62"/>
    `, { metal: silver, handle: ['#ffecba', '#d5a869', '#958154'], brush: ['#fff3b3', '#d9b674', '#a68147'] }),

    admin: appArt(`
      <path d="${gear}" transform="translate(-.65 -.55) scale(.93)" fill="url(#steel)" stroke="#677b8b" stroke-width=".75" stroke-linejoin="round"/>
      <circle cx="14.22" cy="14.35" r="4.65" fill="#242d38" stroke="#cfe8fa" stroke-width=".78"/>
      <path d="M16.6 17.6h13.7v11.65H16.6Z" fill="url(#badge)" stroke="#62788c" stroke-width=".78"/>
      <path d="m19.4 23.05 2.45 2.25 5.4-4.7" stroke="#207ebd" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/>
    `, { steel: silver, badge: winterBlue }),

    systeminfo: monitorApp(`
      <path d="M10.3 8.7h9.9v10.2h-9.9Z" fill="#17348f" stroke="#bddaff" stroke-width=".65" opacity=".65"/>
      <circle cx="15.25" cy="11.1" r="1.15" fill="#e0edff"/>
      <path d="M14.05 13.8h1.25v3.15h1.25m-2.4 0h1.15" stroke="#f0fbff" stroke-width="1.55" stroke-linecap="round"/>
    `),

    msconfig: monitorApp(`
      <path d="M8.05 8.15h15.2v11.3H8.05Z" fill="#f4fbff" stroke="#7b9bad" stroke-width=".65"/>
      <path d="M8.05 8.15h15.2v2.15H8.05Z" fill="#73a5d7"/>
      <path d="m11.3 14.35 2.32 2.4 5.15-4.65" stroke="#2e82b5" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
    `),

    com: appArt(`
      <circle cx="15.9" cy="16.1" r="14" fill="url(#rim)" stroke="#526072" stroke-width=".66"/>
      <circle cx="15.9" cy="16.1" r="11.75" fill="url(#face)" stroke="#87a2b0" stroke-width=".7"/>
      <path d="M5.5 10.4A11.8 11.8 0 0 1 15.7 4.35" stroke="#e9f8ff" stroke-width=".7" opacity=".6"/>
      <path d="m13 15.5 8.8 6.4m-8.8-6.4-5.5 7.65m5.5-7.65-1-8.65" stroke="#9fa1aa" stroke-width="1.15"/>
      <circle cx="13.8" cy="15.5" r="5.55" fill="url(#gold)" stroke="#957d32" stroke-width=".65"/>
      <path d="M10.5 15.5h6.6m-3.3-3.3v6.6" stroke="#fff2a9" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="11.95" cy="7.6" r="2.85" fill="#7276cc"/><circle cx="7.65" cy="23.25" r="2.6" fill="#d67f89"/><circle cx="22.1" cy="21.9" r="3.25" fill="#74bedc"/>
      <path d="m10.6 6.15 1.2-.55m8.6 15.3 1.2-.65m-15.3 1.8 1-.55" stroke="#f8fcff" stroke-width=".67" opacity=".75"/>
    `, { rim: silver, face: graphite, gold: ['#fff5a1', '#e6bc3f', '#936b23'] }),

    wt32: windowsTerminalApp('#808288'),
    wtappx: windowsTerminalApp('#8b8b91'),

    calculator: appArt(`
      <rect x="5" y="1.5" width="22" height="29" rx=".75" fill="url(#outer)" stroke="#5083a7" stroke-width=".8"/>
      <path d="M6.2 2.75h19.6v26.5H6.2Z" fill="url(#face)" stroke="#edfaff" stroke-width=".45"/>
      <path d="M7.4 3.9h17.2v3H7.4Z" fill="#f79442"/>
      <path d="M8.1 8.2h15.8v7.1H8.1Z" fill="#cae5f6" stroke="#6e95b0" stroke-width=".65"/>
      <path d="M19.25 9.85h2.25v3.75h-2.25Zm-12 7h3.1v2.55H8.3Zm4.15 0h3.1v2.55h-3.1Zm4.15 0h3.1v2.55h-3.1Zm4.15 0h3.1v2.55h-3.1ZM8.3 20.8h3.1v2.55H8.3Zm4.15 0h3.1v2.55h-3.1Zm4.15 0h3.1v2.55h-3.1ZM8.3 24.5h3.1v2.55H8.3Zm4.15 0h3.1v2.55h-3.1Zm4.15 0h3.1v2.55h-3.1Z" fill="#3b8db9"/>
      <path d="M20.75 20.8h3.1v6.25h-3.1Z" fill="#ee8842"/>
      <path d="M7.45 4.35h17.1" stroke="#fff0db" stroke-width=".47"/>
    `, { outer: skyBlue, face: winterBlue }),

    compmgmt: monitorApp('', `
      <path d="m2.4 18.8 5.3-2.55 9 2.35 1.5 5.65-5.1 5.65-11-2.25-1.05-4.1Z" fill="url(#metal)" stroke="#637584" stroke-width=".7"/>
      <path d="m2.4 18.8 10.6 2.5 3.7-2.7M13 21.3l.1 8.6" stroke="#667f90" stroke-width=".75"/>
      <path d="m3.75 22.6 6.85 1.55m-6.65.65 4.85 1.15" stroke="#425d70" stroke-width=".85"/>
      <circle cx="10" cy="26.65" r=".58" fill="#59d0fc"/>
    `),

    narrator: appArt(`
      <path d="M11.25 23.4h4.6v4.6h4.1v1.35H7.2V28h4.05Z" fill="url(#metal)" stroke="#5d6c77" stroke-width=".55"/>
      <rect x="1.45" y="8.85" width="24.65" height="15" rx=".7" fill="url(#case)" stroke="#536779" stroke-width=".75"/>
      <path d="M2.65 10.05h20.9" stroke="#b3c1cc" stroke-width=".78" opacity=".67"/>
      <path d="M10.85 9.1c0-4.15 4.55-7.4 10.15-7.4 5.8 0 10.1 3.2 10.1 7.4 0 4-4.1 7.3-9.75 7.4l-4.5 3.45.5-3.95c-3.9-1.05-6.5-3.55-6.5-6.9Z" fill="url(#voice)" stroke="#157ca8" stroke-width=".65"/>
      <path d="M17.35 7.6h2.3l2.6-2.25V12.8l-2.6-2.25h-2.3Z" fill="#f5fdff"/>
      <path d="M24 7.2c1 1 1 2.74 0 3.75m1.5-5.15c1.77 1.8 1.77 4.77 0 6.55" stroke="#f5fdff" stroke-width="1.18" stroke-linecap="round"/>
    `, { metal: silver, case: graphite, voice: ['#91f6fa', '#35badb', '#147eac'] }),

    settings: appArt(`
      <path d="${gear}" transform="translate(-.56 -.56) scale(1.035)" fill="url(#steel)" stroke="#596d7a" stroke-width=".75" stroke-linejoin="round"/>
      <path d="m13.5 3.95-.75 2.9-3.1 1.7-2.9-.8L4.37 12.2" stroke="#e4f3fb" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round" opacity=".83"/>
      <circle cx="16" cy="16" r="7.45" fill="url(#core)" stroke="#edf7fb" stroke-width="1.5"/>
      <path d="M11 15.7a5 5 0 0 1 4.9-4.9" stroke="#6ccbf5" stroke-width=".7" stroke-linecap="round" opacity=".9"/>
    `, { steel: ['#d6e4ec', '#9eafbf', '#536573'], core: ['#1d91c7', '#085992', '#093454'] }),

    voiceaccess: appArt(`
      <circle cx="12.1" cy="10.2" r="6.5" fill="url(#voice)" stroke="#1a8ca9" stroke-width=".63"/>
      <path d="M1.8 24.3c0-4.3 4.45-7 10.3-7 5.7 0 10.3 2.7 10.3 7 0 4.05-4.65 6.1-10.3 6.1-5.85 0-10.3-2.05-10.3-6.1Z" fill="url(#voice)" stroke="#147ca8" stroke-width=".63"/>
      <path d="M6.6 9.5a5.6 5.6 0 0 1 5.25-4.85" stroke="#d9fcff" stroke-width=".72" stroke-linecap="round" opacity=".75"/>
      <path d="M22.4 6.8v7.2m3.5-10v12.8m3.5-10.7v8.65" stroke="#48c5eb" stroke-width="1.75" stroke-linecap="round"/>
    `, { voice: ['#7aebf8', '#29b6d9', '#0b76b3'] }),

    resmon: gaugeApp(true),

    run: appArt(`
      <path d="M5.8 7.35h24.85l-4.45 17.3H1.45Z" fill="url(#case)" stroke="#0f699b" stroke-width=".78" stroke-linejoin="round"/>
      <path d="M6.8 8.15h22.5l-3.95 15.75H2.8Z" fill="#c6ecfb" stroke="#8be5fd" stroke-width=".78"/>
      <path d="M8.1 10.75h19.45l-2.7 10.15H5.65Z" fill="#449ac8" opacity=".68"/>
      <path d="M10.9 12h13.35l-1.95 6.6H8.95Z" fill="#f6fcff" stroke="#b8e6f9" stroke-width=".76"/>
      <path d="M3.9 23.65h20.75" stroke="#3e9ace" stroke-width=".7"/>
    `, { case: skyBlue }),

    remote: monitorApp('', `
      <g transform="translate(0 -1.35)">
        <circle cx="23.2" cy="24.35" r="7.8" fill="url(#metal)" stroke="#647b8a" stroke-width=".66"/>
        <path d="M22.1 21.3h-3.25v5.35m0 0-1.6-1.65m1.6 1.65 1.7-1.65m3.9 2.6h3.2v-5.35m0 0-1.6 1.65m1.6-1.65 1.65 1.65" stroke="#227baa" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),

    firewall: appArt(`
      <circle cx="21.2" cy="10.85" r="9.65" fill="url(#water)" stroke="#576f9d" stroke-width=".72"/>
      <path d="m14.35 5.2 2.5-2 2.6.15.65 2.1-1.45 1.45-1.5-.3-1.85 2.9-2.9-.2Zm9.65-3.55 2.7 1.4.5 2.4 2.35 1.4.45 4.1-2.5.8-1.5-2.05-2.05.5-1.3-2.3.6-2.15-1.25-1.5Z" fill="#83ddf3"/>
      <path d="M13.45 7.05a9 9 0 0 1 7.6-5.1" stroke="#e3fcff" stroke-width=".72" opacity=".76"/>
      <path d="m2.05 13.15 18.6-2.65 5.1 2.4v16.45L7 31l-4.95-2.95Z" fill="url(#wall)" stroke="#74382d" stroke-width=".68" stroke-linejoin="round"/>
      <path d="m2.05 13.15 5 2.15 18.7-2.4M7.05 15.3 7 31m.05-11.65 18.7-2.45M7.05 23.3l18.7-2.3M7.05 27.15l18.7-2.1m-12.85-10.5v4.1m7-5v4.1m-8.95 1.15v3.8m8-4.8v4.1m-5.1.6v3.75m7-4.7v3.9m-9.7 1.15v3.6m7.7-4.6v3.45" stroke="#d6a597" stroke-width=".8" opacity=".78"/>
      <path d="m2.6 13.3 3.65 2.35v14.05l-3.65-2.2Z" fill="#853f31" opacity=".54"/>
    `, { water: trueBlue, wall: ['#d49380', '#99544a', '#603236'] })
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

  window.SV09Icon = (id, scope) => {
    // Branded apps share an asset. Shell places and tray controls keep their own glyphs.
    const app = Object.hasOwn(appIcons, id) ? appIcons[id] : null;
    let artwork;
    if (Object.hasOwn(assetIcons, id)) {
      artwork = `<img src="${assetIcons[id]}" alt="" draggable="false" width="32" height="32">`;
    } else if (scope === 'apps' && app) {
      artwork = colorMarkup(app);
    } else if (Object.hasOwn(lineIcons, id)) {
      artwork = lineMarkup(lineIcons[id]);
    } else if (Object.hasOwn(colorIcons, id)) {
      artwork = colorMarkup(colorIcons[id]);
    } else if (app) {
      artwork = colorMarkup(app);
    } else {
      return '';
    }
    return `<span class="sv09-icon" aria-hidden="true">${artwork}</span>`;
  };
})();
