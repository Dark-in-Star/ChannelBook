import { useSyncExternalStore } from 'react';
import { CAMPAIGNS } from './mock';

// Campaigns created from the form are kept in this browser's localStorage
// and appended to the shared CAMPAIGNS list so every page picks them up.
const KEY = 'channelbook.campaigns';
let version = 0;
const subs = new Set();
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = () => localStorage.setItem(KEY, JSON.stringify(CAMPAIGNS.filter(c => c.custom)));
const emit = () => { version++; subs.forEach(f => f()); };

load().forEach(c => CAMPAIGNS.push(c));

export function addCampaign(c) { CAMPAIGNS.push(c); save(); emit(); }
export function removeCampaign(id) {
  const i = CAMPAIGNS.findIndex(c => c.id === id && c.custom);
  if (i > -1) { CAMPAIGNS.splice(i, 1); save(); emit(); }
}
// Connected ad accounts, keyed by connector id (see connectors.js).
const CKEY = 'channelbook.connections';
export let CONNECTIONS = (() => { try { return JSON.parse(localStorage.getItem(CKEY)) || {}; } catch { return {}; } })();
export function setConnection(id, value) {
  CONNECTIONS = { ...CONNECTIONS };
  if (value) CONNECTIONS[id] = value; else delete CONNECTIONS[id];
  localStorage.setItem(CKEY, JSON.stringify(CONNECTIONS)); emit();
}

export const useCampaigns = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => version);
