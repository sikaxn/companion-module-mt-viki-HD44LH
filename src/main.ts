import { InstanceBase, InstanceStatus, type SomeCompanionConfigField } from '@companion-module/base'
import { MatrixClient } from './client.js'
import { GetConfigFields, validConfig, type ModuleConfig } from './config.js'
import { UpdateActions, type ActionsSchema } from './actions.js'
import { UpdateFeedbacks, type FeedbacksSchema } from './feedbacks.js'
import { UpdatePresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { UpdateVariableDefinitions, type VariablesSchema } from './variables.js'

const STATUS_FIELDS = [
	'MatrixType',
	'ServiceType',
	'ServiceNum',
	'DisplayMode',
	'SplitterMode',
	'SpliceMode',
	'Resolution',
	'RXRotate',
	'SplitterAudsrc',
	...Array.from({ length: 4 }, (_, index) => `Output${index + 1}Enable`),
	...Array.from({ length: 4 }, (_, index) => `Output${index + 1}PE`),
	...Array.from({ length: 4 }, (_, index) => `Output${index + 1}AudioMode`),
]

export type ModuleSchema = {
	config: ModuleConfig
	secrets: undefined
	actions: ActionsSchema
	feedbacks: FeedbacksSchema
	variables: VariablesSchema
}

export { UpgradeScripts }

export default class ModuleInstance extends InstanceBase<ModuleSchema> {
	config!: ModuleConfig
	routes: number[] | null = null
	outputEnabled: boolean[] | null = null
	displayMode: number | null = null
	lastScene: number | null = null

	private client: MatrixClient | null = null
	private timer: NodeJS.Timeout | null = null
	private polling = false
	private generation = 0
	private reportedType = ''
	private commandQueue: Promise<void> = Promise.resolve()
	private refreshTimer: NodeJS.Timeout | null = null

	constructor(internal: unknown) {
		super(internal)
	}

	async init(config: ModuleConfig): Promise<void> {
		this.config = config
		UpdateVariableDefinitions(this)
		UpdateActions(this)
		UpdateFeedbacks(this)
		UpdatePresets(this)
		await this.start()
	}

	async destroy(): Promise<void> {
		this.stop()
	}

	async configUpdated(config: ModuleConfig): Promise<void> {
		this.stop()
		this.config = config
		this.setLastScene(null)
		await this.start()
	}

	getConfigFields(): SomeCompanionConfigField[] {
		return GetConfigFields()
	}

	private stop(): void {
		this.generation++
		if (this.timer) clearInterval(this.timer)
		if (this.refreshTimer) clearTimeout(this.refreshTimer)
		this.timer = null
		this.refreshTimer = null
		this.client = null
		this.routes = null
		this.outputEnabled = null
		this.displayMode = null
		this.checkFeedbacks('route', 'all_outputs_from_input', 'output_enabled', 'output_blanked', 'display_mode')
	}

	private async start(): Promise<void> {
		if (!validConfig(this.config)) {
			this.updateStatus(InstanceStatus.BadConfig, 'Enter a matrix IP address or hostname')
			return
		}
		this.client = new MatrixClient(this.config)
		this.updateStatus(InstanceStatus.Connecting)
		await this.poll()
		this.timer = setInterval(() => void this.poll(), 5000)
		this.timer.unref()
	}

	private async poll(): Promise<void> {
		if (!this.client || this.polling) return
		this.polling = true
		const client = this.client
		const generation = this.generation
		try {
			const routes = await client.readRoutes()
			const values = await client.readFields(STATUS_FIELDS)
			if (generation !== this.generation) return
			this.routes = routes
			this.outputEnabled = [1, 2, 3, 4].map((output) => values[`Output${output}Enable`] === '1')
			this.displayMode = Number(values.DisplayMode)
			this.setVariableValues({
				output_1_input: String(routes[0]),
				output_2_input: String(routes[1]),
				output_3_input: String(routes[2]),
				output_4_input: String(routes[3]),
				output_1_enabled: values.Output1Enable,
				output_2_enabled: values.Output2Enable,
				output_3_enabled: values.Output3Enable,
				output_4_enabled: values.Output4Enable,
				lcd_line_1: values.ServiceType,
				lcd_line_2: values.ServiceNum,
				display_mode: values.DisplayMode,
				splitter_mode: values.SplitterMode,
				splice_mode: values.SpliceMode,
				resolution: values.Resolution,
				rotation: values.RXRotate,
				splitter_audio_input: String(Number(values.SplitterAudsrc) + 1),
				output_1_pe: values.Output1PE,
				output_2_pe: values.Output2PE,
				output_3_pe: values.Output3PE,
				output_4_pe: values.Output4PE,
				output_1_audio_mode: values.Output1AudioMode,
				output_2_audio_mode: values.Output2AudioMode,
				output_3_audio_mode: values.Output3AudioMode,
				output_4_audio_mode: values.Output4AudioMode,
			})
			this.checkFeedbacks('route', 'all_outputs_from_input', 'output_enabled', 'output_blanked', 'display_mode')
			this.updateStatus(InstanceStatus.Ok)
			if (values.MatrixType !== 'H1M44SMSAG' && values.MatrixType !== this.reportedType) {
				this.reportedType = values.MatrixType
				this.log('warn', `Matrix reports model ${values.MatrixType}; HD44LH commands may differ`)
			}
		} catch (error) {
			if (generation !== this.generation) return
			this.routes = null
			this.outputEnabled = null
			this.displayMode = null
			this.checkFeedbacks('route', 'all_outputs_from_input', 'output_enabled', 'output_blanked', 'display_mode')
			this.updateStatus(InstanceStatus.ConnectionFailure, String(error))
		} finally {
			this.polling = false
		}
	}

	async execute(build: () => string[], onSuccess?: () => void): Promise<void> {
		const generation = this.generation
		const task = this.commandQueue.then(async () => {
			if (generation !== this.generation || !this.client) {
				this.log('error', 'Matrix is not configured')
				return
			}
			try {
				const commands = build()
				for (const command of commands) await this.client.send(command)
				onSuccess?.()
				this.scheduleRefresh()
			} catch (error) {
				this.log('error', String(error))
				this.scheduleRefresh()
			}
		})
		this.commandQueue = task
		await task
	}

	private scheduleRefresh(): void {
		if (this.refreshTimer) clearTimeout(this.refreshTimer)
		this.refreshTimer = setTimeout(() => {
			this.refreshTimer = null
			void this.poll()
		}, 750)
		this.refreshTimer.unref()
	}

	setLastScene(scene: number | null): void {
		this.lastScene = scene
		this.setVariableValues({ last_scene: scene === null ? '' : String(scene) })
	}
}
