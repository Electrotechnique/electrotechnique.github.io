// Electrotechnique web flasher: the page (flash.html) around flasher.js. From Momentum-Felucca's docs/app.js.
//   1. Web Serial: open the synth's USB serial port at 134 baud, which restarts a Teensy into its bootloader
//      (the "soft reboot" PJRC's tools use).
//   2. WebHID: the bootloader (HalfKay, 16C0:0478) takes the image. flasher.js plans and sends the reports.
// The synth and firmware are picked on the page, or by the link: /flash/?synth=momentum, ?synth=momentum&fw=pd,
// ?synth=tsynth. firmware.json lists each synth's firmwares.
import { TEENSY_VID, HALFKAY_PID, BOARDS, parseHex, checkImage, planReports, flashReports } from './flasher.js';

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const supported = 'serial' in navigator && 'hid' in navigator;
const base = new URL('../../', import.meta.url);   // the site root (assets/flasher/ -> /)

let products = null;        // firmware.json
let image = null;           // { name, reports }
let busy = false;
let loadSeq = 0;            // (a newer choice outdates a download in flight)

const synth = () => document.querySelector('input[name=synth]:checked').value;
const product = () => (products ? products[synth()] : null);

function log(s) {
    $('fl-log').textContent += `[${new Date().toLocaleTimeString()}] ${s}\n`;
    $('fl-log').scrollTop = $('fl-log').scrollHeight;
}
function status(s, kind = '') {
    $('fl-status').textContent = s;
    $('fl-status').className = kind;
    if (s)
        log(s);
}
function setCheck(s, ok) {
    $('fl-check').textContent = s;
    $('fl-check').className = 'check ' + (ok === undefined ? '' : ok ? 'ok' : 'bad');
}
function refresh() {
    $('fl-go').disabled = !supported || busy || !image;
    $('fl-connect').disabled = !supported || busy || !image;
}

// ---- the firmware
function useText(name, text, seq) {
    if (seq !== loadSeq)
        return;
    image = null;
    const p = product();
    try {
        const img = parseHex(text, BOARDS[p.board]);
        const chk = checkImage(img);
        if (!chk.ok) {
            setCheck(`${chk.message} Choose the ${p.name} firmware.`, false);
        } else {
            const reports = planReports(img);
            image = { name, reports };
            setCheck(`${name}: ${(img.top / 1024).toFixed(0)} KB, ready for ${p.name}.`, true);
            log(`${name}: ${img.bytes} bytes, ${reports.length} blocks, ${img.board.name}`);
        }
    } catch (e) {
        setCheck(`${name}: ${e.message}`, false);
    }
    refresh();
}

let wantedFw = new URLSearchParams(location.search).get('fw');

// The chosen synth's firmwares as radios, before the "file from this computer" choice.
function showFirmwares() {
    const p = product();
    for (const el of document.querySelectorAll('[data-synth]'))
        el.hidden = el.dataset.synth !== synth();
    const box = $('fl-fws');
    box.innerHTML = '';
    if (!p) {
        box.innerHTML = '<p class="sub">Couldn\'t load the firmware list. Choose a file from this computer instead.</p>';
        document.querySelector('input[name=src][value=file]').checked = true;
        return;
    }
    const pick = p.firmware.find((f) => f.id === wantedFw) || p.firmware[0];
    wantedFw = null;
    for (const f of p.firmware) {
        const label = document.createElement('label');
        label.className = 'choice';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'src';
        input.value = f.id;
        input.checked = f === pick;
        input.addEventListener('change', chooseSource);
        const span = document.createElement('span');
        const b = document.createElement('b');
        b.textContent = `${f.name} ${f.version}`;
        const sub = document.createElement('span');
        sub.className = 'sub';
        const a = document.createElement('a');
        a.href = f.notes;
        a.textContent = "What's in this release";
        sub.append(`${f.about} · ${f.file.split('/').pop()} · `, a);
        span.append(b, document.createElement('br'), sub);
        label.append(input, span);
        box.append(label);
    }
}

async function chooseSource(e) {
    const seq = ++loadSeq;
    image = null;
    setCheck('');
    refresh();
    if (!e || e.target.name === 'synth')
        showFirmwares();
    const p = product();
    const src = document.querySelector('input[name=src]:checked').value;
    if (src === 'file') {
        const f = $('fl-file').files[0];
        if (f)
            useText(f.name, await f.text(), seq);
        else
            setCheck('Choose a .hex file.');
        return;
    }
    const fw = p && p.firmware.find((f) => f.id === src);
    if (!fw)
        return;
    setCheck('Downloading…');
    try {
        const r = await fetch(new URL(fw.file, base), { cache: 'no-cache' });
        if (!r.ok)
            throw new Error(`the download failed (${r.status})`);
        useText(fw.file.split('/').pop(), await r.text(), seq);
    } catch (err) {
        if (seq === loadSeq)
            setCheck(`Couldn't download the firmware: ${err.message}.`, false);
    }
}

// ---- the board
async function permittedBootloader() {
    const ds = await navigator.hid.getDevices();
    return ds.find((d) => d.vendorId === TEENSY_VID && d.productId === HALFKAY_PID) || null;
}

async function waitForBootloader(ms) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
        const d = await permittedBootloader();
        if (d)
            return d;
        await sleep(200);
    }
    return null;
}

async function restartIntoBootloader() {
    const name = product().name;
    let port;
    status(`Pick ${name} in the list.`);
    try {
        port = await navigator.serial.requestPort({ filters: [{ usbVendorId: TEENSY_VID }] });
    } catch (e) {
        if (e.name === 'NotFoundError') {
            status(`Nothing was picked. If ${name} wasn't in the list, check the cable. If it's already in bootloader mode, click Connect to the bootloader.`);
            return false;
        }
        throw e;
    }
    try {
        await port.open({ baudRate: 134 });   // the restart request
    } catch (e) {
        status(`Couldn't open ${name}'s serial port. Close any program using it (a serial monitor, TyCommander) and try again. (${e.message})`, 'bad');
        return false;
    }
    await sleep(300);
    try { await port.close(); } catch (e) { /* it may already have gone */ }
    return true;
}

async function program(dev) {
    const { reports, name } = image;
    const board = BOARDS[product().board];
    if (!dev.opened)
        await dev.open();
    status(`Updating with ${name}…`);
    $('fl-bar').hidden = false;
    $('fl-bar').value = 0;
    const t0 = Date.now();
    await flashReports((r) => dev.sendReport(0, r), reports, (done, total) => {
        $('fl-bar').value = done / total;
    }, board);
    log(`${reports.length} blocks in ${((Date.now() - t0) / 1000).toFixed(1)} s, restart sent`);
    try { await dev.close(); } catch (e) { /* the board has restarted */ }
    status(`Done. ${product().name} is restarting with ${name}.`, 'ok');
}

async function run(fn) {
    if (busy || !image)
        return;
    busy = true;
    refresh();
    for (const r of document.querySelectorAll('input'))
        r.disabled = true;
    window.onbeforeunload = () => 'An update is in progress.';
    try {
        await fn();
    } catch (e) {
        log(`error: ${e.stack || e}`);
        status(`The update failed: ${e.message} Press the synth's bootloader button (see below), then click Connect to the bootloader to try again.`, 'bad');
    } finally {
        window.onbeforeunload = null;
        for (const r of document.querySelectorAll('input'))
            r.disabled = false;
        busy = false;
        refresh();
    }
}

$('fl-go').addEventListener('click', () => run(async () => {
    let dev = await permittedBootloader();
    if (!dev) {
        if (!(await restartIntoBootloader()))
            return;
        status(`Restarting ${product().name} into its bootloader…`);
        dev = await waitForBootloader(6000);    // (found at once if this browser was allowed it before)
        if (!dev) {
            status(`${product().name} should now be in its bootloader (its screen stops updating). Click Connect to the bootloader and pick the device in the list.`);
            return;
        }
    }
    await program(dev);
}));

$('fl-connect').addEventListener('click', () => run(async () => {
    const ds = await navigator.hid.requestDevice({ filters: [{ vendorId: TEENSY_VID, productId: HALFKAY_PID }] });
    if (!ds.length) {
        status("Nothing was picked. If the list was empty, press the synth's bootloader button and try again.");
        return;
    }
    await program(ds[0]);
}));

for (const r of document.querySelectorAll('input[name=synth], input[name=src][value=file]'))
    r.addEventListener('change', chooseSource);
$('fl-file').addEventListener('change', () => {
    document.querySelector('input[name=src][value=file]').checked = true;
    chooseSource({ target: $('fl-file') });
});

const wanted = new URLSearchParams(location.search).get('synth');
const pick = wanted && document.querySelector(`input[name=synth][value="${CSS.escape(wanted)}"]`);
if (pick)
    pick.checked = true;
if (!supported)
    $('fl-unsupported').style.display = 'block';
try {
    products = await (await fetch(new URL('assets/flasher/firmware.json', base), { cache: 'no-cache' })).json();
} catch (e) {
    products = null;
}
await chooseSource();
