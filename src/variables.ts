import type ModuleInstance from './main.js'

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

export function UpdateVariableDefinitions(self: ModuleInstance): void {
	self.setVariableDefinitions({
		output_1_input: { name: 'Output 1 source input' },
		output_2_input: { name: 'Output 2 source input' },
		output_3_input: { name: 'Output 3 source input' },
		output_4_input: { name: 'Output 4 source input' },
		output_1_enabled: { name: 'Output 1 enabled (1 or 0)' },
		output_2_enabled: { name: 'Output 2 enabled (1 or 0)' },
		output_3_enabled: { name: 'Output 3 enabled (1 or 0)' },
		output_4_enabled: { name: 'Output 4 enabled (1 or 0)' },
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
