# HD44LH HTTP control protocol

This describes the commands used by this Companion module. The details were checked against the HD44LH web controller at `10.0.0.57` on 2026-11-27 and the supplied HD44LH manual. That unit reports `MatrixType` as `H1M44SMSAG` and has four inputs and four outputs.

## Transport

- HTTP POST to `/cgi-bin/matrixs.cgi` on the device's fixed port 80.
- HTTP Basic authentication uses the device's fixed `admin` / `admin` credentials.
- Content type: `application/x-www-form-urlencoded`.
- Send a URL-encoded form field named `matrixdata` whose value is a JSON object such as `{"COMMAND":"SW 2 1"}`.
- A successful write returns JSON with `"result":"1"`. A missing or different result is treated as failure.

Example form body before URL encoding:

```text
matrixdata={"COMMAND":"SW 2 1"}
```

The module URL-encodes the JSON value. This preserves spaces, `&`, `+`, and other characters in LCD text. No extra newline or command terminator is sent to this HTTP endpoint.

The manual also describes a separate RS-232 command set whose commands end in a period. Those serial commands are not the HTTP command strings below.

## Read commands and state

| Request                                                  | Response                                               | Meaning                                                                                             |
| -------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `matrixdata={"COMMAND":"GETSWS"}`                        | `{"SWS":"1 1 1 1"}`                                    | One input number per output, in output order. Input and output numbers are 1-based.                 |
| `matrixdata={"COMMAND":"GETNVRAM","FIELD":"MatrixType"}` | `{"MatrixType":"H1M44SMSAG"}`                          | Read one named field.                                                                               |
| `RdMutilNVRAM={"DisplayMode":"","ServiceType":""}`       | `{"DisplayMode":"2","ServiceType":"...","result":"1"}` | Read several named fields in one request. The field name is spelled `RdMutilNVRAM` by the firmware. |

The module polls `GETSWS` and a bulk read every five seconds. Its bulk read includes `MatrixType`, `ServiceType`, `ServiceNum`, `DisplayMode`, `SplitterMode`, `SpliceMode`, `Resolution`, `RXRotate`, `SplitterAudsrc`, and `OutputNEnable`, `OutputNPE`, and `OutputNAudioMode` for outputs 1–4.

Companion status variables translate the firmware codes to the web controller's labels. `GETSWS` values display as `Input N` (or `No input` for zero). `OutputNEnable` displays as `Closed (blanked)` for `0` and `Open` for `1`. Display mode, layouts, resolution, rotation, and audio mode use the mappings in the advance settings table below. `SplitterAudsrc` is zero-based and displays as `Input 1`–`Input 4`. The web controller does not name PE modes beyond their numeric indices; Companion displays `PE mode 0`–`PE mode 7`. Unknown codes display as `Unknown ... (code)`.

The HTTP interface does not expose the currently recalled scene. The module's scene advance action remembers the last scene recalled through that Companion connection. Its first press recalls the configured first scene; subsequent presses advance and wrap within the configured range. A scene loop clears that remembered value.

## Switching commands

| Command string in `COMMAND`       | Meaning                                                          |
| --------------------------------- | ---------------------------------------------------------------- |
| `SW <input> <output> [output...]` | Route input 1–4 to one or more outputs 1–4. Example: `SW 2 1 3`. |
| `SWALL <input>`                   | Route one input to all four outputs.                             |
| `SWOTO`                           | Route input 1 to output 1, input 2 to output 2, and so on.       |
| `SetOutput <output> <state>`      | Enable (`1`) or disable (`0`) an output.                         |

The device accepts a switching command before `GETSWS` reflects the new route. A status read about 750 ms later reflects the change on the tested unit.

Companion offers two views of a single-pair route: **Send input X to output Y** (input selector first) and **Set output X to input Y** (output selector first). Both send `SW <input> <output>`.

The **All Outputs** preset group offers one button per input, each sending `SWALL <input>`. Its feedback is active only when `GETSWS` reports that input on all four outputs.

The **Output Blanking** preset group has Blank and Unblank buttons for outputs 1–4. These send `SetOutput <output> 0` and `SetOutput <output> 1`, the same commands as the web page's Close and Open output controls. Feedback reads `OutputNEnable` and distinguishes enabled and blanked states.

On the tested unit, output 4 reported disabled after `SetOutput 4 0` and enabled again after `SetOutput 4 1`. Its original enabled state was restored.

The **Switch using routing expression** action accepts clauses of the form `<input> > <output>[,<output>...]`, separated by semicolons or line breaks. `->` is accepted in place of `>`. For example, `1>2,3,4; 2>1` is parsed into `SW 1 2 3 4` followed by `SW 2 1`. The complete expression is validated before the first command is sent, and each output may be assigned only once. Unspecified outputs are unchanged.

That example was sent to the tested matrix, which reported routes `2 1 1 1` afterward. The pre-test routes were then restored.

## Scene commands

| Command string in `COMMAND`                                       | Meaning                                                                                                                                                                                         |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SceneCall <scene>`                                               | Recall scene 1–16.                                                                                                                                                                              |
| `SceneSave <scene>`                                               | Save the current matrix state to scene 1–16. This replaces that scene's previous contents.                                                                                                      |
| `SetSenceLoopEN <scene-index> <seconds> [scene-index seconds...]` | Loop through selected scenes. Scene indices are zero-based here; seconds are 1–9999. Example for scenes 1 and 3 at five seconds each: `SetSenceLoopEN 0 5 2 5`. The firmware spells it `Sence`. |
| `SetSenceLoopDis`                                                 | Stop the scene loop.                                                                                                                                                                            |

On the tested unit, `SceneCall 1` changed the routes to `1 2 3 4`. The original routes and all other tracked settings were restored after that check. Scene save and timed looping were not exercised against stored scenes to avoid replacing or cycling through their contents.

## Advance settings commands

These are the controls shown for the tested `H1M44SMSAG` unit in the web controller's Advance page.

| Command string in `COMMAND`            | Values                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| `SetOutPE <output> <mode>`             | Output 1–4; PE mode 0–7. The tested unit reports 5 for output 1.                     |
| `SetAudioHdmiOrAnalog <output> <mode>` | Output 1–4; `0` HDMI, `1` analog.                                                    |
| `SetDisplayMode <mode>`                | `0` splitter, `1` splicer, `2` seamless matrix, `3` bypass matrix.                   |
| `SetSplitterMode <layout>`             | Splitter layout 0–22; mapping below.                                                 |
| `SetSpliceMode <layout>`               | `0` 1×1, `1` 1×2, `2` 2×1, `3` 1×3, `4` 3×1, `5` 2×2, `6` 1×4, `7` 4×1.              |
| `SetResolution <resolution>`           | `0` 720p, `1` 1080p, `2` 4K30.                                                       |
| `RXRotate <rotation>`                  | Splitter rotation: `0` 0°, `1` 90°, `2` 180°, `3` 270°.                              |
| `SetSlipterAudio <input-index>`        | Splitter audio source: zero-based input index 0–3. The firmware spells it `Slipter`. |
| `TXMirror <output> <mirror>`           | Splice output 1–4; `0` none, `1` horizontal, `2` vertical, `3` both.                 |

Splitter layout indices follow the web controller:

| Indices | Layouts                                                    |
| ------- | ---------------------------------------------------------- |
| 0–3     | Single input 1, 2, 3, or 4.                                |
| 4–7     | Dual upper/lower: 1/2, 1/2 at 4:3, 3/4, 3/4 at 4:3.        |
| 8–11    | Dual left/right: 1/2, 1/2 at 4:3, 3/4, 3/4 at 4:3.         |
| 12–15   | Picture in picture: 1/2, 2/1, 3/4, 4/3.                    |
| 16      | Three equal.                                               |
| 17–20   | Main input 1, 2, 3, or 4 with the other three as subviews. |
| 21      | Four horizontal.                                           |
| 22      | Four equal.                                                |

## Custom LCD text

| Command string in `COMMAND` | Meaning                                                                |
| --------------------------- | ---------------------------------------------------------------------- |
| `SetServiceType <text>`     | Set the first LCD line. Read back with `GETNVRAM` field `ServiceType`. |
| `SetServiceNum <text>`      | Set the second LCD line. Read back with `GETNVRAM` field `ServiceNum`. |

The module accepts 1–16 printable ASCII characters per line, including spaces and punctuation. On the tested unit, a command with an empty first line returned success but left the old text in place, so the module rejects empty text. The web page's `654321` prompt is implemented in its JavaScript before these commands are sent; it is not a separate HTTP credential or command argument.

The tested unit accepted `A&B+C` on the first line through the URL-encoded request and returned the same string on readback. The original first-line text was restored afterward.
