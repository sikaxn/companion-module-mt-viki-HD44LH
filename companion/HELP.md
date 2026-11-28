# MT-VIKI HD44LH

Enter the matrix IP address or hostname in the connection settings. The device uses fixed HTTP port 80 and fixed web credentials, so neither needs an entry in Companion.

## Switching

Use **Send input X to output Y** when you want to choose an input first, or **Set output X to input Y** when you want to choose an output first. Both route the same input/output pair. The preset browser has a set for each direction and an **All Outputs** group with buttons for inputs 1–4. The **Output Blanking** group has Blank and Unblank buttons for each output, matching Close and Open on the web page. You can also send one input to several outputs or use 1:1 routing. Route and output state feedbacks update from the matrix every five seconds.

For several routes in one action, use a routing expression such as `1>2,3,4; 2>1`. You can also write `1 -> 2,3,4` and put clauses on separate lines. Each output can appear only once. Outputs not named in the expression keep their current routes.

## Scenes

Recall and save scenes 1–16. A timed scene loop accepts comma-separated scene numbers and a number of seconds per scene. The advance action wraps through a selected range. Its first press recalls the first scene; later presses use the last scene recalled by this Companion connection. The matrix does not expose its active scene number.

## Advance settings

The actions cover output PE and audio mode, display mode, splitter and splice layouts, output resolution, splitter rotation and audio source, and splice output mirror. Splitter-specific actions apply in splitter mode, while splice-specific actions apply in splicer mode.

## Variables

Status variables show names from the web controller: `Input 1`–`Input 4`, `Open` or `Closed (blanked)`, display and layout names, resolution, rotation, and audio source names. The web controller provides only numbered PE selections, so those appear as `PE mode 0`–`PE mode 7`. The last scene variable shows `Scene N` after Companion recalls a scene.

## Custom LCD text

Set one or both display lines with up to 16 printable ASCII characters each. Companion variables can be used in the text fields. The web page's six-digit prompt is a page-side check; these actions use the matrix's authenticated command interface.
