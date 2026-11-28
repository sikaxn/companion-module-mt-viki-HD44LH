/** Labels and option order from the HD44LH web controller. */
export const DISPLAY_MODE_LABELS = ['Splitter', 'Splicer', 'Seamless matrix', 'Bypass matrix'] as const

export const SPLITTER_LAYOUT_LABELS = [
	'Single input 1',
	'Single input 2',
	'Single input 3',
	'Single input 4',
	'Dual upper 1 / lower 2',
	'Dual upper 1 / lower 2 (4:3)',
	'Dual upper 3 / lower 4',
	'Dual upper 3 / lower 4 (4:3)',
	'Dual left 1 / right 2',
	'Dual left 1 / right 2 (4:3)',
	'Dual left 3 / right 4',
	'Dual left 3 / right 4 (4:3)',
	'Picture in picture 1 / 2',
	'Picture in picture 2 / 1',
	'Picture in picture 3 / 4',
	'Picture in picture 4 / 3',
	'Three equal',
	'Main 1 / sub 2, 3, 4',
	'Main 2 / sub 1, 3, 4',
	'Main 3 / sub 1, 2, 4',
	'Main 4 / sub 1, 2, 3',
	'Four horizontal',
	'Four equal',
] as const

export const SPLICE_LAYOUT_LABELS = ['1 × 1', '1 × 2', '2 × 1', '1 × 3', '3 × 1', '2 × 2', '1 × 4', '4 × 1'] as const
export const RESOLUTION_LABELS = ['720p', '1080p', '4K30'] as const
export const ROTATION_LABELS = ['0°', '90°', '180°', '270°'] as const
export const AUDIO_MODE_LABELS = ['HDMI', 'Analog'] as const
export const OUTPUT_STATE_LABELS = ['Closed (blanked)', 'Open'] as const

export function codeLabel(raw: string, labels: readonly string[], name: string): string {
	const index = /^\d+$/.test(raw) ? Number(raw) : -1
	return labels[index] ?? `Unknown ${name}${raw ? ` (${raw})` : ''}`
}

export function routeInputLabel(input: number): string {
	if (input === 0) return 'No input'
	return input >= 1 && input <= 4 ? `Input ${input}` : `Unknown input (${input})`
}

export function splitterAudioInputLabel(raw: string): string {
	const index = /^\d+$/.test(raw) ? Number(raw) : -1
	return index >= 0 && index <= 3 ? `Input ${index + 1}` : `Unknown input${raw ? ` (${raw})` : ''}`
}

export function peModeLabel(raw: string): string {
	const mode = /^\d+$/.test(raw) ? Number(raw) : -1
	if (mode < 0 || mode > 7) return `Unknown PE mode${raw ? ` (${raw})` : ''}`
	return `PE mode ${mode}`
}
