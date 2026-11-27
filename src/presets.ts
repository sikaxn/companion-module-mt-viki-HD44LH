import type { CompanionPresetDefinitions, CompanionPresetSection } from '@companion-module/base'
import type ModuleInstance from './main.js'
import type { ModuleSchema } from './main.js'

export function UpdatePresets(self: ModuleInstance): void {
	const presets: CompanionPresetDefinitions<ModuleSchema> = {}
	const inputRouteIds: string[] = []
	const outputRouteIds: string[] = []
	const allOutputIds: string[] = []
	const blankingIds: string[] = []
	const sceneIds: string[] = []

	for (let input = 1; input <= 4; input++) {
		for (let output = 1; output <= 4; output++) {
			const id = `route_${input}_${output}`
			inputRouteIds.push(id)
			presets[id] = {
				type: 'simple',
				name: `Send input ${input} to output ${output}`,
				style: {
					text: `IN ${input}\nTO OUT ${output}`,
					size: 'auto',
					color: 0xffffff,
					bgcolor: 0x202020,
					show_topbar: false,
				},
				steps: [{ down: [{ actionId: 'switch_output', options: { input, output } }], up: [] }],
				feedbacks: [{ feedbackId: 'route', options: { input, output }, style: { bgcolor: 0x008030 } }],
			}
		}
	}
	for (let output = 1; output <= 4; output++) {
		for (let input = 1; input <= 4; input++) {
			const id = `set_output_${output}_input_${input}`
			outputRouteIds.push(id)
			presets[id] = {
				type: 'simple',
				name: `Set output ${output} to input ${input}`,
				style: {
					text: `OUT ${output}\nFROM IN ${input}`,
					size: 'auto',
					color: 0xffffff,
					bgcolor: 0x203020,
					show_topbar: false,
				},
				steps: [{ down: [{ actionId: 'set_output_input', options: { output, input } }], up: [] }],
				feedbacks: [{ feedbackId: 'route', options: { input, output }, style: { bgcolor: 0x008030 } }],
			}
		}
	}
	for (let input = 1; input <= 4; input++) {
		const id = `input_${input}_to_all`
		allOutputIds.push(id)
		presets[id] = {
			type: 'simple',
			name: `Send input ${input} to all outputs`,
			style: {
				text: `IN ${input}\nTO ALL`,
				size: 'auto',
				color: 0xffffff,
				bgcolor: 0x202020,
				show_topbar: false,
			},
			steps: [{ down: [{ actionId: 'switch_all', options: { input } }], up: [] }],
			feedbacks: [{ feedbackId: 'all_outputs_from_input', options: { input }, style: { bgcolor: 0x008030 } }],
		}
	}
	for (let output = 1; output <= 4; output++) {
		const blankId = `blank_output_${output}`
		const unblankId = `unblank_output_${output}`
		blankingIds.push(blankId, unblankId)
		presets[blankId] = {
			type: 'simple',
			name: `Blank output ${output}`,
			style: {
				text: `OUT ${output}\nBLANK`,
				size: 'auto',
				color: 0xffffff,
				bgcolor: 0x402020,
				show_topbar: false,
			},
			steps: [{ down: [{ actionId: 'blank_output', options: { output } }], up: [] }],
			feedbacks: [{ feedbackId: 'output_blanked', options: { output }, style: { bgcolor: 0x802020 } }],
		}
		presets[unblankId] = {
			type: 'simple',
			name: `Unblank output ${output}`,
			style: {
				text: `OUT ${output}\nUNBLANK`,
				size: 'auto',
				color: 0xffffff,
				bgcolor: 0x203020,
				show_topbar: false,
			},
			steps: [{ down: [{ actionId: 'unblank_output', options: { output } }], up: [] }],
			feedbacks: [{ feedbackId: 'output_enabled', options: { output }, style: { bgcolor: 0x008030 } }],
		}
	}

	for (let scene = 1; scene <= 16; scene++) {
		const id = `scene_${scene}`
		sceneIds.push(id)
		presets[id] = {
			type: 'simple',
			name: `Recall scene ${scene}`,
			style: {
				text: `SCENE\n${scene}`,
				size: 'auto',
				color: 0xffffff,
				bgcolor: 0x202040,
				show_topbar: false,
			},
			steps: [{ down: [{ actionId: 'recall_scene', options: { scene } }], up: [] }],
			feedbacks: [],
		}
	}

	presets.advance_scene = {
		type: 'simple',
		name: 'Advance to next scene',
		style: { text: 'NEXT\nSCENE', size: 'auto', color: 0xffffff, bgcolor: 0x304060, show_topbar: false },
		steps: [{ down: [{ actionId: 'advance_scene', options: { first: 1, last: 16 } }], up: [] }],
		feedbacks: [],
	}
	presets.one_to_one = {
		type: 'simple',
		name: 'Switch inputs to matching outputs',
		style: { text: '1:1\nROUTE', size: 'auto', color: 0xffffff, bgcolor: 0x202020, show_topbar: false },
		steps: [{ down: [{ actionId: 'switch_one_to_one', options: {} }], up: [] }],
		feedbacks: [],
	}

	const structure: CompanionPresetSection[] = [
		{ id: 'input_routing', name: 'Send Input to Output', definitions: inputRouteIds },
		{ id: 'output_routing', name: 'Set Output Source', definitions: outputRouteIds },
		{ id: 'all_outputs', name: 'Send Input to All Outputs', definitions: allOutputIds },
		{ id: 'blanking', name: 'Output Blanking', definitions: blankingIds },
		{ id: 'scenes', name: 'Scenes', definitions: sceneIds },
		{ id: 'utilities', name: 'Utilities', definitions: ['advance_scene', 'one_to_one'] },
	]
	self.setPresetDefinitions(structure, presets)
}
