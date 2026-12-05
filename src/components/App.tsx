import { useEffect, useState } from 'react';
import { Activity, AudioLines, Disc3, Download, Headphones, Home, Library, ListMusic, Music2, Plus, Search, Settings2, ShieldCheck, Sparkles, Waves } from 'lucide-react';
import { getApiInfo, type ApiInfo } from '../api/client';
import { DEFAULT_API_INSTANCE, getApiInstance, setApiInstance } from '../api/instance';
import { getInstalledAddons, inspectAddon, saveAddon } from '../addons/client';
import type { InstalledAddon } from '../addons/types';

const primaryNav = [
  { Icon: Home, label: 'Home' },
  { Icon: Search, label: 'Search' },
  { Icon: Library, label: 'Your Library' },
  { Icon: Download, label: 'Downloads' },
];

export default function App() {
  const [apiUrl, setApiUrl] = useState(getApiInstance());
  const [apiInfo, setApiInfo] = useState<ApiInfo | null>(null);
  const [apiState, setApiState] = useState<'checking' | 'online' | 'offline'>('checking');
  const [addons, setAddons] = useState<InstalledAddon[]>(getInstalledAddons());
  const [addonUrl, setAddonUrl] = useState('');
  const [addonMessage, setAddonMessage] = useState('');
  const [active, setActive] = useState('Home');
  const [query, setQuery] = useState('');

  async function checkApi(url = apiUrl) {
    try {
      setApiUrl(setApiInstance(url)); setApiState('checking');
      const info = await getApiInfo(); setApiInfo(info); setApiState('online');
    } catch { setApiInfo(null); setApiState('offline'); }
  }
  useEffect(() => { void checkApi(DEFAULT_API_INSTANCE === getApiInstance() ? DEFAULT_API_INSTANCE : getApiInstance()); }, []);

  async function installAddon() {
    setAddonMessage('Checking manifest…');
    try {
      const { baseUrl, manifest } = await inspectAddon(addonUrl);
      const addon: InstalledAddon = { baseUrl, manifest, enabled: true, installedAt: Date.now(), settings: {} };
      saveAddon(addon); setAddons(getInstalledAddons()); setAddonUrl('');
      setAddonMessage(`${manifest.name} is installed.`);
    } catch (error) { setAddonMessage(error instanceof Error ? error.message : 'Could not install addon.'); }
  }

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Waves size={21}/></div><span>yuki</span><span className="brand-dot">●</span></div>
      <div className="nav-label">LIBRARY</div>
      <nav>
        {primaryNav.map(({ Icon, label }) => <button key={label} className={`nav-item ${active===label?'selected':''}`} onClick={()=>setActive(label)}><Icon size={18}/><span>{label}</span></button>)}
      </nav>
      <div className="nav-label nav-label-spaced">YOUR SPACE</div>
      <nav>
        <button className={`nav-item ${active==='Queue'?'selected':''}`} onClick={()=>setActive('Queue')}><ListMusic size={18}/><span>Queue</span></button>
        <button className={`nav-item ${active==='Audio Studio'?'selected':''}`} onClick={()=>setActive('Audio Studio')}><AudioLines size={18}/><span>Audio Studio</span></button>
        <button className={`nav-item ${active==='Addons'?'selected':''}`} onClick={()=>setActive('Addons')}><Plus size={18}/><span>Addons</span><span className="nav-count">{addons.length}</span></button>
      </nav>
      <div className="sidebar-bottom"><button className="nav-item" onClick={()=>setActive('Settings')}><Settings2 size={18}/><span>Settings</span></button><div className="profile"><div className="avatar">Y</div><div><strong>Local library</strong><small>On this device</small></div><span className="online-dot"/></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="breadcrumbs">Yuki <span>/</span> {active}</div><div className="top-actions"><div className="api-pill"><span className={`status-dot ${apiState}`}/><span>HiFi API {apiState==='online'?'Connected':apiState==='offline'?'Offline':'Checking'}</span></div><button className="icon-button" aria-label="Audio settings" onClick={()=>setActive('Settings')}><Settings2 size={18}/></button></div></header>
      {active==='Addons' ? <section className="content"><div className="eyebrow">EXTEND YOUR PLAYER</div><h1>Music addons</h1><p className="lead">Bring additional music sources into Yuki through the Eclipse addon protocol.</p>
        <div className="panel addon-install"><div className="panel-icon"><Plus size={20}/></div><div className="panel-copy"><h3>Install an addon</h3><p>Paste an addon server URL. Yuki will read its public manifest first, then show its declared capabilities.</p><div className="install-row"><input value={addonUrl} onChange={e=>setAddonUrl(e.target.value)} placeholder="https://your-addon.example/"/><button className="primary-button" onClick={()=>void installAddon()} disabled={!addonUrl.trim()}>Inspect & install</button></div>{addonMessage&&<small className="feedback">{addonMessage}</small>}</div></div>
        <div className="section-heading"><div><h2>Installed addons</h2><p>Providers are isolated from the TIDAL Hi-Fi API adapter.</p></div><span className="count-badge">{addons.length}</span></div>
        {addons.length===0?<div className="empty-state"><div className="empty-icon"><Sparkles size={25}/></div><h3>Your addon shelf is empty</h3><p>Install an Eclipse-compatible addon to add another searchable source.</p></div>:<div className="addon-list">{addons.map(a=><div className="addon-row" key={a.manifest.id}><div className="addon-avatar">{a.manifest.icon?<img src={a.manifest.icon} alt=""/>:<Music2 size={20}/>}</div><div className="addon-info"><strong>{a.manifest.name}</strong><small>{a.manifest.id} · v{a.manifest.version}</small><div className="capabilities">{a.manifest.resources.map(r=><span key={r}>{r}</span>)}</div></div><span className="installed-tag">Installed</span></div>)}</div>}
        <div className="security-note"><ShieldCheck size={17}/><span>Addons are treated as untrusted remote services. Yuki does not execute addon JavaScript or grant access to your library. Requests are limited to the addon URL you install.</span></div>
      </section> : active==='Settings' ? <section className="content"><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p className="lead">Configure Yuki's service connection and runtime.</p><div className="panel settings-panel"><div className="section-heading"><div><h2>HiFi API instance</h2><p>All TIDAL catalog and playback-resolution API requests use this origin only.</p></div><span className="status-chip">{apiState}</span></div><label className="field-label">Instance URL</label><div className="install-row"><input value={apiUrl} onChange={e=>setApiUrl(e.target.value)}/><button className="primary-button" onClick={()=>void checkApi(apiUrl)}>Save & test</button></div>{apiInfo&&<div className="api-meta"><span>Version <b>{apiInfo.version??'Unknown'}</b></span><span>Spec <b>AMP-STD-1.0</b></span></div>}<small className="muted">No alternate TIDAL endpoints or automatic failover are configured.</small></div><div className="panel settings-panel"><div className="section-heading"><div><h2>Runtime</h2><p>Capabilities are detected by the browser, not assumed.</p></div></div><div className="runtime-row"><span>Progressive Web App</span><b>Enabled</b></div><div className="runtime-row"><span>Audio engine</span><b>Native playback · Web Audio ready</b></div><div className="runtime-row"><span>Specification</span><b>AMP-STD-1.0</b></div></div></section> : <section className="content home-content"><div className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={13}/> YOUR MUSIC, IN ITS ELEMENT</div><h1>Find your<br/><em>frequency.</em></h1><p>One home for your music, your sources, and the sound you shape.</p><div className="hero-search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&setActive('Search')} placeholder="What do you want to hear?"/><kbd>↵</kbd></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-disc"><div className="disc-grooves"/><div className="disc-center"><Waves size={30}/></div></div><div className="art-glow"/></div></div>
        <div className="section-heading welcome-heading"><div><div className="eyebrow">THE LISTENING ROOM</div><h2>{active==='Search'?'Search music':active==='Home'?'Ready when you are':'Coming into focus'}</h2><p>{active==='Search'?'Search integration will activate once the deployed HiFi API route contract is verified.':'Your listening space is ready. Connect your source and start exploring.'}</p></div></div>
        <div className="feature-grid"><div className="feature-card"><div className="feature-icon"><Disc3 size={20}/></div><strong>Hi-res at the core</strong><p>TIDAL Hi-Fi through your configured instance, with source metadata kept distinct from output telemetry.</p></div><div className="feature-card"><div className="feature-icon"><AudioLines size={20}/></div><strong>Shape your sound</strong><p>A modular DSP engine built around the AMP-STD-1.0 processing chain.</p></div><div className="feature-card"><div className="feature-icon"><Activity size={20}/></div><strong>Extend with addons</strong><p>Eclipse-compatible sources, isolated behind a dedicated provider adapter.</p></div></div>
      </section>}
      <footer className="footer"><span>YUKI <b>0.1.0</b></span><span>Built on AMP-STD-1.0</span></footer>
    </main>
    <div className="player-bar"><div className="track-placeholder"><div className="cover-placeholder"><Headphones size={18}/></div><div><strong>Nothing playing</strong><small>Choose something to begin</small></div></div><div className="transport"><button disabled aria-label="Previous"><span>‹</span></button><button className="play-button" disabled aria-label="Play"><span>▶</span></button><button disabled aria-label="Next"><span>›</span></button><div className="timeline"><span>0:00</span><div className="track-line"><i/></div><span>0:00</span></div></div><div className="player-tools"><button className="icon-button" aria-label="Queue"><ListMusic size={18}/></button><button className="icon-button" aria-label="Audio Studio" onClick={()=>setActive('Audio Studio')}><AudioLines size={18}/></button></div></div>
  </div>;
}
