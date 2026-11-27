import type ModuleInstance from './main.js'
import {
	choiceNumber,
	inputNumber,
	lcdCommand,
	outputNumber,
	parseNumberList,
	routeCommand,
	routingExpressionCommands,
	sceneLoopCommand,
	sceneNumber,
} from './protocol.js'

const inputs = [1, 2, 3, 4].map((value) => ({ id: value, label: `Input ${value}` }))
const outputs = [1, 2, 3, 4].map((value) => ({ id: value, label: `Output ${value}` }))
const scenes = Array.from({ length: 16 }, (_, index) => ({ id: index + 1, label: `Scene ${index + 1}` }))
const numericChoices = (max: number) =>
	Array.from({ length: max + 1 }, (_, value) => ({ id: value, label: String(value) }))
const displayModes = [
	{ id: 0, label: 'Splitter' },
	{ id: 1, label: 'Splicer' },
	{ id: 2, label: 'Seamless matrix' },
	{ id: 3, label: 'Bypass matrix' },
]
const splitterLayouts = [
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
].map((label, id) => ({ id, label }))
const spliceLayouts = ['1 × 1', '1 × 2', '2 × 1', '1 × 3', '3 × 1', '2 × 2', '1 × 4', '4 × 1'].map((label, id) => ({
	id,
	label,
}))
const resolutions = [
	{ id: 0, label: '720p' },
	{ id: 1, label: '1080p' },
	{ id: 2, label: '4K30' },
]

export type ActionsSchema = {
	switch_output: { options: { input: number; output: number } }
	set_output_input: { options: { output: number; input: number } }
	switch_multiple: { options: { input: number; outputs: string } }
	switch_expression: { options: { expression: string } }
	switch_all: { options: { input: number } }
	switch_one_to_one: { options: Record<string, never> }
	set_output_enabled: { options: { output: number; enabled: number } }
	blank_output: { options: { output: number } }
	unblank_output: { options: { output: number } }
	recall_scene: { options: { scene: number } }
	save_scene: { options: { scene: number } }
	advance_scene: { options: { first: number; last: number } }
	start_scene_loop: { options: { scenes: string; interval: number } }
	stop_scene_loop: { options: Record<string, never> }
	set_output_pe: { options: { output: number; mode: number } }
	set_output_audio: { options: { output: number; mode: number } }
	set_display_mode: { options: { mode: number } }
	set_splitter_layout: { options: { layout: number } }
	set_splice_layout: { options: { layout: number } }
	set_resolution: { options: { resolution: number } }
	set_rotation: { options: { rotation: number } }
	set_splitter_audio: { options: { input: number } }
	set_mirror: { options: { output: number; mirror: number } }
	set_lcd_line: { options: { line: number; text: string } }
	set_lcd_both: { options: { line1: string; line2: string } }
}

export function UpdateActions(self: ModuleInstance): void {
	self.setActionDefinitions({
		switch_output: {
			name: 'Send input X to output Y',
			options: [
				{ id: 'input', type: 'dropdown', label: 'Input X to send', choices: inputs, default: 1 },
				{ id: 'output', type: 'dropdown', label: 'Output Y to receive it', choices: outputs, default: 1 },
			],
			callback: async ({ options }) => self.execute(() => [routeCommand(options.input, [options.output])]),
		},
		set_output_input: {
			name: 'Set output X to input Y',
			options: [
				{ id: 'output', type: 'dropdown', label: 'Output X to set', choices: outputs, default: 1 },
				{ id: 'input', type: 'dropdown', label: 'Input Y to use', choices: inputs, default: 1 },
			],
			callback: async ({ options }) => self.execute(() => [routeCommand(options.input, [options.output])]),
		},
		switch_multiple: {
			name: 'Switch input to multiple outputs',
			options: [
				{ id: 'input', type: 'dropdown', label: 'Input', choices: inputs, default: 1 },
				{ id: 'outputs', type: 'textinput', label: 'Outputs (comma separated)', default: '1,2,3,4' },
			],
			callback: async ({ options }) =>
				self.execute(() => [routeCommand(options.input, parseNumberList(options.outputs, 4, 'Output'))]),
		},
		switch_expression: {
			name: 'Switch using routing expression',
			options: [
				{
					id: 'expression',
					type: 'textinput',
					label: 'Routes (example: 1>2,3,4; 2>1)',
					default: '1>2,3,4; 2>1',
					useVariables: true,
					multiline: true,
				},
			],
			callback: async ({ options }) => self.execute(() => routingExpressionCommands(options.expression)),
		},
		switch_all: {
			name: 'Send input X to all outputs',
			options: [{ id: 'input', type: 'dropdown', label: 'Input X to send', choices: inputs, default: 1 }],
			callback: async ({ options }) => self.execute(() => [`SWALL ${inputNumber(options.input)}`]),
		},
		switch_one_to_one: {
			name: 'Switch inputs 1–4 to outputs 1–4',
			options: [],
			callback: async () => self.execute(() => ['SWOTO']),
		},
		set_output_enabled: {
			name: 'Enable or disable output',
			options: [
				{ id: 'output', type: 'dropdown', label: 'Output', choices: outputs, default: 1 },
				{
					id: 'enabled',
					type: 'dropdown',
					label: 'State',
					choices: [
						{ id: 1, label: 'Enable' },
						{ id: 0, label: 'Disable' },
					],
					default: 1,
				},
			],
			callback: async ({ options }) =>
				self.execute(() => [
					`SetOutput ${outputNumber(options.output)} ${choiceNumber(options.enabled, 1, 'Output state')}`,
				]),
		},
		blank_output: {
			name: 'Blank output X',
			options: [{ id: 'output', type: 'dropdown', label: 'Output X to blank', choices: outputs, default: 1 }],
			callback: async ({ options }) => self.execute(() => [`SetOutput ${outputNumber(options.output)} 0`]),
		},
		unblank_output: {
			name: 'Unblank output X',
			options: [{ id: 'output', type: 'dropdown', label: 'Output X to open', choices: outputs, default: 1 }],
			callback: async ({ options }) => self.execute(() => [`SetOutput ${outputNumber(options.output)} 1`]),
		},
		recall_scene: {
			name: 'Recall scene',
			options: [{ id: 'scene', type: 'dropdown', label: 'Scene', choices: scenes, default: 1 }],
			callback: async ({ options }) =>
				self.execute(
					() => [`SceneCall ${sceneNumber(options.scene)}`],
					() => self.setLastScene(options.scene),
				),
		},
		save_scene: {
			name: 'Save current state to scene',
			options: [{ id: 'scene', type: 'dropdown', label: 'Scene', choices: scenes, default: 1 }],
			callback: async ({ options }) => self.execute(() => [`SceneSave ${sceneNumber(options.scene)}`]),
		},
		advance_scene: {
			name: 'Advance to next scene',
			options: [
				{ id: 'first', type: 'number', label: 'First scene', min: 1, max: 16, default: 1 },
				{ id: 'last', type: 'number', label: 'Last scene', min: 1, max: 16, default: 16 },
			],
			callback: async ({ options }) => {
				let nextScene = 0
				await self.execute(
					() => {
						const first = sceneNumber(options.first)
						const last = sceneNumber(options.last)
						if (first > last) throw new Error('First scene must be at or before last scene')
						nextScene =
							self.lastScene === null || self.lastScene < first || self.lastScene >= last ? first : self.lastScene + 1
						return [`SceneCall ${nextScene}`]
					},
					() => self.setLastScene(nextScene),
				)
			},
		},
		start_scene_loop: {
			name: 'Start scene loop',
			options: [
				{ id: 'scenes', type: 'textinput', label: 'Scenes (comma separated)', default: '1,2,3,4' },
				{ id: 'interval', type: 'number', label: 'Seconds per scene', min: 1, max: 9999, default: 10 },
			],
			callback: async ({ options }) =>
				self.execute(
					() => [sceneLoopCommand(parseNumberList(options.scenes, 16, 'Scene'), options.interval)],
					() => self.setLastScene(null),
				),
		},
		stop_scene_loop: {
			name: 'Stop scene loop',
			options: [],
			callback: async () => self.execute(() => ['SetSenceLoopDis']),
		},
		set_output_pe: {
			name: 'Set output PE mode',
			options: [
				{ id: 'output', type: 'dropdown', label: 'Output', choices: outputs, default: 1 },
				{ id: 'mode', type: 'dropdown', label: 'PE mode', choices: numericChoices(7), default: 5 },
			],
			callback: async ({ options }) =>
				self.execute(() => [`SetOutPE ${outputNumber(options.output)} ${choiceNumber(options.mode, 7, 'PE mode')}`]),
		},
		set_output_audio: {
			name: 'Set output audio mode',
			options: [
				{ id: 'output', type: 'dropdown', label: 'Output', choices: outputs, default: 1 },
				{
					id: 'mode',
					type: 'dropdown',
					label: 'Audio mode',
					choices: [
						{ id: 0, label: 'HDMI' },
						{ id: 1, label: 'Analog' },
					],
					default: 0,
				},
			],
			callback: async ({ options }) =>
				self.execute(() => [
					`SetAudioHdmiOrAnalog ${outputNumber(options.output)} ${choiceNumber(options.mode, 1, 'Audio mode')}`,
				]),
		},
		set_display_mode: {
			name: 'Set display mode',
			options: [{ id: 'mode', type: 'dropdown', label: 'Display mode', choices: displayModes, default: 2 }],
			callback: async ({ options }) =>
				self.execute(() => [`SetDisplayMode ${choiceNumber(options.mode, 3, 'Display mode')}`]),
		},
		set_splitter_layout: {
			name: 'Set splitter layout',
			options: [{ id: 'layout', type: 'dropdown', label: 'Splitter layout', choices: splitterLayouts, default: 22 }],
			callback: async ({ options }) =>
				self.execute(() => [`SetSplitterMode ${choiceNumber(options.layout, 22, 'Splitter layout')}`]),
		},
		set_splice_layout: {
			name: 'Set splice layout',
			options: [{ id: 'layout', type: 'dropdown', label: 'Splice layout', choices: spliceLayouts, default: 5 }],
			callback: async ({ options }) =>
				self.execute(() => [`SetSpliceMode ${choiceNumber(options.layout, 7, 'Splice layout')}`]),
		},
		set_resolution: {
			name: 'Set output resolution',
			options: [{ id: 'resolution', type: 'dropdown', label: 'Resolution', choices: resolutions, default: 1 }],
			callback: async ({ options }) =>
				self.execute(() => [`SetResolution ${choiceNumber(options.resolution, 2, 'Resolution')}`]),
		},
		set_rotation: {
			name: 'Set splitter rotation',
			options: [
				{
					id: 'rotation',
					type: 'dropdown',
					label: 'Rotation',
					choices: [
						{ id: 0, label: '0°' },
						{ id: 1, label: '90°' },
						{ id: 2, label: '180°' },
						{ id: 3, label: '270°' },
					],
					default: 0,
				},
			],
			callback: async ({ options }) =>
				self.execute(() => [`RXRotate ${choiceNumber(options.rotation, 3, 'Rotation')}`]),
		},
		set_splitter_audio: {
			name: 'Set splitter audio source',
			options: [{ id: 'input', type: 'dropdown', label: 'Input', choices: inputs, default: 1 }],
			callback: async ({ options }) => self.execute(() => [`SetSlipterAudio ${inputNumber(options.input) - 1}`]),
		},
		set_mirror: {
			name: 'Set splice output mirror',
			options: [
				{ id: 'output', type: 'dropdown', label: 'Output', choices: outputs, default: 1 },
				{
					id: 'mirror',
					type: 'dropdown',
					label: 'Mirror',
					choices: [
						{ id: 0, label: 'None' },
						{ id: 1, label: 'Horizontal' },
						{ id: 2, label: 'Vertical' },
						{ id: 3, label: 'Horizontal and vertical' },
					],
					default: 0,
				},
			],
			callback: async ({ options }) =>
				self.execute(() => [`TXMirror ${outputNumber(options.output)} ${choiceNumber(options.mirror, 3, 'Mirror')}`]),
		},
		set_lcd_line: {
			name: 'Set LCD display line',
			options: [
				{
					id: 'line',
					type: 'dropdown',
					label: 'Line',
					choices: [
						{ id: 1, label: 'First line' },
						{ id: 2, label: 'Second line' },
					],
					default: 1,
				},
				{
					id: 'text',
					type: 'textinput',
					label: 'Display text (up to 16 ASCII characters)',
					default: '',
					useVariables: true,
				},
			],
			callback: async ({ options }) =>
				self.execute(() => {
					if (options.line !== 1 && options.line !== 2) throw new Error('LCD line must be 1 or 2')
					return [lcdCommand(options.line, options.text)]
				}),
		},
		set_lcd_both: {
			name: 'Set both LCD display lines',
			options: [
				{
					id: 'line1',
					type: 'textinput',
					label: 'First line (up to 16 ASCII characters)',
					default: '',
					useVariables: true,
				},
				{
					id: 'line2',
					type: 'textinput',
					label: 'Second line (up to 16 ASCII characters)',
					default: '',
					useVariables: true,
				},
			],
			callback: async ({ options }) => self.execute(() => [lcdCommand(1, options.line1), lcdCommand(2, options.line2)]),
		},
	})
}
