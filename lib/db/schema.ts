import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  json,
  boolean,
  bigint,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================
// ENUMS
// ============================================
export const platformEnum = pgEnum('platform', ['airtable', 'notion', 'sheets']);
export const connectionStatusEnum = pgEnum('connection_status', ['active', 'inactive', 'error', 'user_deleted']);
export const widgetStatusEnum = pgEnum('widget_status', ['active', 'inactive', 'user_deleted']);
export const displayTypeEnum = pgEnum('display_type', ['table', 'chart', 'list', 'card', 'form']);
export const scriptTypeEnum = pgEnum('script_type', ['table', 'chart', 'list', 'card', 'form']);
export const requestTypeEnum = pgEnum('request_type', ['data', 'script', 'view']);
export const feedbackStatusEnum = pgEnum('feedback_status', ['pending', 'reviewed', 'resolved']);

// ============================================
// USERS (extendido con campos de w-core)
// ============================================
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: varchar('name', { length: 100 }),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash'),
  emailVerified: boolean('email_verified').default(false),
  emailVerifiedAt: timestamp('email_verified_at'),
  image: text('image'),
  role: varchar('role', { length: 20 }).notNull().default('user'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
  // Campos adicionales de w-core
  avatar: text('avatar'),
  externalId: varchar('external_id', { length: 255 }),
  externalAuth: varchar('external_auth', { length: 255 }),
  credits: integer('credits').default(0),
  description: text('description'),
  location: varchar('location', { length: 255 }),
  profile: varchar('profile', { length: 255 }),
  dedicationTime: varchar('dedication_time', { length: 255 }),
  url: varchar('url', { length: 255 }),
  appStatus: varchar('app_status', { length: 255 }),
  engagementChannel: text('engagement_channel'),
});

// ============================================
// SESSIONS - Better Auth sessions
// ============================================
export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// ACCOUNTS - OAuth providers (Better Auth)
// ============================================
export const accounts = pgTable('accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  idToken: text('id_token'),
  password: text('password'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// VERIFICATIONS - Reset password & email verification (Better Auth)
// ============================================
export const verifications = pgTable('verifications', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// ALIASES FOR BETTER AUTH (expects singular names)
// ============================================
export const user = users;
export const session = sessions;
export const account = accounts;
export const verification = verifications;

// ============================================
// TEAMS (original del starter)
// ============================================
export const teams = pgTable('teams', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  stripeCustomerId: text('stripe_customer_id').unique(),
  stripeSubscriptionId: text('stripe_subscription_id').unique(),
  stripeProductId: text('stripe_product_id'),
  planName: varchar('plan_name', { length: 50 }),
  subscriptionStatus: varchar('subscription_status', { length: 20 }),
});

// ============================================
// TEAM MEMBERS
// ============================================
export const teamMembers = pgTable('team_members', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id),
  role: varchar('role', { length: 50 }).notNull(),
  joinedAt: timestamp('joined_at').notNull().defaultNow(),
});

// ============================================
// ACTIVITY LOGS
// ============================================
export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id),
  userId: text('user_id').references(() => users.id),
  action: text('action').notNull(),
  timestamp: timestamp('timestamp').notNull().defaultNow(),
  ipAddress: varchar('ip_address', { length: 45 }),
});

// ============================================
// INVITATIONS
// ============================================
export const invitations = pgTable('invitations', {
  id: serial('id').primaryKey(),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id),
  email: varchar('email', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull(),
  invitedBy: text('invited_by')
    .notNull()
    .references(() => users.id),
  invitedAt: timestamp('invited_at').notNull().defaultNow(),
  status: varchar('status', { length: 20 }).notNull().default('pending'),
});

// ============================================
// PROYECTOS (de w-core)
// ============================================
export const proyectos = pgTable('proyectos', {
  idProyecto: serial('id_proyecto').primaryKey(),
  nombre: varchar('nombre', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  idUsuarioProyecto: text('id_usuario_proyecto').notNull(),
  descripcion: text('descripcion'),
  url: varchar('url', { length: 255 }),
  estadoProyecto: varchar('estado_proyecto', { length: 50 }).default('idea'),
  perfilesBuscados: json('perfiles_buscados'),
  funcionesBuscadas: json('funciones_buscadas'),
  dedicacionRequerida: varchar('dedicacion_requerida', { length: 255 }),
  imagen: text('imagen'),
  estado: varchar('estado', { length: 50 }).default('activo'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// CONVERSATIONS (de w-core)
// ============================================
export const conversations = pgTable('conversations', {
  id: serial('id').primaryKey(),
  userCreatorId: text('user_creator_id').notNull(),
  userOneId: text('user_one_id').notNull(),
  userTwoId: text('user_two_id').notNull(),
  lastMessage: text('last_message'),
  status: varchar('status', { length: 50 }).default('active'),
  externalId: varchar('external_id', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// MESSAGES (de w-core)
// ============================================
export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id').notNull(),
  senderId: text('sender_id').notNull(),
  content: text('content').notNull(),
  readAt: timestamp('read_at'),
  externalId: varchar('external_id', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// SUBSCRIPTIONS (de w-core)
// ============================================
export const subscriptions = pgTable('subscriptions', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  source: varchar('source', { length: 255 }),
  groupId: varchar('group_id', { length: 255 }).notNull(),
  data: text('data'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// FEEDBACKS (de w-core)
// ============================================
export const feedbacks = pgTable('feedbacks', {
  id: serial('id').primaryKey(),
  userId: text('user_id'),
  email: varchar('email', { length: 255 }),
  message: text('message').notNull(),
  comments: text('comments'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  status: feedbackStatusEnum('status').default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// PAYMENTS (de w-core)
// ============================================
export const payments = pgTable('payments', {
  idPayment: serial('id_payment').primaryKey(),
  checkoutSessionId: varchar('checkout_session_id', { length: 255 }).notNull(),
  userId: text('user_id').notNull(),
  lastUsed: varchar('last_used', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// ASSETS (de w-core)
// ============================================
export const assets = pgTable('assets', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  userId: text('user_id').notNull(),
  data: text('data'),
  status: varchar('status', { length: 50 }).default('active'),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// ASSET USUARIOS (de w-core)
// ============================================
export const assetUsuarios = pgTable('asset_usuarios', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  assetId: varchar('asset_id', { length: 255 }).notNull(),
  status: varchar('status', { length: 50 }).default('borrador'),
  fechaEnvio: timestamp('fecha_envio'),
  data: text('data'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// DROAW CONNECTIONS (de w-core)
// ============================================
export const droawConnections = pgTable('droaw_connections', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  platform: platformEnum('platform').notNull(),
  apiCredentials: json('api_credentials').notNull(),
  connectionConfig: json('connection_config'),
  status: connectionStatusEnum('status').default('active'),
  lastTestedAt: timestamp('last_tested_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// DROAW WIDGET CONFIGS (de w-core)
// ============================================
export const droawWidgetConfigs = pgTable('droaw_widget_configs', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  connectionId: integer('connection_id').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  resourceId: varchar('resource_id', { length: 255 }).notNull(),
  tableId: varchar('table_id', { length: 255 }).notNull(),
  selectedFields: json('selected_fields').notNull(),
  displayType: displayTypeEnum('display_type').default('table'),
  stylingConfig: json('styling_config'),
  filterConfig: json('filter_config'),
  fieldConfiguration: json('field_configuration'),
  status: widgetStatusEnum('status').default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// DROAW EMBEDDABLE SCRIPTS (de w-core)
// ============================================
export const droawEmbeddableScripts = pgTable('droaw_embeddable_scripts', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  widgetConfigId: integer('widget_config_id').notNull(),
  publicToken: varchar('public_token', { length: 32 }).notNull().unique(),
  secretHash: varchar('secret_hash', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  scriptType: scriptTypeEnum('script_type').default('table'),
  allowedDomains: json('allowed_domains').notNull(),
  rateLimitPerHour: integer('rate_limit_per_hour').default(1000),
  stylingConfig: json('styling_config'),
  isActive: boolean('is_active').default(true),
  lastUsedAt: timestamp('last_used_at'),
  totalRequests: bigint('total_requests', { mode: 'number' }).default(0),
  status: widgetStatusEnum('status').default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ============================================
// DROAW EMBED LOGS (de w-core)
// ============================================
export const droawEmbedLogs = pgTable('droaw_embed_logs', {
  id: serial('id').primaryKey(),
  scriptId: integer('script_id').notNull(),
  domain: varchar('domain', { length: 255 }),
  ipAddress: varchar('ip_address', { length: 45 }).notNull(),
  userAgent: text('user_agent'),
  requestType: requestTypeEnum('request_type').notNull(),
  responseStatus: integer('response_status').notNull(),
  responseTimeMs: integer('response_time_ms'),
  requestData: json('request_data'),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// ============================================
// RELATIONS
// ============================================
export const teamsRelations = relations(teams, ({ many }) => ({
  teamMembers: many(teamMembers),
  activityLogs: many(activityLogs),
  invitations: many(invitations),
}));

export const usersRelations = relations(users, ({ many }) => ({
  teamMembers: many(teamMembers),
  invitationsSent: many(invitations),
  proyectos: many(proyectos),
  feedbacks: many(feedbacks),
  assets: many(assets),
  droawConnections: many(droawConnections),
  droawWidgetConfigs: many(droawWidgetConfigs),
  droawEmbeddableScripts: many(droawEmbeddableScripts),
  sessions: many(sessions),
  accounts: many(accounts),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const invitationsRelations = relations(invitations, ({ one }) => ({
  team: one(teams, {
    fields: [invitations.teamId],
    references: [teams.id],
  }),
  invitedBy: one(users, {
    fields: [invitations.invitedBy],
    references: [users.id],
  }),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  user: one(users, {
    fields: [teamMembers.userId],
    references: [users.id],
  }),
  team: one(teams, {
    fields: [teamMembers.teamId],
    references: [teams.id],
  }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  team: one(teams, {
    fields: [activityLogs.teamId],
    references: [teams.id],
  }),
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));

export const proyectosRelations = relations(proyectos, ({ one }) => ({
  user: one(users, {
    fields: [proyectos.idUsuarioProyecto],
    references: [users.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  userCreator: one(users, {
    fields: [conversations.userCreatorId],
    references: [users.id],
  }),
  userOne: one(users, {
    fields: [conversations.userOneId],
    references: [users.id],
  }),
  userTwo: one(users, {
    fields: [conversations.userTwoId],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export const feedbacksRelations = relations(feedbacks, ({ one }) => ({
  user: one(users, {
    fields: [feedbacks.userId],
    references: [users.id],
  }),
}));

export const assetsRelations = relations(assets, ({ one, many }) => ({
  user: one(users, {
    fields: [assets.userId],
    references: [users.id],
  }),
  assetUsuarios: many(assetUsuarios),
}));

export const assetUsuariosRelations = relations(assetUsuarios, ({ one }) => ({
  asset: one(assets, {
    fields: [assetUsuarios.assetId],
    references: [assets.id],
  }),
}));

export const droawConnectionsRelations = relations(droawConnections, ({ one, many }) => ({
  user: one(users, {
    fields: [droawConnections.userId],
    references: [users.id],
  }),
  widgetConfigs: many(droawWidgetConfigs),
}));

export const droawWidgetConfigsRelations = relations(droawWidgetConfigs, ({ one, many }) => ({
  user: one(users, {
    fields: [droawWidgetConfigs.userId],
    references: [users.id],
  }),
  connection: one(droawConnections, {
    fields: [droawWidgetConfigs.connectionId],
    references: [droawConnections.id],
  }),
  embeddableScripts: many(droawEmbeddableScripts),
}));

export const droawEmbeddableScriptsRelations = relations(droawEmbeddableScripts, ({ one, many }) => ({
  user: one(users, {
    fields: [droawEmbeddableScripts.userId],
    references: [users.id],
  }),
  widgetConfig: one(droawWidgetConfigs, {
    fields: [droawEmbeddableScripts.widgetConfigId],
    references: [droawWidgetConfigs.id],
  }),
  embedLogs: many(droawEmbedLogs),
}));

export const droawEmbedLogsRelations = relations(droawEmbedLogs, ({ one }) => ({
  embeddableScript: one(droawEmbeddableScripts, {
    fields: [droawEmbedLogs.scriptId],
    references: [droawEmbeddableScripts.id],
  }),
}));

// ============================================
// TYPES
// ============================================
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Team = typeof teams.$inferSelect;
export type NewTeam = typeof teams.$inferInsert;
export type TeamMember = typeof teamMembers.$inferSelect;
export type NewTeamMember = typeof teamMembers.$inferInsert;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;
export type Invitation = typeof invitations.$inferSelect;
export type NewInvitation = typeof invitations.$inferInsert;
export type Proyecto = typeof proyectos.$inferSelect;
export type NewProyecto = typeof proyectos.$inferInsert;
export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;
export type Feedback = typeof feedbacks.$inferSelect;
export type NewFeedback = typeof feedbacks.$inferInsert;
export type DroawConnection = typeof droawConnections.$inferSelect;
export type NewDroawConnection = typeof droawConnections.$inferInsert;
export type DroawWidgetConfig = typeof droawWidgetConfigs.$inferSelect;
export type NewDroawWidgetConfig = typeof droawWidgetConfigs.$inferInsert;
export type DroawEmbeddableScript = typeof droawEmbeddableScripts.$inferSelect;
export type NewDroawEmbeddableScript = typeof droawEmbeddableScripts.$inferInsert;
export type DroawEmbedLog = typeof droawEmbedLogs.$inferSelect;
export type NewDroawEmbedLog = typeof droawEmbedLogs.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
export type Asset = typeof assets.$inferSelect;
export type NewAsset = typeof assets.$inferInsert;
export type AssetUsuario = typeof assetUsuarios.$inferSelect;
export type NewAssetUsuario = typeof assetUsuarios.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Verification = typeof verifications.$inferSelect;
export type NewVerification = typeof verifications.$inferInsert;

export type TeamDataWithMembers = Team & {
  teamMembers: (TeamMember & {
    user: Pick<User, 'id' | 'name' | 'email'>;
  })[];
};

export enum ActivityType {
  SIGN_UP = 'SIGN_UP',
  SIGN_IN = 'SIGN_IN',
  SIGN_OUT = 'SIGN_OUT',
  UPDATE_PASSWORD = 'UPDATE_PASSWORD',
  DELETE_ACCOUNT = 'DELETE_ACCOUNT',
  UPDATE_ACCOUNT = 'UPDATE_ACCOUNT',
  CREATE_TEAM = 'CREATE_TEAM',
  REMOVE_TEAM_MEMBER = 'REMOVE_TEAM_MEMBER',
  INVITE_TEAM_MEMBER = 'INVITE_TEAM_MEMBER',
  ACCEPT_INVITATION = 'ACCEPT_INVITATION',
}
