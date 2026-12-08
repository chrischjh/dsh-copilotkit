/**
 * dsh-copilotkit: DeepSeek Harness bundle that equips every agent with the
 * official CopilotKit developer kit:
 *
 * 1. The two core CopilotKit agent skills (`copilotkit`, `copilotkit-cli`),
 *    vendored verbatim from CopilotKit/CopilotKit and pinned by skills.lock.json,
 *    registered on ctx.skills so they appear in the session skill catalog and
 *    load through the `skill` tool.
 * 2. A short system-prompt section that points CopilotKit work at the skill and
 *    the docs MCP tools before any code is written (lookup-first, no hand-rolled
 *    substitutes for library primitives).
 * 3. A read-only `copilotkit_selfcheck` tool for the agent, plus a same-origin
 *    `/copilotkit/selfcheck` route behind the detail-page button. Both report
 *    skills + MCP health; the button's route also repairs a disabled or stale
 *    `copilotkit-docs` row through the official plugin manager API.
 *
 * The MCP connection itself is a separate patch row (`@deepseek-ai/dsh-mcp-client`)
 * so it can be enabled, disabled, or retargeted independently of the skills.
 */

import { SELFCHECK_TOOL_NAME } from './lib/constants.js'
import { registerSkillsEffect } from './lib/skills.js'
import { SECTION_NAME, SECTION_ORDER, SECTION_TEXT } from './lib/prompt.js'
import { createSelfcheckTool } from './lib/selfcheck.js'
import { createSelfcheckRoute } from './lib/route.js'

export const name = 'copilotkit'

export function apply(ctx, config = {}) {
  const log = (message) => {
    const logger = ctx.logger
    if (logger && typeof logger.warn === 'function') logger.warn(`copilotkit: ${message}`)
  }

  // Every service we register on belongs to the preset composition, which
  // mounts AFTER bundle rows: at startup ctx.get() is routinely undefined, so
  // each registration waits for its own service with ctx.inject instead of
  // checking once and silently skipping (0.2.6 fixed webServer this way).
  const registerSkills = (scoped) => {
    const effect = registerSkillsEffect(scoped, config, log)
    if (effect !== undefined) scoped.effect(effect, 'copilotkit skills')
    else log('ctx.skills is unavailable; the bundled CopilotKit skills were not registered')
  }
  const registerTool = (scoped) => {
    const tools = scoped.get('tools')
    if (tools !== undefined && typeof tools.register === 'function') {
      scoped.effect(() => tools.register(createSelfcheckTool(scoped, config)), 'copilotkit selfcheck tool')
    } else {
      log('ctx.tools is unavailable; the copilotkit_selfcheck tool was not registered')
    }
  }
  const registerPrompt = (scoped) => {
    const systemPrompt = scoped.get('systemPrompt')
    if (systemPrompt !== undefined && typeof systemPrompt.section === 'function') {
      scoped.effect(
        () => systemPrompt.section({ name: SECTION_NAME, order: SECTION_ORDER, text: SECTION_TEXT }),
        'copilotkit prompt section',
      )
    } else {
      log('ctx.systemPrompt is unavailable; the CopilotKit prompt section was not registered')
    }
  }
  const registerRoute = (scoped) => {
    const webServer = scoped.get('webServer')
    if (webServer === undefined || typeof webServer.register !== 'function') {
      log('ctx.webServer is unavailable; the self-check HTTP route was not registered')
      return
    }
    scoped.effect(
      () => webServer.register(createSelfcheckRoute(scoped, config, log)),
      'copilotkit selfcheck route',
    )
  }

  const defer = (deps, register) => {
    if (typeof ctx.inject === 'function') {
      ctx.inject(deps, (scoped) => register(scoped !== null && typeof scoped === 'object' ? scoped : ctx))
    } else {
      register(ctx)
    }
  }
  defer(['skills'], registerSkills)
  defer(['tools'], registerTool)
  defer(['systemPrompt'], registerPrompt)
  defer(['webServer'], registerRoute)

  return { tools: [SELFCHECK_TOOL_NAME] }
}
