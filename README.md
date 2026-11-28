# MT-VIKI HD44LH Companion module

This is a Bitfocus Companion module for the MT-VIKI HD44LH 4×4 HDMI matrix. It uses the same HTTP command interface as the matrix's web controller.

## Setup

1. Add an **MT-VIKI HD44LH** connection in Companion.
2. Enter the matrix's IP address or hostname. The module uses the device's fixed HTTP port 80.
3. Use the actions, feedbacks, and variables to build buttons. The matrix's web login is fixed at `admin` / `admin`, so there are no credential settings.

The module polls the device every five seconds for routing, output state, display settings, audio settings, and both LCD lines. It exposes route, output enabled, and display mode feedbacks.

Status variables use the web controller's labels. For example, a route shows `Input 2`, an output state shows `Open` or `Closed (blanked)`, and display mode shows `Seamless matrix` instead of a numeric code. The web controller names PE selections only by number, so those variables show `PE mode 0` through `PE mode 7`. An unrecognized device code appears as `Unknown ... (code)`.

## Actions

- Route a single pair from either direction: **Send input X to output Y** or **Set output X to input Y**. Both actions make the same connection; choose the one that matches how you think about the button. There are matching input-facing and output-facing preset groups, plus an **All Outputs** group with buttons for inputs 1–4. The **Output Blanking** group has Blank and Unblank buttons for each output. You can also send one input to several outputs or set 1:1 routing. For bulk routing, enter an expression such as `1>2,3,4; 2>1` in the **Switch using routing expression** action. `->` and line breaks are also accepted. Each output may appear only once; outputs not listed are unchanged.
- Recall or save one of 16 scenes, advance through a selected scene range, or start and stop a timed scene loop.
- Set output PE, output audio mode, display mode, splitter and splice layouts, resolution, splitter rotation, splitter audio source, and splice mirror.
- Set either LCD line or both lines. Text may use Companion variables and is limited to 16 printable ASCII characters per line.

The device does not report which scene is active. **Advance to next scene** tracks the most recent scene recalled through this Companion connection. On its first press, it recalls the configured first scene. Changes made from the front panel or web controller are not visible to that counter.

## Development

This project started from the [Bitfocus TypeScript module template](https://github.com/bitfocus/companion-module-template-ts) without forking it. Install dependencies with Yarn 4, then run `yarn build` and `yarn lint`.
