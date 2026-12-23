// SPDX-License-Identifier: GPL-3.0-only
// Electrotechnique web flasher (flash.html, flash-app.js): the Teensy 4 bootloader (HalfKay) protocol, for Momentum
// (Teensy MicroMod) and TSynth (Teensy 4.1). From Momentum-Felucca's docs/flasher.js.
// It follows PJRC's teensy_loader_cli. Each 1 KiB block of the image goes as one 1088-byte HID output report: the
// block's offset in the flash (3 bytes, little-endian), 61 zero bytes, then the 1024 data bytes. The first block
// always goes, because it starts the erase. After it, only the blocks that hold data. A report addressed 0xFFFFFF
// then starts the new program. No browser API is used here: app.js supplies the WebHID send function, and the
// same code can be tested elsewhere.

export const TEENSY_VID = 0x16c0;
export const HALFKAY_PID = 0x0478;
export const MICROMOD = Object.freeze({ name: 'Teensy MicroMod', codeSize: 16515072, blockSize: 1024, flashBytes: 0x1000000 });
export const TEENSY41 = Object.freeze({ name: 'Teensy 4.1', codeSize: 8126464, blockSize: 1024, flashBytes: 0x800000 });
export const BOARDS = Object.freeze({ micromod: MICROMOD, teensy41: TEENSY41 });
export const FLASH_BASE = 0x60000000;

const BOARD_BY_FLASH = { 0x200000: 'Teensy 4.0', 0x800000: 'Teensy 4.1', 0x1000000: 'Teensy MicroMod' };

// Intel HEX -> the image: a Map of block index -> Uint8Array(blockSize), unwritten bytes 0xFF.
export function parseHex(text, board = MICROMOD) {
    const bs = board.blockSize;
    const blocks = new Map();
    let upper = 0, ended = false, bytes = 0, top = 0, lineNo = 0;
    for (const raw of text.split(/\r?\n/)) {
        lineNo++;
        const line = raw.trim();
        if (!line)
            continue;
        if (ended)
            throw new Error(`Line ${lineNo}: data after the end of the file.`);
        if (line[0] !== ':' || line.length < 11 || (line.length - 1) % 2)
            throw new Error(`Line ${lineNo}: this isn't an Intel HEX file.`);
        const rec = new Uint8Array((line.length - 1) / 2);
        for (let i = 0; i < rec.length; i++) {
            const v = parseInt(line.substr(1 + 2 * i, 2), 16);
            if (Number.isNaN(v))
                throw new Error(`Line ${lineNo}: this isn't an Intel HEX file.`);
            rec[i] = v;
        }
        const n = rec[0];
        if (rec.length !== n + 5)
            throw new Error(`Line ${lineNo}: the record length is wrong.`);
        let sum = 0;
        for (const v of rec)
            sum = (sum + v) & 0xff;
        if (sum !== 0)
            throw new Error(`Line ${lineNo}: checksum error. The file may be damaged.`);
        const type = rec[3], data = rec.subarray(4, 4 + n);
        if (type === 0x00) {
            const start = (upper + (rec[1] << 8 | rec[2])) >>> 0;
            for (let i = 0; i < n; i++) {
                const abs = (start + i) >>> 0;
                if (abs < FLASH_BASE || abs >= FLASH_BASE + board.codeSize)
                    throw new Error(`Line ${lineNo}: data at 0x${abs.toString(16)} is outside the ${board.name}'s flash.`);
                const off = abs - FLASH_BASE, k = Math.floor(off / bs);
                let b = blocks.get(k);
                if (!b) {
                    b = new Uint8Array(bs).fill(0xff);
                    blocks.set(k, b);
                }
                b[off % bs] = data[i];
                bytes++;
                top = Math.max(top, off + 1);
            }
        } else if (type === 0x01) {
            ended = true;
        } else if (type === 0x02) {
            upper = (data[0] << 8 | data[1]) * 16;
        } else if (type === 0x04) {
            upper = ((data[0] << 8 | data[1]) << 16) >>> 0;
        } else if (type !== 0x03 && type !== 0x05) {
            throw new Error(`Line ${lineNo}: unknown record type ${type}.`);
        }
    }
    if (!ended)
        throw new Error('The file ends early: it has no end record. It may not have downloaded completely.');
    return { blocks, bytes, top, board };
}

// Is it a Teensy 4 image for this board? Its first block is the FlexSPI configuration: "FCFB" at 0, the flash size at 0x50.
export function checkImage(img) {
    const b0 = img.blocks.get(0);
    if (!b0)
        return { ok: false, message: "This hex has nothing at the start of the flash, so it isn't a Teensy 4 program." };
    const u32 = (o) => (b0[o] | b0[o + 1] << 8 | b0[o + 2] << 16 | b0[o + 3] << 24) >>> 0;
    if (u32(0) !== 0x42464346)
        return { ok: false, message: "This hex doesn't start with a Teensy 4 boot header, so it isn't a Teensy 4 program." };
    const size = u32(0x50);
    if (size !== img.board.flashBytes) {
        const other = BOARD_BY_FLASH[size] || `a board with ${size} bytes of flash`;
        return { ok: false, message: `This hex is built for ${other}, not the ${img.board.name}.` };
    }
    return { ok: true, message: '' };
}

// The reports to send, in order (teensy_loader_cli: the first block always, then every block that isn't blank).
export function planReports(img) {
    const bs = img.board.blockSize;
    const keys = [...img.blocks.keys()].sort((a, b) => a - b);
    const out = [];
    for (const k of keys) {
        const data = img.blocks.get(k);
        if (k !== 0 && data.every((v) => v === 0xff))
            continue;
        const addr = k * bs, r = new Uint8Array(bs + 64);
        r[0] = addr & 0xff;
        r[1] = (addr >> 8) & 0xff;
        r[2] = (addr >> 16) & 0xff;
        r.set(data, 64);
        out.push(r);
    }
    if (!keys.length || keys[0] !== 0)
        throw new Error('The image has no first block.');
    return out;
}

export function bootReport(board = MICROMOD) {
    const r = new Uint8Array(board.blockSize + 64);
    r[0] = r[1] = r[2] = 0xff;
    return r;
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// send(report) -> Promise. While the bootloader is erasing it refuses writes, so retry until the time is up.
export async function sendWithRetry(send, report, timeoutMs) {
    const t0 = Date.now();
    let last;
    for (;;) {
        try {
            await send(report);
            return;
        } catch (e) {
            last = e;
        }
        if (Date.now() - t0 >= timeoutMs)
            throw new Error(`The board stopped answering (${last && last.message ? last.message : last}).`);
        await sleep(10);
    }
}

// The whole upload, then the restart. onProgress(done, total).
export async function flashReports(send, reports, onProgress = () => {}, board = MICROMOD) {
    for (let i = 0; i < reports.length; i++) {
        await sendWithRetry(send, reports[i], i < 5 ? 45000 : 5000);   // (the first ones wait for the erase)
        onProgress(i + 1, reports.length);
    }
    try {
        await sendWithRetry(send, bootReport(board), 500);
    } catch (e) {
        // The board may restart and disconnect before it acknowledges: not an error.
    }
}
