import type ModuleInstance from './main.js'

const inputs = [1, 2, 3, 4].map((value) => ({ id: value, label: `Input ${value}` }))
const outputs = [1, 2, 3, 4].map((value) => ({ id: value, label: `Output ${value}` }))

export type FeedbacksSchema = {
	route: { type: 'boolean'; options: { input: number; output: number } }
	all_outputs_from_input: { type: 'boolean'; options: { input: number } }
	output_enabled: { type: 'boolean'; options: { output: number } }
	output_blanked: { type: 'boolean'; options: { output: number } }
	display_mode: { type: 'boolean'; options: { mode: number } }
}

export function UpdateFeedbacks(self: ModuleInstance): void {
	self.setFeedbackDefinitions({
		route: {
			name: 'Output is routed to input',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x008030, color: 0xffffff },
			options: [
				{ id: 'output', type: 'dropdown', label: 'Output', choices: outputs, default: 1 },
				{ id: 'input', type: 'dropdown', label: 'Input', choices: inputs, default: 1 },
			],
			callback: ({ options }) => self.routes?.[options.output - 1] === options.input,
		},
		all_outputs_from_input: {
			name: 'All outputs are routed to input',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x008030, color: 0xffffff },
			options: [{ id: 'input', type: 'dropdown', label: 'Input', choices: inputs, default: 1 }],
			callback: ({ options }) => self.routes?.every((input) => input === options.input) === true,
		},
		output_enabled: {
			name: 'Output is enabled',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x008030, color: 0xffffff },
			options: [{ id: 'output', type: 'dropdown', label: 'Output', choices: outputs, default: 1 }],
			callback: ({ options }) => self.outputEnabled?.[options.output - 1] === true,
		},
		output_blanked: {
			name: 'Output is blanked',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x802020, color: 0xffffff },
			options: [{ id: 'output', type: 'dropdown', label: 'Output', choices: outputs, default: 1 }],
			callback: ({ options }) => self.outputEnabled?.[options.output - 1] === false,
		},
		display_mode: {
			name: 'Display mode is active',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x008030, color: 0xffffff },
			options: [
				{
					id: 'mode',
					type: 'dropdown',
					label: 'Mode',
					choices: [
						{ id: 0, label: 'Splitter' },
						{ id: 1, label: 'Splicer' },
						{ id: 2, label: 'Seamless matrix' },
						{ id: 3, label: 'Bypass matrix' },
					],
					default: 2,
				},
			],
			callback: ({ options }) => self.displayMode === options.mode,
		},
	})
}
