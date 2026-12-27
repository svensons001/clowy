import type { ChatQueueItem } from "../../lib/chat/chat-types.ts";
import { outboxOwnerKey } from "../../lib/chat/outbox-owner-registry.ts";
import {
  type StoredChatOutboxScope,
  storedChatOutboxScopeKey,
} from "../../lib/chat/outbox-store-scope.ts";
import type { ChatComposerScope } from "../../lib/chat/outbox-store.ts";
import { resolveStoredUiConversationIdentity } from "../../lib/sessions/session-key.ts";
import { chatOutboxItemMatchesPane, type ChatOutboxHost } from "./chat-outbox-owner.projection.ts";
import { chatOutboxOwner } from "./chat-outbox-owner.ts";

type Host = ChatComposerScope & { sessionKey: string; chatQueue?: ChatQueueItem[] };

function hasChatQueue(host: Host): host is ChatOutboxHost {
  return host.chatQueue !== undefined;
}

const unpersistedParkedRows = new Map<string, Set<string>>();
const IN_FLIGHT = new Set<ChatQueueItem["sendState"]>([
  "submitting",
  "sending",
  "executing-command",
]);

function pauseKey(host: ChatComposerScope, scope: StoredChatOutboxScope): string {
  return `${outboxOwnerKey(host)}\u0000${storedChatOutboxScopeKey(scope)}`;
}

function paneScope(host: Host): StoredChatOutboxScope {
  return resolveStoredUiConversationIdentity(host, host.sessionKey);
}

export function setChatQueuePaused(host: Host, paused: boolean, scope = paneScope(host)): boolean {
  if (!hasChatQueue(host)) {
    return true;
  }
  const key = pauseKey(host, scope);
  const owner = chatOutboxOwner(host);
  const owned = owner.retainedQueueIds(host, scope);
  const retained = new Set([...owned, ...host.chatQueue.map((item) => item.id)]);
  const rows = new Set(
    [...(unpersistedParkedRows.get(key) ?? [])].filter((id) => retained.has(id)),
  );
  const changes = host.chatQueue
    .filter((item) => chatOutboxItemMatchesPane(host, scope, item))
    .map((item) => ({
      item,
      sendPaused: paused && !item.sendAttempts && !IN_FLIGHT.has(item.sendState) ? true : undefined,
    }));
  if (paused) {
    for (const { item, sendPaused } of changes) {
      if (sendPaused) {
        rows.add(item.id);
      } else {
        rows.delete(item.id);
      }
    }
  }
  unpersistedParkedRows.set(key, rows);
  const updates = changes
    .filter(({ item, sendPaused }) => owned.has(item.id) && item.sendPaused !== sendPaused)
    .map(({ item, sendPaused }) => ({
      id: item.id,
      update: (entry: ChatQueueItem): ChatQueueItem => ({
        ...entry,
        sendPaused: sendPaused ? true : undefined,
      }),
    }));
  const applied = !updates.length || owner.update(host, updates) !== null;
  if (applied) {
    for (const { item } of changes) {
      if (!paused || owned.has(item.id)) {
        rows.delete(item.id);
      }
    }
  }
  if (!rows.size) {
    unpersistedParkedRows.delete(key);
  }
  owner.publish();
  return applied;
}

export function parkedChatQueueRows(
  host: Host,
  scope = paneScope(host),
): ReadonlySet<string> | undefined {
  const rows = new Set(unpersistedParkedRows.get(pauseKey(host, scope)));
  for (const item of host.chatQueue ?? []) {
    if (item.sendPaused && chatOutboxItemMatchesPane(host, scope, item)) {
      rows.add(item.id);
    }
  }
  return rows.size ? rows : undefined;
}

export function chatOutboxRequiresIdle(item: ChatQueueItem): boolean {
  return !item.sendAttempts && item.sendRequestStartedAtMs === undefined && !item.queueMode;
}

export function chatOutboxHead(
  host: Host,
  queue: readonly ChatQueueItem[],
  eligible: (entry: ChatQueueItem) => boolean,
  scope = paneScope(host),
  fresh?: ReadonlySet<string>,
) {
  const parked = unpersistedParkedRows.get(pauseKey(host, scope));
  return queue.find(
    (entry) =>
      (fresh?.has(entry.id) ||
        (!entry.sendPaused &&
          !parked?.has(entry.id) &&
          (entry.sendState !== "failed" || entry.localCommandName || entry.offlineTarget))) &&
      eligible(entry),
  );
}

export function resumeParkedChatQueueItem(
  host: Host,
  scope: StoredChatOutboxScope,
  id: string,
): void {
  const key = pauseKey(host, scope);
  const rows = unpersistedParkedRows.get(key);
  if (!rows?.delete(id)) {
    return;
  }
  if (!rows.size) {
    unpersistedParkedRows.delete(key);
  }
  chatOutboxOwner(host).publish();
}
