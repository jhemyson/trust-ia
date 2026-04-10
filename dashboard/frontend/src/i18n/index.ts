import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

// English namespaces
import enCommon from './locales/en/common.json'
import enOverview from './locales/en/overview.json'
import enChat from './locales/en/chat.json'
import enAgents from './locales/en/agents.json'
import enAgentDetail from './locales/en/agentDetail.json'
import enSkills from './locales/en/skills.json'
import enSkillDetail from './locales/en/skillDetail.json'
import enRoutines from './locales/en/routines.json'
import enTasks from './locales/en/tasks.json'
import enTemplates from './locales/en/templates.json'
import enReports from './locales/en/reports.json'
import enMemory from './locales/en/memory.json'
import enMempalace from './locales/en/mempalace.json'
import enFiles from './locales/en/files.json'
import enCosts from './locales/en/costs.json'
import enSystems from './locales/en/systems.json'
import enIntegrations from './locales/en/integrations.json'
import enScheduler from './locales/en/scheduler.json'
import enConfig from './locales/en/config.json'
import enUsers from './locales/en/users.json'
import enRoles from './locales/en/roles.json'
import enAudit from './locales/en/audit.json'
import enDocs from './locales/en/docs.json'
import enSetup from './locales/en/setup.json'
import enLogin from './locales/en/login.json'

// Portuguese (Brazil) namespaces
import ptCommon from './locales/pt-BR/common.json'
import ptOverview from './locales/pt-BR/overview.json'
import ptChat from './locales/pt-BR/chat.json'
import ptAgents from './locales/pt-BR/agents.json'
import ptAgentDetail from './locales/pt-BR/agentDetail.json'
import ptSkills from './locales/pt-BR/skills.json'
import ptSkillDetail from './locales/pt-BR/skillDetail.json'
import ptRoutines from './locales/pt-BR/routines.json'
import ptTasks from './locales/pt-BR/tasks.json'
import ptTemplates from './locales/pt-BR/templates.json'
import ptReports from './locales/pt-BR/reports.json'
import ptMemory from './locales/pt-BR/memory.json'
import ptMempalace from './locales/pt-BR/mempalace.json'
import ptFiles from './locales/pt-BR/files.json'
import ptCosts from './locales/pt-BR/costs.json'
import ptSystems from './locales/pt-BR/systems.json'
import ptIntegrations from './locales/pt-BR/integrations.json'
import ptScheduler from './locales/pt-BR/scheduler.json'
import ptConfig from './locales/pt-BR/config.json'
import ptUsers from './locales/pt-BR/users.json'
import ptRoles from './locales/pt-BR/roles.json'
import ptAudit from './locales/pt-BR/audit.json'
import ptDocs from './locales/pt-BR/docs.json'
import ptSetup from './locales/pt-BR/setup.json'
import ptLogin from './locales/pt-BR/login.json'

export const SUPPORTED_LANGUAGES = ['pt-BR'] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

const resources = {
  en: {
    common: enCommon,
    overview: enOverview,
    chat: enChat,
    agents: enAgents,
    agentDetail: enAgentDetail,
    skills: enSkills,
    skillDetail: enSkillDetail,
    routines: enRoutines,
    tasks: enTasks,
    templates: enTemplates,
    reports: enReports,
    memory: enMemory,
    mempalace: enMempalace,
    files: enFiles,
    costs: enCosts,
    systems: enSystems,
    integrations: enIntegrations,
    scheduler: enScheduler,
    config: enConfig,
    users: enUsers,
    roles: enRoles,
    audit: enAudit,
    docs: enDocs,
    setup: enSetup,
    login: enLogin,
  },
  'pt-BR': {
    common: ptCommon,
    overview: ptOverview,
    chat: ptChat,
    agents: ptAgents,
    agentDetail: ptAgentDetail,
    skills: ptSkills,
    skillDetail: ptSkillDetail,
    routines: ptRoutines,
    tasks: ptTasks,
    templates: ptTemplates,
    reports: ptReports,
    memory: ptMemory,
    mempalace: ptMempalace,
    files: ptFiles,
    costs: ptCosts,
    systems: ptSystems,
    integrations: ptIntegrations,
    scheduler: ptScheduler,
    config: ptConfig,
    users: ptUsers,
    roles: ptRoles,
    audit: ptAudit,
    docs: ptDocs,
    setup: ptSetup,
    login: ptLogin,
  },
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'pt-BR',
    fallbackLng: 'pt-BR',
    supportedLngs: SUPPORTED_LANGUAGES,
    defaultNS: 'common',
    ns: Object.keys(resources['pt-BR']),
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  })

export default i18n
