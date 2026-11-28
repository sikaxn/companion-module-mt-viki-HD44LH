import type ModuleInstance from './main.js'
import {
	AUDIO_MODE_LABELS,
	DISPLAY_MODE_LABELS,
	OUTPUT_STATE_LABELS,
	RESOLUTION_LABELS,
	ROTATION_LABELS,
	SPLICE_LAYOUT_LABELS,
	SPLITTER_LAYOUT_LABELS,
	codeLabel,
	peModeLabel,
	routeInputLabel,
	splitterAudioInputLabel,
} from './labels.js'

export type VariablesSchema = {
	output_1_input: string
	output_2_input: string
	output_3_input: string
	output_4_input: string
	output_1_enabled: string
	output_2_enabled: string
	output_3_enabled: string
	output_4_enabled: string
	lcd_line_1: string
	lcd_line_2: string
	display_mode: string
	splitter_mode: string
	splice_mode: string
	resolution: string
	rotation: string
	splitter_audio_input: string
	output_1_pe: string
	output_2_pe: string
	output_3_pe: string
	output_4_pe: string
	output_1_audio_mode: string
	output_2_audio_mode: string
	output_3_audio_mode: string
	output_4_audio_mode: string
	last_scene: string
}

export function statusVariableValues(
	routes: number[],
	values: Record<string, string>,
): Omit<VariablesSchema, 'last_scene'> {
	return {
		output_1_input: routeInputLabel(routes[0]),
		output_2_input: routeInputLabel(routes[1]),
		output_3_input: routeInputLabel(routes[2]),
		output_4_input: routeInputLabel(routes[3]),
		output_1_enabled: codeLabel(values.Output1Enable, OUTPUT_STATE_LABELS, 'output state'),
		output_2_enabled: codeLabel(values.Output2Enable, OUTPUT_STATE_LABELS, 'output state'),
		output_3_enabled: codeLabel(values.Output3Enable, OUTPUT_STATE_LABELS, 'output state'),
		output_4_enabled: codeLabel(values.Output4Enable, OUTPUT_STATE_LABELS, 'output state'),
		lcd_line_1: values.ServiceType,
		lcd_line_2: values.ServiceNum,
		display_mode: codeLabel(values.DisplayMode, DISPLAY_MODE_LABELS, 'display mode'),
		splitter_mode: codeLabel(values.SplitterMode, SPLITTER_LAYOUT_LABELS, 'splitter layout'),
		splice_mode: codeLabel(values.SpliceMode, SPLICE_LAYOUT_LABELS, 'splice layout'),
		resolution: codeLabel(values.Resolution, RESOLUTION_LABELS, 'resolution'),
		rotation: codeLabel(values.RXRotate, ROTATION_LABELS, 'rotation'),
		splitter_audio_input: splitterAudioInputLabel(values.SplitterAudsrc),
		output_1_pe: peModeLabel(values.Output1PE),
		output_2_pe: peModeLabel(values.Output2PE),
		output_3_pe: peModeLabel(values.Output3PE),
		output_4_pe: peModeLabel(values.Output4PE),
		output_1_audio_mode: codeLabel(values.Output1AudioMode, AUDIO_MODE_LABELS, 'audio mode'),
		output_2_audio_mode: codeLabel(values.Output2AudioMode, AUDIO_MODE_LABELS, 'audio mode'),
		output_3_audio_mode: codeLabel(values.Output3AudioMode, AUDIO_MODE_LABELS, 'audio mode'),
		output_4_audio_mode: codeLabel(values.Output4AudioMode, AUDIO_MODE_LABELS, 'audio mode'),
	}
}

export function UpdateVariableDefinitions(self: ModuleInstance): void {
	self.setVariableDefinitions({
		output_1_input: { name: 'Output 1 source input' },
		output_2_input: { name: 'Output 2 source input' },
		output_3_input: { name: 'Output 3 source input' },
		output_4_input: { name: 'Output 4 source input' },
		output_1_enabled: { name: 'Output 1 state' },
		output_2_enabled: { name: 'Output 2 state' },
		output_3_enabled: { name: 'Output 3 state' },
		output_4_enabled: { name: 'Output 4 state' },
		lcd_line_1: { name: 'LCD line 1' },
		lcd_line_2: { name: 'LCD line 2' },
		display_mode: { name: 'Display mode' },
		splitter_mode: { name: 'Splitter layout' },
		splice_mode: { name: 'Splice layout' },
		resolution: { name: 'Output resolution' },
		rotation: { name: 'Splitter rotation' },
		splitter_audio_input: { name: 'Splitter audio input' },
		output_1_pe: { name: 'Output 1 PE mode' },
		output_2_pe: { name: 'Output 2 PE mode' },
		output_3_pe: { name: 'Output 3 PE mode' },
		output_4_pe: { name: 'Output 4 PE mode' },
		output_1_audio_mode: { name: 'Output 1 audio mode' },
		output_2_audio_mode: { name: 'Output 2 audio mode' },
		output_3_audio_mode: { name: 'Output 3 audio mode' },
		output_4_audio_mode: { name: 'Output 4 audio mode' },
		last_scene: { name: 'Last scene recalled by Companion' },
	})
}
