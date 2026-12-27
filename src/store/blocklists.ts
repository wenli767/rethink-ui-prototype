import type { BlocklistRecord } from '../types';

// The fixture uses fictional tags and domains. The same IDs back Simple and Advanced.
export const BLOCKLIST_GROUPS = [
  {
    id: 'security',
    title: 'Security',
    subtitle: 'Block malware, ransomware, cryptoware, phishers, and other threats.',
    items: [
      { id: 'crypto', label: 'Crypto', count: '1 blocklists', strip: '#22c55e' },
      { id: 'malware', label: 'Malware', count: '7 blocklists', strip: '#22c55e' },
      { id: 'scams', label: 'Scams & phishing', count: '3 blocklists', strip: '#22c55e' },
      { id: 'spam', label: 'Spam', count: '3 blocklists', strip: '#22c55e' },
      { id: 'shorteners', label: 'Url-shorteners', count: '1 blocklists', strip: '#facc15' },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    subtitle: 'Block attentionware, spyware, scareware, trackers, and analytics.',
    items: [
      { id: 'ads', label: 'Ads & Trackers', count: '8 blocklists', strip: '#22c55e' },
      { id: 'telemetry', label: 'Telemetry', count: '4 blocklists', strip: '#22c55e' },
    ],
  },
];

export function withTagCatalog(existing: BlocklistRecord[]) {
  const lists = existing.map(b => ({...b, group: b.group ?? (b.id === 'list1' ? 'ads' : 'malware')}));
  for (const source of ['local','remote'] as const) {
    for (const pack of BLOCKLIST_GROUPS.flatMap(section => section.items)) {
      const present = lists.filter(b => b.source === source && b.group === pack.id).length;
      for (let i = present; i < parseInt(pack.count,10); i++) {
        const id = source + '-' + pack.id + '-' + (i+1);
        lists.push({id,source,group:pack.id,name:pack.label+' '+(i+1),enabled:false,
          domains:[id+'.example'],description:pack.label});
      }
    }
  }
  return lists;
}
